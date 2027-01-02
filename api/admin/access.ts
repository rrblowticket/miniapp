import type { IncomingMessage, ServerResponse } from 'node:http';
import {
  handleAdminGrantOrRevoke,
  handleAdminUpdateProductMapping,
} from '../../server/accessService.js';
import { checkRateLimit } from '../../server/rateLimit.js';
import {
  createSupabaseServiceClient,
  SupabaseCommerceRepository,
  verifyBearerUser,
} from '../../server/supabaseAdmin.js';

function readJsonBody(req: IncomingMessage): Promise<Record<string, unknown>> {
  return new Promise((resolve, reject) => {
    const chunks: Buffer[] = [];
    req.on('data', (c: Buffer | string) => chunks.push(Buffer.isBuffer(c) ? c : Buffer.from(c)));
    req.on('end', () => {
      try {
        resolve(JSON.parse(Buffer.concat(chunks).toString('utf8')) as Record<string, unknown>);
      } catch {
        resolve({});
      }
    });
    req.on('error', reject);
  });
}

function sendJson(res: ServerResponse, status: number, payload: Record<string, unknown>) {
  res.statusCode = status;
  res.setHeader('Content-Type', 'application/json; charset=utf-8');
  res.setHeader('Cache-Control', 'no-store');
  res.end(JSON.stringify(payload));
}

function getClientIp(req: IncomingMessage): string {
  const fwd = req.headers['x-forwarded-for'];
  if (typeof fwd === 'string') return fwd.split(',')[0].trim();
  return req.socket?.remoteAddress ?? 'unknown';
}

export default async function handler(req: IncomingMessage, res: ServerResponse) {
  const rl = checkRateLimit(`admin-access:${getClientIp(req)}`, 40, 60_000);
  if (!rl.allowed) {
    res.setHeader('Retry-After', String(rl.retryAfterSeconds));
    return sendJson(res, 429, { ok: false, error: 'Limite de requisições excedido.' });
  }

  const client = createSupabaseServiceClient();
  if (!client) {
    return sendJson(res, 503, { ok: false, error: 'Supabase não configurado no servidor.' });
  }

  const authHeader =
    typeof req.headers.authorization === 'string' ? req.headers.authorization : undefined;
  const user = await verifyBearerUser(client, authHeader);
  if (!user) {
    return sendJson(res, 401, { ok: false, error: 'Autenticação obrigatória.' });
  }

  const repo = new SupabaseCommerceRepository(client);
  const profile = await repo.findUserProfileById(user.id);
  const actorRole = profile?.role ?? 'customer';

  if (actorRole !== 'admin') {
    return sendJson(res, 403, {
      ok: false,
      error: 'Separação de funções: acesso restrito exclusivamente a administradores.',
    });
  }

  if (req.method === 'GET') {
    const [users, products, purchases, entitlements, webhookEvents, auditLogs, technicalReviews] =
      await Promise.all([
        repo.listAllUsers(),
        repo.getProductMappings(),
        repo.listAllPurchases(),
        repo.listAllEntitlements(),
        repo.listWebhookEvents(50),
        repo.listAuditLogs(50),
        repo.listTechnicalReviews(50),
      ]);
    return sendJson(res, 200, {
      ok: true,
      users,
      products,
      purchases,
      entitlements,
      webhookEvents,
      auditLogs,
      technicalReviews,
    });
  }

  if (req.method === 'POST') {
    const body = await readJsonBody(req);

    if (body.action === 'update_product_mapping') {
      const offerIds = Array.isArray(body.kiwifyOfferIds)
        ? body.kiwifyOfferIds.map((x) => String(x).trim()).filter(Boolean)
        : String(body.kiwifyOfferIds ?? '')
            .split(',')
            .map((s) => s.trim())
            .filter(Boolean);
      const result = await handleAdminUpdateProductMapping({
        repo,
        actorId: user.id,
        actorRole,
        slug: String(body.slug ?? ''),
        kiwifyProductId: body.kiwifyProductId ? String(body.kiwifyProductId) : null,
        kiwifyOfferIds: offerIds,
      });
      return sendJson(res, result.statusCode, result.body);
    }

    const action = body.action === 'revoke_manual' ? 'revoke_manual' : 'grant_manual';
    const result = await handleAdminGrantOrRevoke({
      repo,
      actorId: user.id,
      actorRole,
      action,
      targetEmail: String(body.targetEmail ?? ''),
      entitlementKey: body.entitlementKey ? String(body.entitlementKey) : undefined,
      justification: String(body.justification ?? ''),
    });
    return sendJson(res, result.statusCode, result.body);
  }

  res.setHeader('Allow', 'GET, POST');
  return sendJson(res, 405, { ok: false, error: 'Método não permitido.' });
}
