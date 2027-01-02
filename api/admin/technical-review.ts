import type { IncomingMessage, ServerResponse } from 'node:http';
import { handleTechnicalReviewDecision } from '../../server/accessService.js';
import { getAllPendingCatalogItems } from '../../server/data/pendingCatalog.js';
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
  const rl = checkRateLimit(`admin-tech:${getClientIp(req)}`, 40, 60_000);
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

  if (actorRole !== 'admin' && actorRole !== 'specialist_reviewer') {
    return sendJson(res, 403, { ok: false, error: 'Apenas revisor ou administrador autorizado.' });
  }

  if (req.method === 'GET') {
    const reviews = await repo.listTechnicalReviews(100);
    const pendingItems = getAllPendingCatalogItems().map((item) => {
      const latest = reviews.find(
        (r) => r.entityType === item.entityType && r.entityId === item.entityId
      );
      return {
        ...item,
        statusAtual: latest?.newStatus ?? item.statusInicial,
        ultimaRevisao: latest ?? null,
      };
    });
    return sendJson(res, 200, { ok: true, pendingItems, reviews });
  }

  if (req.method === 'POST') {
    const body = await readJsonBody(req);
    const entityType =
      body.entityType === 'installation' || body.entityType === 'error_code'
        ? body.entityType
        : 'card';
    const result = await handleTechnicalReviewDecision({
      repo,
      actorId: user.id,
      actorEmail: user.email,
      actorRole,
      entityType,
      entityId: String(body.entityId ?? ''),
      previousStatus: body.previousStatus ? String(body.previousStatus) : undefined,
      newStatus: String(body.newStatus ?? ''),
      sourceReference: body.sourceReference ? String(body.sourceReference) : undefined,
      targetModel: body.targetModel ? String(body.targetModel) : undefined,
      reviewVersion: body.reviewVersion ? String(body.reviewVersion) : undefined,
      justification: String(body.justification ?? ''),
    });
    return sendJson(res, result.statusCode, result.body);
  }

  res.setHeader('Allow', 'GET, POST');
  return sendJson(res, 405, { ok: false, error: 'Método não permitido.' });
}
