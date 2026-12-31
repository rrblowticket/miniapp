const VERCEL_TOKEN = (process.env.VERCEL_TOKEN ?? '').trim();
const ALIAS_HOST = 'miniapp-git-feat-central-split-pro-30-rrblowticket.vercel.app';

if (!VERCEL_TOKEN) {
  console.error('BLOQUEIO: defina VERCEL_TOKEN no ambiente.');
  process.exit(1);
}

/**
 * Este script NÃO envia chaves Supabase para api.vercel.com.
 * Motivo: segredos salvos via cartão seguro com proxy http_secret só são substituídos
 * nos hosts autorizados (qlowgmipqqtanbmddaaw.supabase.co). Configure as 4 variáveis
 * manualmente no painel da Vercel (Project miniapp → Settings → Environment Variables →
 * Target: Preview → Branch: feat/central-split-pro-3.0).
 */
const headers = {
  Authorization: `Bearer ${VERCEL_TOKEN}`,
  'Content-Type': 'application/json',
};

async function vercelFetch(url, opts = {}) {
  const res = await fetch(url, { ...opts, headers: { ...headers, ...(opts.headers ?? {}) } });
  const text = await res.text();
  if (!res.ok) throw new Error(`Vercel API ${res.status}: ${text}`);
  return text ? JSON.parse(text) : {};
}

const existing = await vercelFetch(`https://api.vercel.com/aliases/${ALIAS_HOST}/protection-bypass`);
console.log('Estado atual do bypass (proteção mantida ativa):', JSON.stringify(existing, null, 2));

if (process.env.CREATE_SHAREABLE_LINK === 'true') {
  const created = await vercelFetch(`https://api.vercel.com/aliases/${ALIAS_HOST}/protection-bypass`, {
    method: 'PATCH',
    body: JSON.stringify({ ttl: 86400 }),
  });
  console.log('Shareable Link temporário (24h) gerado:', JSON.stringify(created, null, 2));
}
