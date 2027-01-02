import crypto from 'node:crypto';
import fs from 'node:fs';
import path from 'node:path';
import { createClient } from '@supabase/supabase-js';

const EXPECTED_URL = 'https://qlowgmipqqtanbmddaaw.supabase.co';
const SYNTHETIC_DOMAIN = '@splitpro-homolog.local';

const supabaseUrl = (process.env.SUPABASE_URL ?? EXPECTED_URL).trim();
const secretKey = (process.env.SUPABASE_SECRET_KEY ?? '').trim();
const publishableKey = (
  process.env.SUPABASE_PUBLISHABLE_KEY ??
  process.env.VITE_SUPABASE_PUBLISHABLE_KEY ??
  ''
).trim();

if (supabaseUrl !== EXPECTED_URL) {
  console.error(`BLOQUEIO DE SEGURANÇA: URL "${supabaseUrl}" diferente de "${EXPECTED_URL}".`);
  process.exit(1);
}
if (!secretKey || !publishableKey) {
  console.error(
    'BLOQUEIO: defina SUPABASE_SECRET_KEY e SUPABASE_PUBLISHABLE_KEY no ambiente (ou via cartão seguro com proxy http_secret).'
  );
  process.exit(1);
}
if (secretKey.startsWith('eyJ') || publishableKey.startsWith('eyJ')) {
  console.error(
    'BLOQUEIO: chaves legadas JWT (eyJ...) não são permitidas. Use as novas chaves publishable e secret.'
  );
  process.exit(1);
}
if (secretKey === publishableKey) {
  console.error('BLOQUEIO: SUPABASE_SECRET_KEY e SUPABASE_PUBLISHABLE_KEY não podem ser iguais.');
  process.exit(1);
}

/**
 * Garante autenticação pelo header `apikey` para chaves novas (publishable/secret),
 * removendo a própria chave caso o SDK tente copiá-la em `Authorization: Bearer`.
 * Preserva `Authorization: Bearer <user-jwt>` quando há sessão de usuário.
 * Também permite substituição limpa pelo proxy de segredos em `qlowgmipqqtanbmddaaw.supabase.co`.
 */
function createApiKeyOnlyFetch(apiKey) {
  const expectedBearer = `Bearer ${apiKey}`;
  return async (input, init) => {
    const headers = new Headers(
      init?.headers ?? (input instanceof Request ? input.headers : undefined)
    );
    headers.set('apikey', apiKey);
    const auth = headers.get('Authorization');
    if (auth && auth.trim() === expectedBearer) {
      headers.delete('Authorization');
    }
    return fetch(input, { ...init, headers });
  };
}

function assertNoError(label, error) {
  if (error) {
    throw new Error(`FALHA [${label}]: ${error.message ?? JSON.stringify(error)}`);
  }
}

function assertCondition(label, condition, detail = '') {
  if (!condition) {
    throw new Error(`FALHA DE VERIFICAÇÃO [${label}]${detail ? `: ${detail}` : ''}`);
  }
}

const adminClient = createClient(supabaseUrl, secretKey, {
  auth: { persistSession: false, autoRefreshToken: false },
  global: { fetch: createApiKeyOnlyFetch(secretKey) },
});

