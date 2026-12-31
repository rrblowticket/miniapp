const VERCEL_TOKEN = (process.env.VERCEL_TOKEN ?? '').trim();
const PROJECT_NAME = 'miniapp';
const PREVIEW_BRANCH = 'feat/central-split-pro-3.0';
const SUPABASE_URL = 'https://qlowgmipqqtanbmddaaw.supabase.co';
const SUPABASE_PUBLISHABLE_KEY = (
  process.env.SUPABASE_PUBLISHABLE_KEY ??
  process.env.VITE_SUPABASE_PUBLISHABLE_KEY ??
  ''
).trim();
const SUPABASE_SECRET_KEY = (process.env.SUPABASE_SECRET_KEY ?? '').trim();

if (!VERCEL_TOKEN) {
  console.error('BLOQUEIO: defina VERCEL_TOKEN no ambiente.');
  process.exit(1);
}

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

// 1. Atualiza SOMENTE variáveis de ambiente do Preview da branch feat/central-split-pro-3.0
if (SUPABASE_PUBLISHABLE_KEY || SUPABASE_SECRET_KEY) {
  if (!SUPABASE_PUBLISHABLE_KEY || !SUPABASE_SECRET_KEY) {
    console.error(
      'BLOQUEIO: informe ambas SUPABASE_PUBLISHABLE_KEY (sb_publishable_...) e SUPABASE_SECRET_KEY (sb_secret_...).'
    );
    process.exit(1);
  }
  if (!SUPABASE_PUBLISHABLE_KEY.startsWith('sb_publishable_')) {
    console.error('BLOQUEIO: SUPABASE_PUBLISHABLE_KEY deve iniciar com sb_publishable_.');
    process.exit(1);
  }
  if (!SUPABASE_SECRET_KEY.startsWith('sb_secret_')) {
    console.error('BLOQUEIO: SUPABASE_SECRET_KEY deve iniciar com sb_secret_.');
    process.exit(1);
  }

  const vars = [
    { key: 'VITE_SUPABASE_URL', value: SUPABASE_URL, type: 'plain' },
    { key: 'VITE_SUPABASE_PUBLISHABLE_KEY', value: SUPABASE_PUBLISHABLE_KEY, type: 'encrypted' },
    { key: 'SUPABASE_URL', value: SUPABASE_URL, type: 'plain' },
    { key: 'SUPABASE_SECRET_KEY', value: SUPABASE_SECRET_KEY, type: 'encrypted' },
  ];

  for (const v of vars) {
    await vercelFetch(`https://api.vercel.com/v10/projects/${PROJECT_NAME}/env?upsert=true`, {
      method: 'POST',
      body: JSON.stringify({
        key: v.key,
        value: v.value,
        type: v.type,
        target: ['preview'],
        gitBranch: PREVIEW_BRANCH,
      }),
    });
    console.log(`Variável Preview configurada (branch ${PREVIEW_BRANCH}): ${v.key}`);
  }
}

// 2. Localiza alias de preview e gera Shareable Link temporário (24h = 86400s) sem desativar proteção
const aliasHost = 'miniapp-git-feat-central-split-pro-30-rrblowticket.vercel.app';
const existing = await vercelFetch(`https://api.vercel.com/aliases/${aliasHost}/protection-bypass`);
console.log('Estado atual do bypass:', JSON.stringify(existing, null, 2));

if (process.env.CREATE_SHAREABLE_LINK === 'true') {
  const created = await vercelFetch(`https://api.vercel.com/aliases/${aliasHost}/protection-bypass`, {
    method: 'PATCH',
    body: JSON.stringify({ ttl: 86400 }),
  });
  console.log('Shareable Link gerado:', JSON.stringify(created, null, 2));
}
