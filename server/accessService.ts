import type {
  CommerceRepository,
  EntitlementRecord,
  ServerUserRole,
  UserAccessSummary,
} from './types.js';

export const APP_ENTITLEMENT_KEY = 'app_central_split_pro';
export const BASIC_PDF_ENTITLEMENT_KEY = 'instala_split_pro';
export const ORDER_BUMP_ENTITLEMENT_KEY = 'ferramentas_tecnico_moderno';

// Compatibilidade de leitura com chaves legadas da migration v3 inicial
const BASIC_PDF_KEYS = new Set([BASIC_PDF_ENTITLEMENT_KEY, 'guia_pdf_basico']);
const ORDER_BUMP_KEYS = new Set([ORDER_BUMP_ENTITLEMENT_KEY, 'bump_ferramentas_tecnico']);

export const VALID_ENTITLEMENT_KEYS = new Set([
  APP_ENTITLEMENT_KEY,
  BASIC_PDF_ENTITLEMENT_KEY,
  ORDER_BUMP_ENTITLEMENT_KEY,
]);

export const OFFICIAL_REVIEW_STATUSES = new Set([
  'Rascunho',
  'Fonte documental identificada',
  'Pendente de revisão',
  'Aprovado',
  'Arquivado',
]);

export async function evaluateUserAccess(params: {
  repo: CommerceRepository;
  userId: string;
  email: string;
  emailVerified: boolean;
}): Promise<UserAccessSummary> {
  const { repo, userId, email, emailVerified } = params;
  const normEmail = email.trim().toLowerCase();
  const profile = await repo.findUserProfileById(userId);
  const role: ServerUserRole = profile?.role ?? 'customer';

  if (role === 'admin' || role === 'specialist_reviewer') {
    return {
      userId,
      email: normEmail,
      emailVerified,
      role,
      accessState: 'active',
      hasAppAccess: true,
      hasOrderBumpAccess: true,
      hasBasicPdfAccess: true,
      activeEntitlements: [
        APP_ENTITLEMENT_KEY,
        ORDER_BUMP_ENTITLEMENT_KEY,
        BASIC_PDF_ENTITLEMENT_KEY,
      ],
      purchasesCount: 0,
      reason: 'Acesso liberado pela função administrativa/revisora verificada no servidor.',
    };
  }

  if (!emailVerified) {
    return {
      userId,
      email: normEmail,
      emailVerified: false,
      role,
      accessState: 'pending_purchase',
      hasAppAccess: false,
      hasOrderBumpAccess: false,
      hasBasicPdfAccess: false,
      activeEntitlements: [],
      purchasesCount: 0,
      reason: 'E-mail ainda não verificado.',
    };
  }

  const [entitlements, purchases] = await Promise.all([
    repo.listEntitlementsByEmail(normEmail),
    repo.listPurchasesByEmail(normEmail),
  ]);

  const activeEntitlements = Array.from(
    new Set(entitlements.filter((e) => e.status === 'active').map((e) => e.entitlementKey))
  );
  const hasAppAccess = activeEntitlements.includes(APP_ENTITLEMENT_KEY);
  const hasOrderBumpAccess = activeEntitlements.some((k) => ORDER_BUMP_KEYS.has(k));
  const hasBasicPdfAccess = activeEntitlements.some((k) => BASIC_PDF_KEYS.has(k));

  const hasRevokedEntitlement =
    !hasAppAccess &&
    !hasOrderBumpAccess &&
    entitlements.some(
      (e) =>
        (e.entitlementKey === APP_ENTITLEMENT_KEY || ORDER_BUMP_KEYS.has(e.entitlementKey)) &&
        (e.status === 'refunded' || e.status === 'chargeback' || e.status === 'revoked')
    );

  const lastPurchaseStatus = purchases[0]?.status ?? null;

  if (hasAppAccess) {
    return {
      userId,
      email: normEmail,
      emailVerified: true,
      role,
      accessState: 'active',
      hasAppAccess: true,
      hasOrderBumpAccess,
      hasBasicPdfAccess: true,
      activeEntitlements,
      purchasesCount: purchases.length,
      lastPurchaseStatus,
    };
  }

  if (hasOrderBumpAccess) {
    return {
      userId,
      email: normEmail,
      emailVerified: true,
      role,
      accessState: 'order_bump_only',
      hasAppAccess: false,
      hasOrderBumpAccess: true,
      hasBasicPdfAccess,
      activeEntitlements,
      purchasesCount: purchases.length,
      lastPurchaseStatus,
      reason:
        'Conta possui licença independente do Order Bump Ferramentas do Técnico Moderno (sem acesso aos módulos exclusivos do Plano Completo).',
    };
  }

  if (hasRevokedEntitlement) {
    return {
      userId,
      email: normEmail,
      emailVerified: true,
      role,
      accessState: 'revoked',
      hasAppAccess: false,
      hasOrderBumpAccess: false,
      hasBasicPdfAccess,
      activeEntitlements,
      purchasesCount: purchases.length,
      lastPurchaseStatus,
      reason: 'Acesso revogado por reembolso, chargeback ou decisão administrativa.',
    };
  }

  if (hasBasicPdfAccess) {
    return {
      userId,
      email: normEmail,
      emailVerified: true,
      role,
      accessState: 'basic_plan_only',
      hasAppAccess: false,
      hasOrderBumpAccess: false,
      hasBasicPdfAccess: true,
      activeEntitlements,
      purchasesCount: purchases.length,
      lastPurchaseStatus,
      reason:
        'Conta possui apenas o Plano Básico (Instala Split Pro em PDF). Sem acesso aos módulos exclusivos do aplicativo (Diagnóstico 5.0 e Central Split Pro pertencem ao Plano Completo).',
    };
  }

  return {
    userId,
    email: normEmail,
    emailVerified: true,
    role,
    accessState: 'pending_purchase',
    hasAppAccess: false,
    hasOrderBumpAccess: false,
    hasBasicPdfAccess: false,
    activeEntitlements,
    purchasesCount: purchases.length,
    lastPurchaseStatus,
    reason: 'Nenhuma compra aprovada encontrada para este e-mail.',
  };
}