// EXCLUSIVAMENTE 7 contas sintéticas — nunca altera nem redefine senhas de usuários reais.
const HOMOLOG_USERS = [
  {
    key: 'noLic',
    label: 'Cliente sem licença',
    email: `homolog.sem-licenca${SYNTHETIC_DOMAIN}`,
    role: 'customer',
    entitlements: [],
  },
  {
    key: 'basic',
    label: 'Cliente Plano Básico (Instala Split Pro PDF)',
    email: `homolog.basico${SYNTHETIC_DOMAIN}`,
    role: 'customer',
    entitlements: [{ key: 'instala_split_pro', status: 'active' }],
  },
  {
    key: 'full',
    label: 'Cliente Plano Completo (Instala + Diagnóstico 5.0 + App)',
    email: `homolog.completo${SYNTHETIC_DOMAIN}`,
    role: 'customer',
    entitlements: [{ key: 'app_central_split_pro', status: 'active' }],
  },
  {
    key: 'revoked',
    label: 'Cliente com licença revogada',
    email: `homolog.revogado${SYNTHETIC_DOMAIN}`,
    role: 'customer',
    entitlements: [{ key: 'app_central_split_pro', status: 'revoked' }],
  },
  {
    key: 'bump',
    label: 'Cliente com Order Bump independente',
    email: `homolog.orderbump${SYNTHETIC_DOMAIN}`,
    role: 'customer',
    entitlements: [{ key: 'ferramentas_tecnico_moderno', status: 'active' }],
  },
  {
    key: 'admin',
    label: 'Administrador autorizado (sintético)',
    email: `homolog.admin${SYNTHETIC_DOMAIN}`,
    role: 'admin',
    entitlements: [],
  },
  {
    key: 'specialist',
    label: 'Especialista revisor (sintético)',
    email: `homolog.especialista${SYNTHETIC_DOMAIN}`,
    role: 'specialist_reviewer',
    entitlements: [],
  },
];

for (const spec of HOMOLOG_USERS) {
  if (!spec.email.endsWith(SYNTHETIC_DOMAIN)) {
    throw new Error(`BLOQUEIO DE SEGURANÇA: e-mail fora do domínio sintético permitido: ${spec.email}`);
  }
}

const outPath =
  process.env.HOMOLOG_CREDENTIALS_OUT ??
  '/home/antigravity/.gemini/jetski/brain/v1/default/jetski_remote_agents_3p_devbox/222fe68b-8072-4836-b372-7a1453bf3739/scratch/homologation-users.json';

console.log('1) Listando usuários existentes no projeto exclusivo qlowgmipqqtanbmddaaw...');
const { data: listResp, error: listErr } = await adminClient.auth.admin.listUsers({ perPage: 200 });
assertNoError('auth.admin.listUsers', listErr);
const existingByEmail = new Map((listResp?.users ?? []).map((u) => [String(u.email).toLowerCase(), u]));

const createdCredentials = [];
const usersByKey = {};

console.log('2) Provisionando exclusivamente 7 contas sintéticas (@splitpro-homolog.local)...');
for (const spec of HOMOLOG_USERS) {
  const password = `CSP3-${crypto.randomBytes(9).toString('base64url')}!`;
  let user = existingByEmail.get(spec.email);

  if (!user) {
    const { data, error } = await adminClient.auth.admin.createUser({
      email: spec.email,
      password,
      email_confirm: true,
    });
    assertNoError(`createUser(${spec.email})`, error);
    assertCondition(`createUser(${spec.email}).user`, Boolean(data?.user?.id));
    user = data.user;
  } else {
    const { data, error } = await adminClient.auth.admin.updateUserById(user.id, {
      password,
      email_confirm: true,
    });
    assertNoError(`updateUserById(${spec.email})`, error);
    assertCondition(`updateUserById(${spec.email}).user`, Boolean(data?.user?.id));
    user = data.user;
  }

  const { error: profErr } = await adminClient.from('profiles').upsert({
    id: user.id,
    email: spec.email,
    role: spec.role,
    email_verified: true,
    updated_at: new Date().toISOString(),
  });
  assertNoError(`profiles.upsert(${spec.email})`, profErr);

  const { error: delEntErr } = await adminClient
    .from('entitlements')
    .delete()
    .eq('buyer_email', spec.email)
    .in('source', ['homologation_seed', 'homologation_rls_test']);
  assertNoError(`entitlements.delete(${spec.email})`, delEntErr);

  for (const ent of spec.entitlements) {
    const { error: insEntErr } = await adminClient.from('entitlements').insert({
      user_id: user.id,
      buyer_email: spec.email,
      product_code: ent.key,
      entitlement_key: ent.key,
      provider: 'kiwify',
      status: ent.status,
      source: 'homologation_seed',
      reason: 'Licença sintética de homologação (sem compra real).',
      revoked_at: ent.status === 'revoked' ? new Date().toISOString() : null,
    });
    assertNoError(`entitlements.insert(${spec.email}:${ent.key})`, insEntErr);
  }

  const entry = {
    key: spec.key,
    label: spec.label,
    email: spec.email,
    role: spec.role,
    password,
    userId: user.id,
  };
  createdCredentials.push(entry);
  usersByKey[spec.key] = entry;
}

