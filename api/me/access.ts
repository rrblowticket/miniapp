import type { IncomingMessage, ServerResponse } from 'node:http';
import { evaluateUserAccess } from '../../server/accessService.js';
import { checkRateLimit } from '../../server/rateLimit.js';
import {
  createSupabaseServiceClient,
  SupabaseCommerceRepository,
  verifyBearerUser,
} from '../../server/supabaseAdmin.js';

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
  if (req.method !== 'GET') {
    res.setHeader('Allow', 'GET');
    return sendJson(res, 405, { ok: false, error: 'Método não permitido. Use GET.' });
  }

  const rl = checkRateLimit(`me-access:${getClientIp(req)}`, 60, 60_000);
  if (!rl.allowed) {
    res.setHeader('Retry-After', String(rl.retryAfterSeconds));
    return sendJson(res, 429, { ok: false, error: 'Limite de requisições excedido.' });
  }

  const client = createSupabaseServiceClient();
  if (!client) {
    return sendJson(res, 503, {
      ok: false,
      configured: false,
      error: 'Servidor Supabase não configurado.',
    });
  }

  const authHeader =
    typeof req.headers.authorization === 'string' ? req.headers.authorization : undefined;
  const user = await verifyBearerUser(client, authHeader);
  if (!user) {
    return sendJson(res, 401, { ok: false, error: 'Sessão inválida ou ausente.' });
  }

  const repo = new SupabaseCommerceRepository(client);
  const summary = await evaluateUserAccess({
    repo,
    userId: user.id,
    email: user.email,
    emailVerified: user.emailVerified,
  });

  return sendJson(res, 200, { ok: true, configured: true, access: summary });
}
