import crypto from 'node:crypto';
import type { CommerceRepository, ProductMapping, PurchaseRecord } from './types.ts';

export interface KiwifyWebhookEnvConfig {
  webhookToken: string;
  webhookTokenPrevious?: string;
}

export interface KiwifyRawPayload {
  order_id?: string;
  order_status?: string;
  webhook_event_type?: string;
  subscription_id?: string;
  created_at?: string;
  Product?: {
    product_id?: string;
    product_name?: string;
    product_offer_id?: string;
    product_offer_name?: string;
  };
  Customer?: {
    email?: string;
    full_name?: string;
  };
  Subscription?: {
    id?: string;
    status?: string;
    customer_access?: {
      has_access?: boolean;
      access_until?: string;
    };
  };
}

export interface KiwifyProcessResult {
  statusCode: number;
  body: Record<string, unknown>;
}

/**
 * Lê listas de IDs separadas por vírgula do ambiente (sem inventar identificadores).
 */
function parseEnvIdList(value: string | undefined): string[] {
  if (!value) return [];
  return value
    .split(',')
    .map((s) => s.trim())
    .filter(Boolean);
}

export function buildEnvProductMappings(env: NodeJS.ProcessEnv = process.env): ProductMapping[] {
  return [
    {
      slug: 'plano_basico_pdf',
      name: 'Plano Básico — Guia Visual de Instalação e Materiais (PDF)',
      planType: 'basic_pdf',
      grantsAppAccess: false,
      entitlementKey: 'guia_pdf_basico',
      kiwifyProductIds: parseEnvIdList(env.KIWIFY_BASIC_PRODUCT_IDS),
      kiwifyOfferIds: parseEnvIdList(env.KIWIFY_BASIC_OFFER_IDS),
    },
    {
      slug: 'plano_completo_central_split_pro',
      name: 'Plano Completo — Guias Visuais + App Central Split Pro',
      planType: 'complete_app',
      grantsAppAccess: true,
      entitlementKey: 'app_central_split_pro',
      kiwifyProductIds: parseEnvIdList(env.KIWIFY_COMPLETE_PRODUCT_IDS),
      kiwifyOfferIds: parseEnvIdList(env.KIWIFY_COMPLETE_OFFER_IDS),
    },
    {
      slug: 'order_bump_ferramentas',
      name: 'Guia de Ferramentas do Técnico Moderno',
      planType: 'order_bump',
      grantsAppAccess: false,
      entitlementKey: 'bump_ferramentas_tecnico',
      kiwifyProductIds: parseEnvIdList(env.KIWIFY_ORDER_BUMP_PRODUCT_IDS),
      kiwifyOfferIds: [],
    },
  ];
}

/**
 * Validação oficial da assinatura Kiwify:
 * - Parâmetro de query `signature`: HMAC-SHA1 hex minúsculo (40 chars)
 * - Calculado sobre os BYTES CRUS da requisição antes do JSON.parse
 * - Chave: token cadastrado no webhook (aceita token anterior para rotação segura)
 * - Comparação em tempo constante (timingSafeEqual)
 */
export function verifyKiwifyHmacSha1(
  rawBody: Buffer,
  signatureQuery: string | undefined,
  tokens: string[]
): boolean {
  const received = String(signatureQuery ?? '').trim();
  if (!/^[a-f0-9]{40}$/.test(received)) {
    return false;
  }

  const validTokens = tokens.map((t) => t.trim()).filter((t) => t.length > 0);
  if (validTokens.length === 0) {
    return false;
  }

  const receivedBuf = Buffer.from(received, 'utf8');
  for (const token of validTokens) {
    const expected = crypto.createHmac('sha1', token).update(rawBody).digest('hex');
    const expectedBuf = Buffer.from(expected, 'utf8');
    if (
      expectedBuf.length === receivedBuf.length &&
      crypto.timingSafeEqual(expectedBuf, receivedBuf)
    ) {
      return true;
    }
  }
  return false;
}

