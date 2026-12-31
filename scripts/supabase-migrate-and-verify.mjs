import fs from 'node:fs';
import path from 'node:path';

const EXPECTED_REF = 'qlowgmipqqtanbmddaaw';
const token = (process.env.SUPABASE_ACCESS_TOKEN ?? '').trim();
const projectRef = (process.env.SUPABASE_PROJECT_REF ?? EXPECTED_REF).trim();

if (!token) {
  console.error('BLOQUEIO: defina SUPABASE_ACCESS_TOKEN (Personal Access Token do Supabase) no ambiente.');
  process.exit(1);
}
if (projectRef !== EXPECTED_REF) {
  console.error(
    `BLOQUEIO DE SEGURANÇA: projeto alvo "${projectRef}" diverge do projeto exclusivo autorizado "${EXPECTED_REF}".`
  );
  process.exit(1);
}

const MIGRATIONS = [
  'supabase/migrations/20261228_init_split_pro_v2.sql',
  'supabase/migrations/20261230_central_split_pro_v3.sql',
  'supabase/migrations/20261231_homologation_v3_1.sql',
];

async function runSql(query) {
  const res = await fetch(`https://api.supabase.com/v1/projects/${EXPECTED_REF}/database/query`, {
    method: 'POST',
    headers: {
      Authorization: `Bearer ${token}`,
      'Content-Type': 'application/json',
    },
    body: JSON.stringify({ query }),
  });
  const text = await res.text();
  if (!res.ok) {
    throw new Error(`HTTP ${res.status}: ${text}`);
  }
  return text ? JSON.parse(text) : [];
}

const [{ has_v2: hasV2, has_v3: hasV3 }] = await runSql(`
  select
    to_regclass('public.profiles') is not null as has_v2,
    to_regclass('public.products') is not null as has_v3;
`);
console.log(`Estado atual em ${EXPECTED_REF}: has_v2=${hasV2}, has_v3=${hasV3}`);

for (const file of MIGRATIONS) {
  if (file.includes('init_split_pro_v2') && hasV2) {
    console.log(`Pulando ${file} (schema v2 já existente).`);
    continue;
  }
  if (file.includes('central_split_pro_v3') && hasV3) {
    console.log(`Pulando ${file} (schema v3 já existente).`);
    continue;
  }
  console.log(`Aplicando migration: ${file}...`);
  const sql = fs.readFileSync(path.join(process.cwd(), file), 'utf8');
  await runSql(sql);
  console.log(`  OK: ${file}`);
}

console.log('Verificando tabelas e políticas RLS em public...');
const rlsCheck = await runSql(`
  select tablename, rowsecurity
  from pg_tables
  where schemaname = 'public'
  order by tablename;
`);
const policyCheck = await runSql(`
  select tablename, count(*)::int as policies
  from pg_policies
  where schemaname = 'public'
  group by tablename
  order by tablename;
`);
const productCheck = await runSql(`
  select slug, plan_type, grants_app_access, entitlement_key, active
  from public.products
  order by slug;
`);

console.log('Tabelas/RLS:', JSON.stringify(rlsCheck, null, 2));
console.log('Políticas RLS:', JSON.stringify(policyCheck, null, 2));
console.log('Produtos:', JSON.stringify(productCheck, null, 2));
console.log('SUCESSO: migrações v2, v3 e v3.1 aplicadas exclusivamente em qlowgmipqqtanbmddaaw.');
