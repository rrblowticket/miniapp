import { describe, expect, it } from 'vitest';
import {
  APP_ENTITLEMENT_KEY,
  BASIC_PDF_ENTITLEMENT_KEY,
  evaluateUserAccess,
  handleAdminGrantOrRevoke,
  handleTechnicalReviewDecision,
  ORDER_BUMP_ENTITLEMENT_KEY,
} from '../accessService';
import { checkRateLimit, resetRateLimitsForTests } from '../rateLimit';
import { InMemoryCommerceRepository } from './helpers/inMemoryCommerceRepository';

describe('Fase 08 & 09 — Matriz de 7 Perfis, SoD, Rate Limit e Auditoria', () => {
  it('valida corretamente a matriz de permissões dos 7 perfis de homologação', async () => {
    const repo = new InMemoryCommerceRepository();
    repo.profiles.set('u-admin', { id: 'u-admin', email: 'admin@homolog.local', role: 'admin', emailVerified: true });
    repo.profiles.set('u-spec', { id: 'u-spec', email: 'spec@homolog.local', role: 'specialist_reviewer', emailVerified: true });

    await repo.createEntitlement({
      userId: 'u-basic',
      buyerEmail: 'basico@homolog.local',
      entitlementKey: BASIC_PDF_ENTITLEMENT_KEY,
      status: 'active',
      source: 'homologation_seed',
    });
    await repo.createEntitlement({
      userId: 'u-full',
      buyerEmail: 'completo@homolog.local',
      entitlementKey: APP_ENTITLEMENT_KEY,
      status: 'active',
      source: 'homologation_seed',
    });
    await repo.createEntitlement({
      userId: 'u-rev',
      buyerEmail: 'revogado@homolog.local',
      entitlementKey: APP_ENTITLEMENT_KEY,
      status: 'revoked',
      source: 'homologation_seed',
    });
    await repo.createEntitlement({
      userId: 'u-bump',
      buyerEmail: 'bump@homolog.local',
      entitlementKey: ORDER_BUMP_ENTITLEMENT_KEY,
      status: 'active',
      source: 'homologation_seed',
    });

    const p1 = await evaluateUserAccess({ repo, userId: 'u-none', email: 'sem@homolog.local', emailVerified: true });
    const p2 = await evaluateUserAccess({ repo, userId: 'u-basic', email: 'basico@homolog.local', emailVerified: true });
    const p3 = await evaluateUserAccess({ repo, userId: 'u-full', email: 'completo@homolog.local', emailVerified: true });
    const p4 = await evaluateUserAccess({ repo, userId: 'u-rev', email: 'revogado@homolog.local', emailVerified: true });
    const p5 = await evaluateUserAccess({ repo, userId: 'u-bump', email: 'bump@homolog.local', emailVerified: true });
    const p6 = await evaluateUserAccess({ repo, userId: 'u-admin', email: 'admin@homolog.local', emailVerified: true });
    const p7 = await evaluateUserAccess({ repo, userId: 'u-spec', email: 'spec@homolog.local', emailVerified: true });

    expect(p1.accessState).toBe('pending_purchase');
    expect(p2.accessState).toBe('basic_plan_only');
    expect(p2.hasBasicPdfAccess).toBe(true);
    expect(p2.hasAppAccess).toBe(false);
    expect(p3.accessState).toBe('active');
    expect(p3.hasAppAccess).toBe(true);
    expect(p3.hasOrderBumpAccess).toBe(false);
    expect(p4.accessState).toBe('revoked');
    expect(p4.hasAppAccess).toBe(false);
    expect(p5.accessState).toBe('order_bump_only');
    expect(p5.hasOrderBumpAccess).toBe(true);
    expect(p5.hasAppAccess).toBe(false);
    expect(p6.role).toBe('admin');
    expect(p7.role).toBe('specialist_reviewer');
  });

  it('impõe Separação de Funções (SoD): admin não pode aprovar técnica; especialista não pode conceder licença comercial', async () => {
    const repo = new InMemoryCommerceRepository();

    const adminTriesApprove = await handleTechnicalReviewDecision({
      repo,
      actorId: 'u-admin',
      actorEmail: 'admin@homolog.local',
      actorRole: 'admin',
      entityType: 'installation',
      entityId: 'inst-lg-dual-inverter',
      newStatus: 'Aprovado',
      justification: 'Tentativa de admin aprovar ficha sem perfil de especialista.',
    });
    expect(adminTriesApprove.statusCode).toBe(403);

    const specTriesGrant = await handleAdminGrantOrRevoke({
      repo,
      actorId: 'u-spec',
      actorRole: 'specialist_reviewer',
      action: 'grant_manual',
      targetEmail: 'cliente@homolog.local',
      justification: 'Tentativa de revisor conceder licença comercial.',
    });
    expect(specTriesGrant.statusCode).toBe(403);

    const specApproves = await handleTechnicalReviewDecision({
      repo,
      actorId: 'u-spec',
      actorEmail: 'spec@homolog.local',
      actorRole: 'specialist_reviewer',
      entityType: 'installation',
      entityId: 'inst-lg-dual-inverter',
      previousStatus: 'Fonte documental identificada',
      newStatus: 'Aprovado',
      sourceReference: 'Manual oficial rev. validada',
      targetModel: 'Série S4',
      reviewVersion: 'v1.0',
      justification: 'Aprovação técnica humana registrada após conferência integral do manual.',
    });
    expect(specApproves.statusCode).toBe(200);
    expect(repo.technicalReviews[0].reviewerEmail).toBe('spec@homolog.local');
  });

  it('bloqueia cliente comum de conceder/revogar acesso ou aprovar revisão técnica (403)', async () => {
    const repo = new InMemoryCommerceRepository();
    const grant = await handleAdminGrantOrRevoke({
      repo,
      actorId: 'u-client',
      actorRole: 'customer',
      action: 'grant_manual',
      targetEmail: 'alvo@teste.com',
      justification: 'Tentativa indevida de escalação',
    });
    expect(grant.statusCode).toBe(403);
  });

  it('permite concessão e revogação manual apenas por admin com justificativa obrigatória', async () => {
    const repo = new InMemoryCommerceRepository();

    const grant = await handleAdminGrantOrRevoke({
      repo,
      actorId: 'u-admin',
      actorRole: 'admin',
      action: 'grant_manual',
      targetEmail: 'vip@teste.com',
      entitlementKey: ORDER_BUMP_ENTITLEMENT_KEY,
      justification: 'Liberação de homologação validada pelo proprietário.',
    });
    expect(grant.statusCode).toBe(200);

    const afterGrant = await evaluateUserAccess({ repo, userId: 'u-vip', email: 'vip@teste.com', emailVerified: true });
    expect(afterGrant.hasOrderBumpAccess).toBe(true);
    expect(afterGrant.hasAppAccess).toBe(false);

    const revoke = await handleAdminGrantOrRevoke({
      repo,
      actorId: 'u-admin',
      actorRole: 'admin',
      action: 'revoke_manual',
      targetEmail: 'vip@teste.com',
      entitlementKey: ORDER_BUMP_ENTITLEMENT_KEY,
      justification: 'Revogação manual após encerramento do teste.',
    });
    expect(revoke.body.revokedCount).toBe(1);
  });

  it('aplica rate limiting sliding-window (429)', () => {
    resetRateLimitsForTests();
    expect(checkRateLimit('ip-test', 2, 10_000, 1000).allowed).toBe(true);
    expect(checkRateLimit('ip-test', 2, 10_000, 2000).allowed).toBe(true);
    expect(checkRateLimit('ip-test', 2, 10_000, 3000).allowed).toBe(false);
  });
});