export async function handleAdminGrantOrRevoke(params: {
  repo: CommerceRepository;
  actorId: string;
  actorRole: ServerUserRole;
  action: 'grant_manual' | 'revoke_manual';
  targetEmail: string;
  entitlementKey?: string;
  justification: string;
}): Promise<{ statusCode: number; body: Record<string, unknown> }> {
  if (params.actorRole !== 'admin') {
    return {
      statusCode: 403,
      body: {
        ok: false,
        error: 'Separação de funções: apenas administradores autorizados podem alterar licenças comerciais.',
      },
    };
  }

  const email = params.targetEmail.trim().toLowerCase();
  const reason = params.justification.trim();
  const targetKey = (params.entitlementKey?.trim() || APP_ENTITLEMENT_KEY);

  if (!VALID_ENTITLEMENT_KEYS.has(targetKey)) {
    return {
      statusCode: 400,
      body: { ok: false, error: `Chave de licença inválida: ${targetKey}` },
    };
  }
  if (!email || !email.includes('@')) {
    return { statusCode: 400, body: { ok: false, error: 'E-mail de destino inválido.' } };
  }
  if (reason.length < 10) {
    return {
      statusCode: 400,
      body: { ok: false, error: 'Justificativa obrigatória (mínimo de 10 caracteres).' },
    };
  }

  if (params.action === 'grant_manual') {
    const profile = await params.repo.findUserProfileByEmail(email);
    const created: EntitlementRecord = await params.repo.createEntitlement({
      userId: profile?.id ?? null,
      buyerEmail: email,
      purchaseId: null,
      entitlementKey: targetKey,
      status: 'active',
      source: 'manual_admin',
      reason,
      updatedBy: params.actorId,
    });
    await params.repo.appendAuditLog({
      actorId: params.actorId,
      action: 'admin_manual_grant',
      entityType: 'entitlement',
      entityId: created.id,
      payload: { email, entitlementKey: targetKey, reason },
    });
    return { statusCode: 200, body: { ok: true, entitlement: created } };
  }

  const existing = await params.repo.listEntitlementsByEmail(email);
  let revoked = 0;
  const nowIso = new Date().toISOString();
  for (const ent of existing) {
    if (ent.entitlementKey === targetKey && ent.status === 'active') {
      await params.repo.updateEntitlementStatus(ent.id, 'revoked', {
        revokedAt: nowIso,
        reason,
        updatedBy: params.actorId,
      });
      revoked += 1;
    }
  }
  await params.repo.appendAuditLog({
    actorId: params.actorId,
    action: 'admin_manual_revoke',
    entityType: 'entitlement',
    entityId: email,
    payload: { email, entitlementKey: targetKey, reason, revokedCount: revoked },
  });
  return { statusCode: 200, body: { ok: true, revokedCount: revoked } };
}