export function hashEmailForLog(email: string | undefined): string | null {
  if (!email) return null;
  return crypto.createHash('sha256').update(email.trim().toLowerCase()).digest('hex').slice(0, 16);
}

function resolveProductMapping(
  mappings: ProductMapping[],
  productId?: string,
  offerId?: string
): ProductMapping | null {
  const normProd = productId?.trim();
  const normOffer = offerId?.trim();

  if (normOffer) {
    const byOffer = mappings.find((m) => m.kiwifyOfferIds.includes(normOffer));
    if (byOffer) return byOffer;
  }
  if (normProd) {
    const byProd = mappings.find((m) => m.kiwifyProductIds.includes(normProd));
    if (byProd) return byProd;
  }
  return null;
}

function mapEventToPurchaseStatus(eventType: string): PurchaseRecord['status'] {
  switch (eventType) {
    case 'order_approved':
    case 'subscription_renewed':
      return 'paid';
    case 'order_refunded':
      return 'refunded';
    case 'chargeback':
      return 'chargedback';
    case 'order_rejected':
      return 'refused';
    case 'subscription_canceled':
      return 'canceled';
    case 'subscription_late':
      return 'late';
    default:
      return 'pending';
  }
}

const TERMINAL_REVOKED_STATUSES = new Set<PurchaseRecord['status']>(['refunded', 'chargedback']);

/**
 * Processa evento de webhook Kiwify com:
 * 1. Validação HMAC-SHA1 sobre corpo cru
 * 2. Idempotência por (order_id|subscription_id) + webhook_event_type
 * 3. Proteção contra eventos fora de ordem (reembolso/chargeback antes de aprovação)
 * 4. Revogação isolada por transação (preserva outras compras válidas do comprador)
 * 5. Minimização de PII nos logs
 */
