import type { IncomingMessage, ServerResponse } from 'node:http';
import { processKiwifyWebhook } from '../../server/kiwifyWebhook.js';
import { checkRateLimit } from '../../server/rateLimit.js';
import {
  createSupabaseServiceClient,
  SupabaseCommerceRepository,
} from '../../server/supabaseAdmin.js';

export const config = {
  api: {
    bodyParser: false,
  },
};

function readRawBody(req: IncomingMessage): Promise<Buffer> {
  return new Promise((resolve, reject) => {
    const chunks: Buffer[] = [];
    req.on('data', (chunk: Buffer | string) => {
      chunks.push(Buffer.isBuffer(chunk) ? chunk : Buffer.from(chunk));
    });
    req.on('end', () => resolve(Buffer.concat(chunks)));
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
  if (req.method !== 'POST') {
    res.setHeader('Allow', 'POST');
    return sendJson(res, 405, { ok: false, error: 'Método não permitido. Use POST.' });
  }

  const rl = checkRateLimit(`kiwify:${getClientIp(req)}`, 120, 60_000);
  if (!rl.allowed) {
    res.setHeader('Retry-After', String(rl.retryAfterSeconds));
    return sendJson(res, 429, { ok: false, error: 'Limite de requisições excedido.' });
  }

  const webhookToken = process.env.KIWIFY_WEBHOOK_TOKEN ?? '';
  if (!webhookToken.trim()) {
    return sendJson(res, 503, {
      ok: false,
      error: 'Webhook Kiwify ainda não configurado (KIWIFY_WEBHOOK_TOKEN ausente no servidor).',
    });
  }

  const client = createSupabaseServiceClient();
  if (!client) {
    return sendJson(res, 503, {
      ok: false,
      error: 'Backend Supabase não configurado no servidor.',
    });
  }

  try {
    const rawBody = await readRawBody(req);
    const reqUrl = new URL(req.url ?? '/', 'http://localhost');
    const signatureQuery = reqUrl.searchParams.get('signature') ?? undefined;

    const repo = new SupabaseCommerceRepository(client);
    const result = await processKiwifyWebhook({
      rawBody,
      signatureQuery,
      config: {
        webhookToken,
        webhookTokenPrevious: process.env.KIWIFY_WEBHOOK_TOKEN_PREVIOUS,
      },
      repo,
    });

    return sendJson(res, result.statusCode, result.body);
  } catch (err) {
    console.error('[kiwify-webhook] erro interno:', err instanceof Error ? err.message : 'erro');
    return sendJson(res, 500, { ok: false, error: 'Falha interna ao processar evento.' });
  }
}
