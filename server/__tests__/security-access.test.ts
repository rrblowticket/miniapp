import { describe, expect, it } from 'vitest';
import {
  evaluateUserAccess,
  handleAdminGrantOrRevoke,
  handleTechnicalReviewDecision,
} from '../accessService';
import { checkRateLimit, resetRateLimitsForTests } from '../rateLimit';
import { InMemoryCommerceRepository } from '../types';

describe('Fase 13 — Segurança, RBAC, Rate Limit e Auditoria', () => {
  it('nega acesso pago para e-mail não verificado ou autenticado sem compra', async () => {
    const repo = new InMemoryCommerceRepository();

    const unverified = await evaluateUserAccess({
      repo,
      userId: 'u-1',
      email: 'novo@teste.com',
      emailVerified: false,
    });
    expect(unverified.hasAppAccess).toBe(false);

    const noPurchase = await evaluateUserAccess({
      repo,
      userId: 'u-2',
      email: 'semcompra@teste.com',
      emailVerified: true,
    });
    expect(noPurchase.hasAppAccess).toBe(false);
    expect(noPurchase.accessState).toBe('pending_purchase');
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

    const review = await handleTechnicalReviewDecision({
      repo,
      actorId: 'u-client',
      actorRole: 'customer',
      entityType: 'installation',
      entityId: 'inst-lg-dual-inverter',
      newStatus: 'Aprovado por especialista',
      justification: 'Tentativa sem autorização',
    });
    expect(review.statusCode).toBe(403);
  });

  it('permite concessão e revogação manual apenas por admin com justificativa obrigatória', async () => {
    const repo = new InMemoryCommerceRepository();

    const shortReason = await handleAdminGrantOrRevoke({
      repo,
      actorId: 'u-admin',
      actorRole: 'admin',
      action: 'grant_manual',
      targetEmail: 'vip@teste.com',
      justification: 'curto',
    });
    expect(shortReason.statusCode).toBe(400);

    const grant = await handleAdminGrantOrRevoke({
      repo,
      actorId: 'u-admin',
      actorRole: 'admin',
      action: 'grant_manual',
      targetEmail: 'vip@teste.com',
      justification: 'Liberação de suporte validada pelo proprietário.',
    });
    expect(grant.statusCode).toBe(200);
    expect(repo.auditLogs.length).toBe(1);

    const active = await evaluateUserAccess({
      repo,
      userId: 'u-vip',
      email: 'vip@teste.com',
      emailVerified: true,
    });
    expect(active.hasAppAccess).toBe(true);

    const revoke = await handleAdminGrantOrRevoke({
      repo,
      actorId: 'u-admin',
      actorRole: 'admin',
      action: 'revoke_manual',
      targetEmail: 'vip@teste.com',
      justification: 'Revogação manual após solicitação do cliente.',
    });
    expect(revoke.statusCode).toBe(200);
    expect(revoke.body.revokedCount).toBe(1);

    const after = await evaluateUserAccess({
      repo,
      userId: 'u-vip',
      email: 'vip@teste.com',
      emailVerified: true,
    });
    expect(after.hasAppAccess).toBe(false);
    expect(after.accessState).toBe('revoked');
  });

  it('permite revisão técnica por specialist_reviewer e grava trilha de auditoria', async () => {
    const repo = new InMemoryCommerceRepository();
    const res = await handleTechnicalReviewDecision({
      repo,
      actorId: 'u-rev',
      actorRole: 'specialist_reviewer',
      entityType: 'installation',
      entityId: 'inst-midea-liva-12k',
      previousStatus: 'Pendente de revisão técnica',
      newStatus: 'Fonte documental identificada',
      justification: 'Revisão documental inicial registrada com base no IOM Rev. A.',
    });
    expect(res.statusCode).toBe(200);
    expect(repo.technicalReviews.length).toBe(1);
    expect(repo.auditLogs.length).toBe(1);
  });

  it('aplica rate limiting sliding-window (429)', () => {
    resetRateLimitsForTests();
    expect(checkRateLimit('ip-test', 2, 10_000, 1000).allowed).toBe(true);
    expect(checkRateLimit('ip-test', 2, 10_000, 2000).allowed).toBe(true);
    const third = checkRateLimit('ip-test', 2, 10_000, 3000);
    expect(third.allowed).toBe(false);
    expect(third.retryAfterSeconds).toBeGreaterThan(0);
  });
});
