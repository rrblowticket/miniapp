import type {
  CommerceRepository,
  ServerUserRole,
  UserAccessSummary,
} from './types.ts';

export const APP_ENTITLEMENT_KEY = 'app_central_split_pro';
export const BASIC_PDF_ENTITLEMENT_KEY = 'guia_pdf_basico';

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
      activeEntitlements: [APP_ENTITLEMENT_KEY],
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
  const hasBasicOnly = !hasAppAccess && activeEntitlements.includes(BASIC_PDF_ENTITLEMENT_KEY);
  const hasRevokedAppEntitlement =
    !hasAppAccess &&
    entitlements.some(
      (e) =>
        e.entitlementKey === APP_ENTITLEMENT_KEY &&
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
      activeEntitlements,
      purchasesCount: purchases.length,
      lastPurchaseStatus,
    };
  }

  if (hasRevokedAppEntitlement) {
    return {
      userId,
      email: normEmail,
      emailVerified: true,
      role,
      accessState: 'revoked',
      hasAppAccess: false,
      activeEntitlements,
      purchasesCount: purchases.length,
      lastPurchaseStatus,
      reason: 'Acesso revogado por reembolso, chargeback ou decisão administrativa.',
    };
  }

  if (hasBasicOnly) {
    return {
      userId,
      email: normEmail,
      emailVerified: true,
      role,
      accessState: 'basic_plan_only',
      hasAppAccess: false,
      activeEntitlements,
      purchasesCount: purchases.length,
      lastPurchaseStatus,
      reason: 'Conta possui apenas o Plano Básico (PDF na área de membros da Kiwify).',
    };
  }

  return {
    userId,
    email: normEmail,
    emailVerified: true,
    role,
    accessState: 'pending_purchase',
    hasAppAccess: false,
    activeEntitlements,
    purchasesCount: purchases.length,
    lastPurchaseStatus,
    reason: 'Nenhuma compra aprovada do Plano Completo encontrada para este e-mail.',
  };
}

export async function handleAdminGrantOrRevoke(params: {
  repo: CommerceRepository;
  actorId: string;
  actorRole: ServerUserRole;
  action: 'grant_manual' | 'revoke_manual';
  targetEmail: string;
  justification: string;
}): Promise<{ statusCode: number; body: Record<string, unknown> }> {
  if (params.actorRole !== 'admin') {
    return {
      statusCode: 403,
      body: { ok: false, error: 'Apenas administradores autorizados podem alterar acessos.' },
    };
  }

  const email = params.targetEmail.trim().toLowerCase();
  const reason = params.justification.trim();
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
    const created = await params.repo.createEntitlement({
      userId: profile?.id ?? null,
      buyerEmail: email,
      purchaseId: null,
      entitlementKey: APP_ENTITLEMENT_KEY,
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
      payload: { email, reason },
    });
    return { statusCode: 200, body: { ok: true, entitlement: created } };
  }

  const existing = await params.repo.listEntitlementsByEmail(email);
  let revoked = 0;
  const nowIso = new Date().toISOString();
  for (const ent of existing) {
    if (ent.entitlementKey === APP_ENTITLEMENT_KEY && ent.status === 'active') {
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
    payload: { email, reason, revokedCount: revoked },
  });
  return { statusCode: 200, body: { ok: true, revokedCount: revoked } };
}

export async function handleTechnicalReviewDecision(params: {
  repo: CommerceRepository;
  actorId: string;
  actorRole: ServerUserRole;
  entityType: 'installation' | 'card' | 'error_code';
  entityId: string;
  previousStatus?: string;
  newStatus: string;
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
  if (!params.entityId.trim() || !params.newStatus.trim()) {
    return { statusCode: 400, body: { ok: false, error: 'Registro e status são obrigatórios.' } };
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
    newStatus: params.newStatus.trim(),
    reviewerId: params.actorId,
    justification: params.justification.trim(),
  });
  await params.repo.appendAuditLog({
    actorId: params.actorId,
    action: 'technical_review_decision',
    entityType: params.entityType,
    entityId: params.entityId.trim(),
    payload: { previousStatus: params.previousStatus, newStatus: params.newStatus },
  });
  return { statusCode: 200, body: { ok: true, review: record } };
}
