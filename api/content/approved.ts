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

/**
 * Retorna exclusivamente registros técnicos de instalação formalmente aprovados
 * por Especialista Revisor. Nunca expõe registros pendentes, rascunhos ou arquivados.
 */
export default async function handler(req: IncomingMessage, res: ServerResponse) {
  if (req.method !== 'GET') {
    res.setHeader('Allow', 'GET');
    return sendJson(res, 405, { ok: false, error: 'Método não permitido. Use GET.' });
  }

  const rl = checkRateLimit(`content-approved:${getClientIp(req)}`, 60, 60_000);
  if (!rl.allowed) {
    res.setHeader('Retry-After', String(rl.retryAfterSeconds));
    return sendJson(res, 429, { ok: false, error: 'Limite de requisições excedido.' });
  }

  const client = createSupabaseServiceClient();
  if (!client) {
    return sendJson(res, 503, { ok: false, error: 'Backend Supabase não configurado.' });
  }

  const authHeader =
    typeof req.headers.authorization === 'string' ? req.headers.authorization : undefined;
  const user = await verifyBearerUser(client, authHeader);
  if (!user) {
    return sendJson(res, 401, { ok: false, error: 'Autenticação obrigatória.' });
  }

  const repo = new SupabaseCommerceRepository(client);
  const access = await evaluateUserAccess({
    repo,
    userId: user.id,
    email: user.email,
    emailVerified: user.emailVerified,
  });

  if (!access.hasAppAccess) {
    return sendJson(res, 403, {
      ok: false,
      error: 'Acesso exclusivo a assinantes ativos do Plano Completo.',
    });
  }

  const approvedInstallations = repo.listApprovedTechnicalReferences
    ? await repo.listApprovedTechnicalReferences()
    : [];

  return sendJson(res, 200, {
    ok: true,
    installations: approvedInstallations,
  });
}