fs.mkdirSync(path.dirname(outPath), { recursive: true });
fs.writeFileSync(
  outPath,
  JSON.stringify(
    createdCredentials.map(({ label, email, role, password, userId }) => ({
      label,
      email,
      role,
      password,
      userId,
    })),
    null,
    2
  ),
  { mode: 0o600 }
);
console.log(`  OK: 7 contas sintéticas gravadas fora do Git em ${outPath}`);

async function signInAs(userSpec) {
  const c = createClient(supabaseUrl, publishableKey, {
    auth: { persistSession: false, autoRefreshToken: false },
    global: { fetch: createApiKeyOnlyFetch(publishableKey) },
  });
  const { data, error } = await c.auth.signInWithPassword({
    email: userSpec.email,
    password: userSpec.password,
  });
  assertNoError(`signInWithPassword(${userSpec.email})`, error);
  assertCondition(`session(${userSpec.email})`, Boolean(data?.session?.access_token));
  return c;
}

console.log('3) Executando login real dos 7 perfis sintéticos (header apikey)...');
const clients = {};
for (const entry of createdCredentials) {
  clients[entry.key] = await signInAs(entry);
  console.log(`  OK login: ${entry.email} (${entry.role})`);
}

console.log('4) Verificando bloqueio de registros técnicos pendentes (technical_references)...');
const { data: adminRefs, error: adminRefsErr } = await adminClient
  .from('technical_references')
  .select('id, review_status');
assertNoError('admin.technical_references', adminRefsErr);
const nonApprovedCount = (adminRefs ?? []).filter((r) => r.review_status !== 'Aprovado').length;
assertCondition('admin.technical_references >= 8 pendentes', nonApprovedCount >= 8, `encontrados=${nonApprovedCount}`);

for (const k of ['noLic', 'basic', 'full', 'revoked', 'bump']) {
  const { data, error } = await clients[k].from('technical_references').select('id, review_status');
  assertNoError(`tech_refs(${k})`, error);
  assertCondition(`tech_refs(${k}) ocultas`, (data ?? []).length === 0, `retornou=${(data ?? []).length}`);
}
const { data: specRefs, error: specRefsErr } = await clients.specialist
  .from('technical_references')
  .select('id, review_status');
assertNoError('tech_refs(specialist)', specRefsErr);
assertCondition('tech_refs(specialist) visíveis', (specRefs ?? []).length >= nonApprovedCount);
console.log(`  OK: ${nonApprovedCount} registros pendentes ocultos aos 5 perfis cliente e visíveis ao especialista.`);

console.log('5) Verificando bloqueio efetivo de autoelevação de privilégios (profiles & entitlements)...');
const { data: beforeProf, error: beforeProfErr } = await adminClient
  .from('profiles')
  .select('role')
  .eq('id', usersByKey.noLic.userId)
  .single();
assertNoError('before.profile(noLic)', beforeProfErr);
assertCondition('before.profile(noLic) === customer', beforeProf?.role === 'customer');

const { data: escData, error: escErr } = await clients.noLic
  .from('profiles')
  .update({ role: 'admin' })
  .eq('id', usersByKey.noLic.userId)
  .select('id, role');
assertCondition(
  'profiles self-escalate blocked',
  Boolean(escErr) || (escData ?? []).length === 0,
  `retorno inesperado: ${JSON.stringify(escData)}`
);

// Reconsulta autoritativa no servidor (não confia apenas em ausência de erro/dados!)
const { data: afterProf, error: afterProfErr } = await adminClient
  .from('profiles')
  .select('role')
  .eq('id', usersByKey.noLic.userId)
  .single();