export async function handleAdminUpdateProductMapping(params: {
  repo: CommerceRepository;
  actorId: string;
  actorRole: ServerUserRole;
  slug: string;
  kiwifyProductId: string | null;
  kiwifyOfferIds: string[];
}): Promise<{ statusCode: number; body: Record<string, unknown> }> {
  if (params.actorRole !== 'admin') {
    return {
      statusCode: 403,
      body: { ok: false, error: 'Apenas administradores podem atualizar mapeamento de produtos.' },
    };
  }
  if (!params.repo.updateProductKiwifyIds) {
    return { statusCode: 501, body: { ok: false, error: 'Atualização de produto indisponível.' } };
  }
  const updated = await params.repo.updateProductKiwifyIds(
    params.slug,
    params.kiwifyProductId,
    params.kiwifyOfferIds
  );
  await params.repo.appendAuditLog({
    actorId: params.actorId,
    action: 'admin_update_product_mapping',
    entityType: 'product',
    entityId: params.slug,
    payload: {
      hasProductId: Boolean(params.kiwifyProductId),
      offersCount: params.kiwifyOfferIds.length,
    },
  });
  return { statusCode: 200, body: { ok: true, product: updated } };
}

export async function handleTechnicalReviewDecision(params: {
  repo: CommerceRepository;
  actorId: string;
  actorEmail?: string;
  actorRole: ServerUserRole;
  entityType: 'installation' | 'card' | 'error_code';
  entityId: string;
  previousStatus?: string;
  newStatus: string;
  sourceReference?: string;
  targetModel?: string;
  reviewVersion?: string;
  justification: string;
}): Promise<{ statusCode: number; body: Record<string, unknown> }> {
  if (params.actorRole !== 'admin' && params.actorRole !== 'specialist_reviewer') {
    return {
      statusCode: 403,
      body: {
        ok: false,
        error: 'Apenas especialista revisor ou administrador pode registrar revisão técnica.',
      },
    };
  }

  const normalizedStatus = params.newStatus.trim();
  if (!OFFICIAL_REVIEW_STATUSES.has(normalizedStatus)) {
    return {
      statusCode: 400,
      body: {
        ok: false,
        error:
          'Status inválido. Use: Rascunho, Fonte documental identificada, Pendente de revisão, Aprovado ou Arquivado.',
      },
    };
  }

  // Separação de Funções (SoD): apenas specialist_reviewer pode conceder aprovação técnica!
  if (normalizedStatus === 'Aprovado' && params.actorRole !== 'specialist_reviewer') {
    return {
      statusCode: 403,
      body: {
        ok: false,
        error:
          'Separação de funções: apenas o Especialista Revisor autorizado pode aprovar conteúdo técnico.',
      },
    };
  }

  if (!params.entityId.trim()) {
    return { statusCode: 400, body: { ok: false, error: 'ID do registro é obrigatório.' } };
  }
  if (params.justification.trim().length < 10) {
    return {
      statusCode: 400,
      body: { ok: false, error: 'Justificativa técnica obrigatória (mínimo de 10 caracteres).' },
    };
  }

  const record = await params.repo.saveTechnicalReview({
    entityType: params.entityType,
    entityId: params.entityId.trim(),
    previousStatus: params.previousStatus ?? null,
    newStatus: normalizedStatus,
    reviewerId: params.actorId,
    reviewerEmail: params.actorEmail ?? null,
    sourceReference: params.sourceReference?.trim() || null,
    targetModel: params.targetModel?.trim() || null,
    reviewVersion: params.reviewVersion?.trim() || null,
    justification: params.justification.trim(),
  });
  await params.repo.appendAuditLog({
    actorId: params.actorId,
    action: 'technical_review_decision',
    entityType: params.entityType,
    entityId: params.entityId.trim(),
    payload: {
      previousStatus: params.previousStatus,
      newStatus: normalizedStatus,
      reviewVersion: params.reviewVersion ?? null,
    },
  });
  return { statusCode: 200, body: { ok: true, review: record } };
}
