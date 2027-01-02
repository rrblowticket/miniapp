import crypto from 'node:crypto';
import { describe, expect, it } from 'vitest';
import { evaluateUserAccess } from '../accessService.js';
import { processKiwifyWebhook, verifyKiwifyHmacSha1 } from '../kiwifyWebhook.js';
import type { ProductMapping } from '../types.js';
import { InMemoryCommerceRepository } from './helpers/inMemoryCommerceRepository.js';

const TEST_TOKEN = 'kiwify-token-de-teste';

const TEST_MAPPINGS: ProductMapping[] = [
  {
    slug: 'plano_basico_pdf',
    name: 'Plano Básico — Instala Split Pro (PDF)',
    planType: 'basic_pdf',
    grantsAppAccess: false,
    entitlementKey: 'instala_split_pro',
    kiwifyProductIds: ['prod-basic-fixture'],
    kiwifyOfferIds: ['offer-basic-fixture'],
  },
  {
    slug: 'plano_completo_central_split_pro',
    name: 'Plano Completo — Instala Split Pro + Diagnóstico 5.0 + App Central Split Pro',
    planType: 'complete_app',
    grantsAppAccess: true,
    entitlementKey: 'app_central_split_pro',
    kiwifyProductIds: ['prod-complete-fixture'],
    kiwifyOfferIds: ['offer-complete-fixture'],
  },
  {
    slug: 'order_bump_ferramentas',
    name: 'Order Bump — Ferramentas do Técnico Moderno',
    planType: 'order_bump',
    grantsAppAccess: false,
    entitlementKey: 'ferramentas_tecnico_moderno',
    kiwifyProductIds: ['prod-bump-fixture'],
    kiwifyOfferIds: ['offer-bump-fixture'],
  },
];

function signBody(bodyObj: unknown, token = TEST_TOKEN) {
  const rawBody = Buffer.from(JSON.stringify(bodyObj), 'utf8');
  const signature = crypto.createHmac('sha1', token).update(rawBody).digest('hex');
  return { rawBody, signature };
}