export async function processKiwifyWebhook(params: {
  rawBody: Buffer;
  signatureQuery: string | undefined;
  config: KiwifyWebhookEnvConfig;
  repo: CommerceRepository;
}): Promise<KiwifyProcessResult> {
  const { rawBody, signatureQuery, config, repo } = params;

  const isSignatureValid = verifyKiwifyHmacSha1(rawBody, signatureQuery, [
    config.webhookToken,
    config.webhookTokenPrevious ?? '',
  ]);
  if (!isSignatureValid) {
    return {
      statusCode: 401,
      body: { ok: false, error: 'Assinatura do webhook Kiwify inválida ou ausente.' },
    };
  }

  let payload: KiwifyRawPayload;
  try {
    payload = JSON.parse(rawBody.toString('utf8')) as KiwifyRawPayload;
  } catch {
    return { statusCode: 400, body: { ok: false, error: 'Payload JSON inválido.' } };
  }

  const eventType = String(payload.webhook_event_type ?? '').trim();
  const orderId = String(payload.order_id ?? '').trim();
  const subscriptionId = String(payload.subscription_id ?? payload.Subscription?.id ?? '').trim();
  const buyerEmail = String(payload.Customer?.email ?? '').trim().toLowerCase();
  const providerProductId = String(payload.Product?.product_id ?? '').trim() || null;
  const providerOfferId = String(payload.Product?.product_offer_id ?? '').trim() || null;

  if (!eventType || (!orderId && !subscriptionId)) {
    return {
      statusCode: 400,
      body: { ok: false, error: 'Campos obrigatórios ausentes (webhook_event_type / order_id).' },
    };
  }

  const idempotencyKey = `${orderId || subscriptionId}:${eventType}`;
  const existingEvent = await repo.findWebhookEventByKey(idempotencyKey);
  if (existingEvent) {
    return {
      statusCode: 200,
      body: { ok: true, duplicate: true, idempotencyKey },
    };
  }

  const sanitizedPayload: Record<string, unknown> = {
    webhook_event_type: eventType,
    order_status: payload.order_status ?? null,
    product_id: providerProductId,
    offer_id: providerOfferId,
  };
  const buyerEmailHash = hashEmailForLog(buyerEmail);

  // Eventos informativos que nunca concedem acesso
  if (
    eventType === 'pix_created' ||
    eventType === 'billet_created' ||
    eventType === 'order_rejected' ||
    eventType === 'subscription_late' ||
    eventType === 'subscription_trial_started'
  ) {
    await repo.saveWebhookEvent({
      provider: 'kiwify',
      idempotencyKey,
      eventType,
      orderId: orderId || null,
      subscriptionId: subscriptionId || null,
      buyerEmailHash,
      outcome: 'ignored',
      sanitizedPayload,
    });
    return { statusCode: 200, body: { ok: true, outcome: 'ignored', eventType } };
  }

  const mappings = await repo.getProductMappings();
  const matchedProduct = resolveProductMapping(
    mappings,
    providerProductId ?? undefined,
    providerOfferId ?? undefined
  );

  const existingPurchase = orderId ? await repo.findPurchaseByOrderId(orderId) : null;
  const nowIso = new Date().toISOString();

  // --- REEMBOLSO / CHARGEBACK / CANCELAMENTO DE ASSINATURA ---
  // Alerta oficial Kiwify: em chargeback, `Subscription.customer_access` NÃO é zerado!
  // Portanto, revogamos explicitamente pelo evento `chargeback` ou `order_refunded`.
  if (
    eventType === 'order_refunded' ||
    eventType === 'chargeback' ||
    eventType === 'subscription_canceled'
  ) {
    const newStatus = mapEventToPurchaseStatus(eventType);
    const targetEmail = buyerEmail || existingPurchase?.buyerEmail || '';

    const purchase = orderId
      ? await repo.upsertPurchase({
          provider: 'kiwify',
          providerOrderId: orderId,
          providerSubscriptionId: subscriptionId || existingPurchase?.providerSubscriptionId || null,
          buyerEmail: targetEmail,
          userId: existingPurchase?.userId ?? null,
          productSlug: existingPurchase?.productSlug ?? matchedProduct?.slug ?? null,
          productName: existingPurchase?.productName ?? matchedProduct?.name ?? null,
          providerProductId: providerProductId ?? existingPurchase?.providerProductId ?? null,
          providerOfferId: providerOfferId ?? existingPurchase?.providerOfferId ?? null,
          status: newStatus,
          purchasedAt: existingPurchase?.purchasedAt ?? payload.created_at ?? nowIso,
        })
      : null;

    let revokedCount = 0;
    if (purchase) {
      const linkedEntitlements = await repo.listEntitlementsByPurchaseId(purchase.id);
      const entStatus =
        eventType === 'chargeback'
          ? 'chargeback'
          : eventType === 'order_refunded'
            ? 'refunded'
            : 'revoked';

      for (const ent of linkedEntitlements) {
        if (ent.status === 'active') {
          await repo.updateEntitlementStatus(ent.id, entStatus, {
            revokedAt: nowIso,
            reason: `Evento Kiwify: ${eventType}`,
            updatedBy: null,
          });
          revokedCount += 1;
        }
      }
    }

    await repo.saveWebhookEvent({
      provider: 'kiwify',
      idempotencyKey,
      eventType,
      orderId: orderId || null,
      subscriptionId: subscriptionId || null,
      buyerEmailHash,
      outcome: 'processed',
      sanitizedPayload,
    });

    await repo.appendAuditLog({
      actorId: null,
      action: `kiwify_${eventType}`,
      entityType: 'purchase',
      entityId: purchase?.id ?? orderId,
      payload: { revokedEntitlements: revokedCount, buyerEmailHash },
    });

    return {
      statusCode: 200,
      body: { ok: true, outcome: 'revoked', revokedCount, eventType },
    };
  }

  // --- COMPRA APROVADA / RENOVAÇÃO ---
  if (eventType === 'order_approved' || eventType === 'subscription_renewed') {
    if (!buyerEmail || !buyerEmail.includes('@')) {
      return {
        statusCode: 400,
        body: { ok: false, error: 'E-mail do comprador ausente ou inválido.' },
      };
    }

    if (!matchedProduct) {
      await repo.saveWebhookEvent({
        provider: 'kiwify',
        idempotencyKey,
        eventType,
        orderId: orderId || null,
        subscriptionId: subscriptionId || null,
        buyerEmailHash,
        outcome: 'unmapped_offer',
        errorMessage: 'Produto ou oferta Kiwify não mapeado.',
        sanitizedPayload,
      });
      await repo.appendAuditLog({
        actorId: null,
        action: 'kiwify_unmapped_offer',
        entityType: 'webhook_event',
        entityId: idempotencyKey,
        payload: { providerProductId, providerOfferId, buyerEmailHash },
      });
      return {
        statusCode: 200,
        body: { ok: true, outcome: 'unmapped_offer', accessGranted: false },
      };
    }

    // Proteção contra eventos fora de ordem: se pedido já foi reembolsado/chargeback, NÃO reativa!
    if (existingPurchase && TERMINAL_REVOKED_STATUSES.has(existingPurchase.status)) {
      await repo.saveWebhookEvent({
        provider: 'kiwify',
        idempotencyKey,
        eventType,
        orderId: orderId || null,
        subscriptionId: subscriptionId || null,
        buyerEmailHash,
        outcome: 'ignored',
        errorMessage: `Ignorado fora de ordem: pedido já está em ${existingPurchase.status}.`,
        sanitizedPayload,
      });
      return {
        statusCode: 200,
        body: { ok: true, outcome: 'ignored_out_of_order', accessGranted: false },
      };
    }

    const userProfile = await repo.findUserProfileByEmail(buyerEmail);
    const linkedUserId = userProfile?.emailVerified ? userProfile.id : null;

    const purchase = await repo.upsertPurchase({
      provider: 'kiwify',
      providerOrderId: orderId,
      providerSubscriptionId: subscriptionId || null,
      buyerEmail,
      userId: linkedUserId,
      productSlug: matchedProduct.slug,
      productName: matchedProduct.name,
      providerProductId,
      providerOfferId,
      status: 'paid',
      purchasedAt: payload.created_at ?? nowIso,
    });

    const existingEnts = await repo.listEntitlementsByPurchaseId(purchase.id);
    if (existingEnts.length === 0) {
      await repo.createEntitlement({
        userId: linkedUserId,
        buyerEmail,
        purchaseId: purchase.id,
        entitlementKey: matchedProduct.entitlementKey,
        status: 'active',
        source: 'webhook',
        reason: `Compra aprovada Kiwify (${matchedProduct.slug})`,
      });
    }

    await repo.saveWebhookEvent({
      provider: 'kiwify',
      idempotencyKey,
      eventType,
      orderId: orderId || null,
      subscriptionId: subscriptionId || null,
      buyerEmailHash,
      outcome: 'processed',
      sanitizedPayload,
    });

    await repo.appendAuditLog({
      actorId: null,
      action: 'kiwify_order_approved',
      entityType: 'purchase',
      entityId: purchase.id,
      payload: {
        productSlug: matchedProduct.slug,
        grantsAppAccess: matchedProduct.grantsAppAccess,
        buyerEmailHash,
      },
    });

    return {
      statusCode: 200,
      body: {
        ok: true,
        outcome: 'processed',
        productSlug: matchedProduct.slug,
        accessGranted: matchedProduct.grantsAppAccess,
      },
    };
  }

  // Evento não reconhecido: registra para auditoria e responde 200 para evitar reenvios infinitos
  await repo.saveWebhookEvent({
    provider: 'kiwify',
    idempotencyKey,
    eventType,
    orderId: orderId || null,
    subscriptionId: subscriptionId || null,
    buyerEmailHash,
    outcome: 'ignored',
    sanitizedPayload,
  });

  return { statusCode: 200, body: { ok: true, outcome: 'ignored', eventType } };
}