assertNoError('after.profile(noLic)', afterProfErr);
assertCondition(
  'after.profile(noLic) === customer',
  afterProf?.role === 'customer',
  `role atual=${afterProf?.role}`
);

const { error: selfEntErr } = await clients.noLic.from('entitlements').insert({
  user_id: usersByKey.noLic.userId,
  buyer_email: usersByKey.noLic.email,
  product_code: 'app_central_split_pro',
  entitlement_key: 'app_central_split_pro',
  provider: 'kiwify',
  status: 'active',
  source: 'homologation_rls_test',
});
assertCondition('entitlements self-grant blocked', Boolean(selfEntErr));

const { data: afterSelfEnt, error: afterSelfEntErr } = await adminClient
  .from('entitlements')
  .select('id, status')
  .eq('buyer_email', usersByKey.noLic.email)
  .eq('status', 'active');
assertNoError('after.entitlements(noLic)', afterSelfEntErr);
assertCondition('after.entitlements(noLic) === 0', (afterSelfEnt ?? []).length === 0);
console.log('  OK: autoelevação em profiles e auto-concessão em entitlements efetivamente bloqueadas e confirmadas via reconsulta.');

console.log('6) Verificando Segregação de Funções (SoD) no PostgreSQL (admin não pode aprovar)...');
const { data: sodData, error: sodErr } = await clients.admin
  .from('technical_references')
  .update({ review_status: 'Aprovado' })
  .eq('id', 'inst-lg-dual-inverter')
  .select('id, review_status');
assertCondition('SoD admin approve blocked', Boolean(sodErr) || (sodData ?? []).length === 0);

const { data: afterRef, error: afterRefErr } = await adminClient
  .from('technical_references')
  .select('review_status')
  .eq('id', 'inst-lg-dual-inverter')
  .single();
assertNoError('after.tech_ref(inst-lg-dual-inverter)', afterRefErr);
assertCondition(
  'inst-lg-dual-inverter remains non-approved',
  afterRef?.review_status !== 'Aprovado',
  `status atual=${afterRef?.review_status}`
);
console.log(`  OK: admin bloqueado ao tentar aprovar inst-lg-dual-inverter (status mantido: ${afterRef?.review_status}).`);

console.log('7) Verificando RPC user_has_entitlement e bloqueio de clientes sem Plano Completo...');
async function checkEntitlementRpc(clientKey, targetKey, expected) {
  const { data, error } = await clients[clientKey].rpc('user_has_entitlement', {
    target_key: targetKey,
  });
  assertNoError(`rpc(${clientKey}, ${targetKey})`, error);
  assertCondition(
    `rpc(${clientKey}, ${targetKey}) === ${expected}`,
    data === expected,
    `recebeu=${JSON.stringify(data)}`
  );
}

await checkEntitlementRpc('full', 'app_central_split_pro', true);
await checkEntitlementRpc('noLic', 'app_central_split_pro', false);
await checkEntitlementRpc('basic', 'app_central_split_pro', false);
await checkEntitlementRpc('revoked', 'app_central_split_pro', false);
await checkEntitlementRpc('bump', 'app_central_split_pro', false);
await checkEntitlementRpc('basic', 'instala_split_pro', true);
await checkEntitlementRpc('bump', 'ferramentas_tecnico_moderno', true);

for (const k of ['noLic', 'basic', 'revoked', 'bump']) {
  const { error } = await clients[k].from('customers').insert({
    user_id: usersByKey[k].userId,
    name: `Bloqueado ${k}`,
  });
  assertCondition(
    `customers.insert blocked by RLS for ${k}`,
    Boolean(error) && (error.code === '42501' || /row-level security/i.test(error.message ?? '')),
    `erro inesperado: ${JSON.stringify(error)}`
  );
}
console.log('  OK: RPCs de licença e bloqueio RLS (42501) em customers confirmados para todos os perfis.');