describe('Fase 06 — Integração Oficial Kiwify Webhook (11 cenários)', () => {
  it('1. valida o vetor oficial de teste HMAC-SHA1 da documentação Kiwify', () => {
    const officialBody = Buffer.from(
      '{"order_id":"9b1c2d3e-0000-4000-8000-000000000001","order_status":"paid","webhook_event_type":"order_approved"}',
      'utf8'
    );
    const officialSig = 'bf18f352a4f981b91dfa3f6d8742a81080ab8c86';
    expect(verifyKiwifyHmacSha1(officialBody, officialSig, [TEST_TOKEN])).toBe(true);
  });

  it('2. rejeita webhook com assinatura inválida ou ausente (401)', async () => {
    const repo = new InMemoryCommerceRepository(TEST_MAPPINGS);
    const { rawBody } = signBody({
      order_id: 'ord-invalid',
      webhook_event_type: 'order_approved',
    });
    const res = await processKiwifyWebhook({
      rawBody,
      signatureQuery: '0'.repeat(40),
      config: { webhookToken: TEST_TOKEN },
      repo,
    });
    expect(res.statusCode).toBe(401);
  });

  it('3. compra aprovada libera acesso e reenvio duplicado é idempotente', async () => {
    const repo = new InMemoryCommerceRepository(TEST_MAPPINGS);
    const { rawBody, signature } = signBody({
      order_id: 'ord-100',
      order_status: 'paid',
      webhook_event_type: 'order_approved',
      Customer: { email: 'comprador@teste.com' },
      Product: { product_id: 'prod-complete-fixture', product_offer_id: 'offer-complete-fixture' },
    });

    const first = await processKiwifyWebhook({
      rawBody,
      signatureQuery: signature,
      config: { webhookToken: TEST_TOKEN },
      repo,
    });
    expect(first.statusCode).toBe(200);
    expect(first.body.accessGranted).toBe(true);

    const dup = await processKiwifyWebhook({
      rawBody,
      signatureQuery: signature,
      config: { webhookToken: TEST_TOKEN },
      repo,
    });
    expect(dup.statusCode).toBe(200);
    expect(dup.body.duplicate).toBe(true);
    expect(repo.entitlements.length).toBe(1);
  });

  it('4. reembolso simulado revoga acesso daquela compra', async () => {
    const repo = new InMemoryCommerceRepository(TEST_MAPPINGS);
    const approved = signBody({
      order_id: 'ord-200',
      order_status: 'paid',
      webhook_event_type: 'order_approved',
      Customer: { email: 'reemb@teste.com' },
      Product: { product_id: 'prod-complete-fixture' },
    });
    await processKiwifyWebhook({ rawBody: approved.rawBody, signatureQuery: approved.signature, config: { webhookToken: TEST_TOKEN }, repo });

    const refunded = signBody({
      order_id: 'ord-200',
      order_status: 'refunded',
      webhook_event_type: 'order_refunded',
      Customer: { email: 'reemb@teste.com' },
      Product: { product_id: 'prod-complete-fixture' },
    });
    const res = await processKiwifyWebhook({ rawBody: refunded.rawBody, signatureQuery: refunded.signature, config: { webhookToken: TEST_TOKEN }, repo });
    expect(res.body.revokedCount).toBe(1);

    const access = await evaluateUserAccess({ repo, userId: 'u-reemb', email: 'reemb@teste.com', emailVerified: true });
    expect(access.hasAppAccess).toBe(false);
    expect(access.accessState).toBe('revoked');
  });

  it('5. chargeback revoga acesso imediatamente mesmo com customer_access.has_access=true', async () => {
    const repo = new InMemoryCommerceRepository(TEST_MAPPINGS);
    const approved = signBody({
      order_id: 'ord-300',
      order_status: 'paid',
      webhook_event_type: 'order_approved',
      Customer: { email: 'cb@teste.com' },
      Product: { product_id: 'prod-complete-fixture' },
    });
    await processKiwifyWebhook({ rawBody: approved.rawBody, signatureQuery: approved.signature, config: { webhookToken: TEST_TOKEN }, repo });

    const chargeback = signBody({
      order_id: 'ord-300',
      order_status: 'chargedback',
      webhook_event_type: 'chargeback',
      Customer: { email: 'cb@teste.com' },
      Product: { product_id: 'prod-complete-fixture' },
      Subscription: { customer_access: { has_access: true, access_until: '2028-01-01' } },
    });
    await processKiwifyWebhook({ rawBody: chargeback.rawBody, signatureQuery: chargeback.signature, config: { webhookToken: TEST_TOKEN }, repo });

    const access = await evaluateUserAccess({ repo, userId: 'u-cb', email: 'cb@teste.com', emailVerified: true });
    expect(access.hasAppAccess).toBe(false);
    expect(access.accessState).toBe('revoked');
  });

  it('6. eventos fora de ordem: reembolso antes de aprovação impede reativação indevida', async () => {
    const repo = new InMemoryCommerceRepository(TEST_MAPPINGS);
    const refunded = signBody({
      order_id: 'ord-ooo',
      order_status: 'refunded',
      webhook_event_type: 'order_refunded',
      Customer: { email: 'ooo@teste.com' },
      Product: { product_id: 'prod-complete-fixture' },
    });
    await processKiwifyWebhook({ rawBody: refunded.rawBody, signatureQuery: refunded.signature, config: { webhookToken: TEST_TOKEN }, repo });

    const lateApproved = signBody({
      order_id: 'ord-ooo',
      order_status: 'paid',
      webhook_event_type: 'order_approved',
      Customer: { email: 'ooo@teste.com' },
      Product: { product_id: 'prod-complete-fixture' },
    });
    const res = await processKiwifyWebhook({ rawBody: lateApproved.rawBody, signatureQuery: lateApproved.signature, config: { webhookToken: TEST_TOKEN }, repo });
    expect(res.body.outcome).toBe('ignored_out_of_order');
    expect(res.body.accessGranted).toBe(false);
  });

  it('7 & 8. comprador com múltiplas compras: reembolso de uma NÃO revoga outra válida', async () => {
    const repo = new InMemoryCommerceRepository(TEST_MAPPINGS);
    const buy1 = signBody({ order_id: 'ord-m1', order_status: 'paid', webhook_event_type: 'order_approved', Customer: { email: 'multi@teste.com' }, Product: { product_id: 'prod-complete-fixture' } });
    const buy2 = signBody({ order_id: 'ord-m2', order_status: 'paid', webhook_event_type: 'order_approved', Customer: { email: 'multi@teste.com' }, Product: { product_id: 'prod-complete-fixture' } });
    await processKiwifyWebhook({ rawBody: buy1.rawBody, signatureQuery: buy1.signature, config: { webhookToken: TEST_TOKEN }, repo });
    await processKiwifyWebhook({ rawBody: buy2.rawBody, signatureQuery: buy2.signature, config: { webhookToken: TEST_TOKEN }, repo });

    const refund1 = signBody({ order_id: 'ord-m1', order_status: 'refunded', webhook_event_type: 'order_refunded', Customer: { email: 'multi@teste.com' }, Product: { product_id: 'prod-complete-fixture' } });
    await processKiwifyWebhook({ rawBody: refund1.rawBody, signatureQuery: refund1.signature, config: { webhookToken: TEST_TOKEN }, repo });

    const access = await evaluateUserAccess({ repo, userId: 'u-multi', email: 'multi@teste.com', emailVerified: true });
    expect(access.hasAppAccess).toBe(true);
    expect(access.accessState).toBe('active');
  });

  it('9. oferta desconhecida e Plano Básico Instala Split Pro PDF não liberam o app pago', async () => {
    const repo = new InMemoryCommerceRepository(TEST_MAPPINGS);

    const unknown = signBody({ order_id: 'ord-unk', order_status: 'paid', webhook_event_type: 'order_approved', Customer: { email: 'unk@teste.com' }, Product: { product_id: 'prod-nao-mapeado' } });
    const rUnk = await processKiwifyWebhook({ rawBody: unknown.rawBody, signatureQuery: unknown.signature, config: { webhookToken: TEST_TOKEN }, repo });
    expect(rUnk.body.outcome).toBe('unmapped_offer');
    expect(rUnk.body.accessGranted).toBe(false);

    const basic = signBody({ order_id: 'ord-basic', order_status: 'paid', webhook_event_type: 'order_approved', Customer: { email: 'basic@teste.com' }, Product: { product_id: 'prod-basic-fixture' } });
    await processKiwifyWebhook({ rawBody: basic.rawBody, signatureQuery: basic.signature, config: { webhookToken: TEST_TOKEN }, repo });

    const access = await evaluateUserAccess({ repo, userId: 'u-basic', email: 'basic@teste.com', emailVerified: true });
    expect(access.hasAppAccess).toBe(false);
    expect(access.hasBasicPdfAccess).toBe(true);
    expect(access.accessState).toBe('basic_plan_only');
  });

  it('10. e-mail diferente do comprador permanece sem acesso', async () => {
    const repo = new InMemoryCommerceRepository(TEST_MAPPINGS);
    const approved = signBody({ order_id: 'ord-em', order_status: 'paid', webhook_event_type: 'order_approved', Customer: { email: 'real@teste.com' }, Product: { product_id: 'prod-complete-fixture' } });
    await processKiwifyWebhook({ rawBody: approved.rawBody, signatureQuery: approved.signature, config: { webhookToken: TEST_TOKEN }, repo });

    const other = await evaluateUserAccess({ repo, userId: 'u-o', email: 'outro@teste.com', emailVerified: true });
    expect(other.hasAppAccess).toBe(false);
    expect(other.accessState).toBe('pending_purchase');
  });

  it('11. Order Bump independente concede ferramentas_tecnico_moderno sem liberar o Plano Completo', async () => {
    const repo = new InMemoryCommerceRepository(TEST_MAPPINGS);
    const bumpOnly = signBody({
      order_id: 'ord-bump-only',
      order_status: 'paid',
      webhook_event_type: 'order_approved',
      Customer: { email: 'bump@teste.com' },
      Product: { product_id: 'prod-bump-fixture' },
    });
    const res = await processKiwifyWebhook({ rawBody: bumpOnly.rawBody, signatureQuery: bumpOnly.signature, config: { webhookToken: TEST_TOKEN }, repo });
    expect(res.body.accessGranted).toBe(false);

    const access = await evaluateUserAccess({ repo, userId: 'u-bump', email: 'bump@teste.com', emailVerified: true });
    expect(access.hasAppAccess).toBe(false);
    expect(access.hasOrderBumpAccess).toBe(true);
    expect(access.accessState).toBe('order_bump_only');
  });

  it('12. Plano Completo + order_bumps no mesmo pedido concede ambas licenças independentes', async () => {
    const repo = new InMemoryCommerceRepository(TEST_MAPPINGS);
    const combo = signBody({
      order_id: 'ord-combo',
      order_status: 'paid',
      webhook_event_type: 'order_approved',
      Customer: { email: 'combo@teste.com' },
      Product: { product_id: 'prod-complete-fixture' },
      order_bumps: [{ product_id: 'prod-bump-fixture' }],
    });
    await processKiwifyWebhook({ rawBody: combo.rawBody, signatureQuery: combo.signature, config: { webhookToken: TEST_TOKEN }, repo });

    const access = await evaluateUserAccess({ repo, userId: 'u-combo', email: 'combo@teste.com', emailVerified: true });
    expect(access.hasAppAccess).toBe(true);
    expect(access.hasOrderBumpAccess).toBe(true);
    expect(access.accessState).toBe('active');
  });
});
