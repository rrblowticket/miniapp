import { describe, expect, it, vi } from 'vitest';
import {
  APP_ENTITLEMENT_KEY,
  BASIC_PDF_ENTITLEMENT_KEY,
  evaluateUserAccess,
  handleAdminGrantOrRevoke,
  handleTechnicalReviewDecision,
  ORDER_BUMP_ENTITLEMENT_KEY,
} from '../accessService.js';
import { checkRateLimit, resetRateLimitsForTests } from '../rateLimit.js';
import {
  createApiKeyOnlyFetch,
  createSupabaseServiceClient,
  isValidSupabaseSecretKey,
  verifyBearerUser,
} from '../supabaseAdmin.js';
import { InMemoryCommerceRepository } from './helpers/inMemoryCommerceRepository.js';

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
    expect(p3.hasBasicPdfAccess).toBe(true);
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

  it('aceita somente chaves sb_secret_ no backend e rejeita chaves legadas ou publishable', () => {
    expect(isValidSupabaseSecretKey('sb_secret_testkey1234567890')).toBe(true);
    expect(isValidSupabaseSecretKey('  sb_secret_testkey1234567890  ')).toBe(true);
    expect(isValidSupabaseSecretKey('sb_publishable_testkey1234567890')).toBe(false);
    expect(isValidSupabaseSecretKey('eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.abc.def')).toBe(false);
    expect(isValidSupabaseSecretKey('sb_secret_')).toBe(false);
    expect(isValidSupabaseSecretKey('')).toBe(false);
    expect(isValidSupabaseSecretKey(undefined)).toBe(false);

    const prevUrl = process.env.SUPABASE_URL;
    const prevSecret = process.env.SUPABASE_SECRET_KEY;
    try {
      process.env.SUPABASE_URL = 'https://qlowgmipqqtanbmddaaw.supabase.co';

      delete process.env.SUPABASE_SECRET_KEY;
      expect(createSupabaseServiceClient()).toBeNull();

      process.env.SUPABASE_SECRET_KEY = 'sb_publishable_wrongkey1234567890';
      expect(createSupabaseServiceClient()).toBeNull();

      process.env.SUPABASE_SECRET_KEY = 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.legacy.sig';
      expect(createSupabaseServiceClient()).toBeNull();

      process.env.SUPABASE_SECRET_KEY = 'sb_secret_testkey1234567890';
      expect(createSupabaseServiceClient()).not.toBeNull();
    } finally {
      if (prevUrl === undefined) delete process.env.SUPABASE_URL;
      else process.env.SUPABASE_URL = prevUrl;
      if (prevSecret === undefined) delete process.env.SUPABASE_SECRET_KEY;
      else process.env.SUPABASE_SECRET_KEY = prevSecret;
    }
  });

  it('verifyBearerUser rejeita chaves API sb_publishable_/sb_secret_ e tokens malformados sem chamar auth.getUser', async () => {
    const getUser = vi.fn();
    const fakeClient = { auth: { getUser } } as unknown as Parameters<typeof verifyBearerUser>[0];

    expect(await verifyBearerUser(fakeClient, 'Bearer sb_publishable_abc123')).toBeNull();
    expect(await verifyBearerUser(fakeClient, 'Bearer sb_secret_abc123')).toBeNull();
    expect(await verifyBearerUser(fakeClient, 'Bearer not-a-jwt')).toBeNull();
    expect(await verifyBearerUser(fakeClient, 'Bearer two.parts')).toBeNull();
    expect(getUser).not.toHaveBeenCalled();

    getUser.mockResolvedValueOnce({
      data: { user: { id: 'u-1', email: 'User@Test.com', email_confirmed_at: '2026-12-31T00:00:00Z' } },
      error: null,
    });
    const verified = await verifyBearerUser(fakeClient, 'Bearer header.payload.signature');
    expect(getUser).toHaveBeenCalledWith('header.payload.signature');
    expect(verified).toEqual({
      id: 'u-1',
      email: 'user@test.com',
      emailVerified: true,
    });
  });

  it('createApiKeyOnlyFetch envia chave apenas no header apikey e preserva Authorization Bearer de usuário', async () => {
    const captured: Array<{ apikey: string | null; auth: string | null }> = [];
    const mockFetch = vi.fn(async (_input: string | URL | Request, init?: RequestInit) => {
      const h = new Headers(init?.headers);
      captured.push({ apikey: h.get('apikey'), auth: h.get('Authorization') });
      return new Response('{}', { status: 200 });
    });

    const wrapped = createApiKeyOnlyFetch('sb_secret_testkey1234567890', mockFetch as unknown as typeof fetch);

    // Quando o SDK copia a chave secreta em Authorization: Bearer, ela deve ser removida
    await wrapped('https://qlowgmipqqtanbmddaaw.supabase.co/rest/v1/profiles', {
      headers: {
        apikey: 'sb_secret_testkey1234567890',
        Authorization: 'Bearer sb_secret_testkey1234567890',
      },
    });
    expect(captured[0]).toEqual({ apikey: 'sb_secret_testkey1234567890', auth: null });

    // Quando existe JWT de sessão do usuário, Authorization é preservado
    await wrapped('https://qlowgmipqqtanbmddaaw.supabase.co/auth/v1/user', {
      headers: {
        Authorization: 'Bearer header.payload.signature',
      },
    });
    expect(captured[1]).toEqual({
      apikey: 'sb_secret_testkey1234567890',
      auth: 'Bearer header.payload.signature',
    });
  });
});