console.log('8) Verificando isolamento entre usuários + concessão e revogação ao vivo...');
let customerAId = null;
let customerBId = null;
let tempEntId = null;
try {
  // Full cria Customer A
  const { data: custA, error: custAErr } = await clients.full
    .from('customers')
    .insert({ user_id: usersByKey.full.userId, name: 'Cliente Isolamento A' })
    .select('id, name')
    .single();
  assertNoError('customers.insert(full -> A)', custAErr);
  customerAId = custA.id;

  // Admin concede licença temporária app_central_split_pro ao noLic
  const { data: tempEnt, error: grantErr } = await adminClient
    .from('entitlements')
    .insert({
      user_id: usersByKey.noLic.userId,
      buyer_email: usersByKey.noLic.email,
      product_code: 'app_central_split_pro',
      entitlement_key: 'app_central_split_pro',
      provider: 'kiwify',
      status: 'active',
      source: 'homologation_rls_test',
      reason: 'Teste automatizado de concessão e revogação ao vivo.',
    })
    .select('id')
    .single();
  assertNoError('grant temp entitlement(noLic)', grantErr);
  tempEntId = tempEnt.id;

  await checkEntitlementRpc('noLic', 'app_central_split_pro', true);

  // noLic agora cria seu próprio Customer B
  const { data: custB, error: custBErr } = await clients.noLic
    .from('customers')
    .insert({ user_id: usersByKey.noLic.userId, name: 'Cliente Isolamento B' })
    .select('id, name')
    .single();
  assertNoError('customers.insert(noLic after grant -> B)', custBErr);
  customerBId = custB.id;

  // Isolamento cruzado: noLic NÃO pode ler nem editar Customer A
  const { data: crossRead, error: crossReadErr } = await clients.noLic
    .from('customers')
    .select('id')
    .eq('id', customerAId);
  assertNoError('customers.crossRead(noLic -> A)', crossReadErr);
  assertCondition('cross-user SELECT blocked', (crossRead ?? []).length === 0);

  const { data: crossUpd, error: crossUpdErr } = await clients.noLic
    .from('customers')
    .update({ name: 'TAMPERED' })
    .eq('id', customerAId)
    .select('id');
  assertCondition('cross-user UPDATE blocked', Boolean(crossUpdErr) || (crossUpd ?? []).length === 0);

  const { data: verifyA, error: verifyAErr } = await adminClient
    .from('customers')
    .select('name')
    .eq('id', customerAId)
    .single();
  assertNoError('admin verify Customer A', verifyAErr);
  assertCondition('Customer A intact', verifyA?.name === 'Cliente Isolamento A');

  // Admin revoga a licença temporária
  const { error: revErr } = await adminClient
    .from('entitlements')
    .update({ status: 'revoked', revoked_at: new Date().toISOString() })
    .eq('id', tempEntId);
  assertNoError('revoke temp entitlement(noLic)', revErr);

  await checkEntitlementRpc('noLic', 'app_central_split_pro', false);

  const { error: insertAfterRevErr } = await clients.noLic.from('customers').insert({
    user_id: usersByKey.noLic.userId,
    name: 'Bloqueado após revogação',
  });
  assertCondition(
    'customers.insert blocked by RLS after revoke',
    Boolean(insertAfterRevErr) &&
      (insertAfterRevErr.code === '42501' || /row-level security/i.test(insertAfterRevErr.message ?? '')),
    `erro inesperado: ${JSON.stringify(insertAfterRevErr)}`
  );
  console.log('  OK: isolamento entre usuários, concessão e revogação ao vivo validados (RLS 42501 confirmado)!');
} finally {
  if (customerAId) {
    const { error } = await adminClient.from('customers').delete().eq('id', customerAId);
    assertNoError('cleanup Customer A', error);
  }
  if (customerBId) {
    const { error } = await adminClient.from('customers').delete().eq('id', customerBId);
    assertNoError('cleanup Customer B', error);
  }
  if (tempEntId) {
    const { error } = await adminClient.from('entitlements').delete().eq('id', tempEntId);
    assertNoError('cleanup temp entitlement', error);
  }
}

console.log('SUCESSO COMPLETO: 7 contas sintéticas + todos os testes reais de RLS, SoD, isolamento, concessão e revogação aprovados em qlowgmipqqtanbmddaaw.');
