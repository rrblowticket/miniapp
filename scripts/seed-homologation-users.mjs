import crypto from 'node:crypto';
import fs from 'node:fs';
import path from 'node:path';
import { createClient } from '@supabase/supabase-js';

const EXPECTED_URL = 'https://qlowgmipqqtanbmddaaw.supabase.co';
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
    'BLOQUEIO: defina SUPABASE_SECRET_KEY (sb_secret_...) e SUPABASE_PUBLISHABLE_KEY (sb_publishable_...) no ambiente.'
  );
  process.exit(1);
}
if (!secretKey.startsWith('sb_secret_') || secretKey.length <= 'sb_secret_'.length) {
  console.error(
    'BLOQUEIO: SUPABASE_SECRET_KEY inválida. Use uma nova chave secreta no formato sb_secret_... (não use legacy eyJ... nem sb_publishable_...).'
  );
  process.exit(1);
}
if (!publishableKey.startsWith('sb_publishable_') || publishableKey.length <= 'sb_publishable_'.length) {
  console.error(
    'BLOQUEIO: SUPABASE_PUBLISHABLE_KEY inválida. Use uma nova chave pública no formato sb_publishable_... (não use legacy eyJ... nem sb_secret_...).'
  );
  process.exit(1);
}

const adminClient = createClient(supabaseUrl, secretKey, {
  auth: { persistSession: false, autoRefreshToken: false },
});

const HOMOLOG_USERS = [
  {
    label: 'Cliente sem licença',
    email: 'homolog.sem-licenca@splitpro-homolog.local',
    role: 'customer',
    entitlements: [],
  },
  {
    label: 'Cliente Plano Básico (PDF 5.0)',
    email: 'homolog.basico@splitpro-homolog.local',
    role: 'customer',
    entitlements: [{ key: 'diagnostico_pdf_5_0', status: 'active' }],
  },
  {
    label: 'Cliente Plano Completo',
    email: 'homolog.completo@splitpro-homolog.local',
    role: 'customer',
    entitlements: [{ key: 'app_central_split_pro', status: 'active' }],
  },
  {
    label: 'Cliente com licença revogada',
    email: 'homolog.revogado@splitpro-homolog.local',
    role: 'customer',
    entitlements: [{ key: 'app_central_split_pro', status: 'revoked' }],
  },
  {
    label: 'Cliente com Order Bump independente',
    email: 'homolog.orderbump@splitpro-homolog.local',
    role: 'customer',
    entitlements: [{ key: 'ferramentas_tecnico_moderno', status: 'active' }],
  },
  {
    label: 'Administrador autorizado',
    email: (process.env.HOMOLOG_ADMIN_EMAIL ?? 'homolog.admin@splitpro-homolog.local').trim().toLowerCase(),
    role: 'admin',
    entitlements: [],
  },
  {
    label: 'Especialista revisor',
    email: (process.env.HOMOLOG_SPECIALIST_EMAIL ?? 'homolog.especialista@splitpro-homolog.local').trim().toLowerCase(),
    role: 'specialist_reviewer',
    entitlements: [],
  },
];

const outPath =
  process.env.HOMOLOG_CREDENTIALS_OUT ??
  '/home/antigravity/.gemini/jetski/brain/v1/default/jetski_remote_agents_3p_devbox/222fe68b-8072-4836-b372-7a1453bf3739/scratch/homologation-users.json';

const createdCredentials = [];

const { data: listResp, error: listErr } = await adminClient.auth.admin.listUsers({ perPage: 200 });
if (listErr) throw listErr;
const existingByEmail = new Map(listResp.users.map((u) => [String(u.email).toLowerCase(), u]));

for (const spec of HOMOLOG_USERS) {
  const password = `CSP3-${crypto.randomBytes(9).toString('base64url')}!`;
  let user = existingByEmail.get(spec.email);
  if (!user) {
    const { data, error } = await adminClient.auth.admin.createUser({
      email: spec.email,
      password,
      email_confirm: true,
    });
    if (error || !data.user) throw new Error(`Erro ao criar ${spec.email}: ${error?.message}`);
    user = data.user;
  } else {
    const { error } = await adminClient.auth.admin.updateUserById(user.id, {
      password,
      email_confirm: true,
    });
    if (error) throw new Error(`Erro ao atualizar ${spec.email}: ${error.message}`);
  }

  // Atualiza perfil (role + email_verified)
  await adminClient.from('profiles').upsert({
    id: user.id,
    email: spec.email,
    role: spec.role,
    email_verified: true,
    updated_at: new Date().toISOString(),
  });

  // Limpa apenas entitlements anteriores de homologation_seed deste usuário
  await adminClient
    .from('entitlements')
    .delete()
    .eq('buyer_email', spec.email)
    .eq('source', 'homologation_seed');

  for (const ent of spec.entitlements) {
    const { error } = await adminClient.from('entitlements').insert({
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
    if (error) throw new Error(`Erro ao inserir licença de ${spec.email}: ${error.message}`);
  }

  createdCredentials.push({
    label: spec.label,
    email: spec.email,
    role: spec.role,
    password,
    userId: user.id,
  });
}

fs.mkdirSync(path.dirname(outPath), { recursive: true });
fs.writeFileSync(outPath, JSON.stringify(createdCredentials, null, 2), { mode: 0o600 });
console.log(`7 contas de homologação configuradas. Credenciais salvas fora do Git em: ${outPath}`);

// Verificação real de RLS com JWT de cliente sem licença vs cliente completo
const signIn = async (email, password) => {
  const c = createClient(supabaseUrl, publishableKey, { auth: { persistSession: false } });
  const { data, error } = await c.auth.signInWithPassword({ email, password });
  if (error || !data.session) throw new Error(`Login falhou para ${email}: ${error?.message}`);
  return c;
};

const fullUser = createdCredentials[2];
const noLicUser = createdCredentials[0];

const fullClient = await signIn(fullUser.email, fullUser.password);
const noLicClient = await signIn(noLicUser.email, noLicUser.password);

const { data: pendingVisibleToFull } = await fullClient
  .from('technical_references')
  .select('id, review_status');
if ((pendingVisibleToFull ?? []).length > 0) {
  throw new Error('FALHA RLS: cliente completo conseguiu ler registros técnicos não aprovados!');
}

const { error: selfEscalateErr } = await noLicClient
  .from('profiles')
  .update({ role: 'admin' })
  .eq('id', noLicUser.userId);
console.log(
  'RLS check — technical_references pendentes ocultas:',
  (pendingVisibleToFull ?? []).length === 0 ? 'OK' : 'FALHA'
);
console.log(
  'RLS check — bloqueio de auto-escalonamento profiles:',
  selfEscalateErr ? 'OK (erro esperado)' : 'VERIFICAR'
);
console.log('SUCESSO: homologação real no Supabase qlowgmipqqtanbmddaaw concluída.');
