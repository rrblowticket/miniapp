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
  { name: '20261228_init_split_pro_v2', file: 'supabase/migrations/20261228_init_split_pro_v2.sql' },
  { name: '20261230_central_split_pro_v3', file: 'supabase/migrations/20261230_central_split_pro_v3.sql' },
  { name: '20261231_homologation_v3_1', file: 'supabase/migrations/20261231_homologation_v3_1.sql' },
];

async function runReadOnlyQuery(query) {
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
    throw new Error(`HTTP ${res.status} (query): ${text}`);
  }
  return text ? JSON.parse(text) : [];
}

async function listAppliedMigrations() {
  const res = await fetch(`https://api.supabase.com/v1/projects/${EXPECTED_REF}/database/migrations`, {
    headers: {
      Authorization: `Bearer ${token}`,
    },
  });
  const text = await res.text();
  if (!res.ok) {
    throw new Error(`HTTP ${res.status} (GET migrations): ${text}`);
  }
  return text ? JSON.parse(text) : [];
}

async function applyMigration(name, query) {
  const res = await fetch(`https://api.supabase.com/v1/projects/${EXPECTED_REF}/database/migrations`, {
    method: 'POST',
    headers: {
      Authorization: `Bearer ${token}`,
      'Content-Type': 'application/json',
    },
    body: JSON.stringify({ name, query }),
  });
  const text = await res.text();
  if (!res.ok) {
    throw new Error(`HTTP ${res.status} (POST migration ${name}): ${text}`);
  }
  return text ? JSON.parse(text) : {};
}

const existingMigrations = await listAppliedMigrations();
const appliedNames = new Set(existingMigrations.map((m) => m.name));
const [{ has_v2: hasV2, has_v3: hasV3 }] = await runReadOnlyQuery(`
  select
    to_regclass('public.profiles') is not null as has_v2,
    to_regclass('public.products') is not null as has_v3;
`);
console.log(
  `Estado atual em ${EXPECTED_REF}: has_v2=${hasV2}, has_v3=${hasV3}, migrations_registradas=${existingMigrations.length}`
);

for (const m of MIGRATIONS) {
  if (appliedNames.has(m.name)) {
    console.log(`Pulando ${m.name} (já registrada em database/migrations).`);
    continue;
  }
  if (m.name === '20261228_init_split_pro_v2' && hasV2) {
    console.log(`Pulando ${m.name} (schema v2 já existente).`);
    continue;
  }
  if (m.name === '20261230_central_split_pro_v3' && hasV3) {
    console.log(`Pulando ${m.name} (schema v3 já existente).`);
    continue;
  }
  console.log(`Aplicando migration via POST /database/migrations: ${m.name}...`);
  const sql = fs.readFileSync(path.join(process.cwd(), m.file), 'utf8');
  await applyMigration(m.name, sql);
  console.log(`  OK: ${m.name}`);
}

const afterMigrations = await listAppliedMigrations();
console.log('Migrations aplicadas:', JSON.stringify(afterMigrations.map((m) => ({ version: m.version, name: m.name })), null, 2));

console.log('Verificando tabelas, RLS, políticas, produtos e seeds em public...');
const rlsCheck = await runReadOnlyQuery(`
  select tablename, rowsecurity
  from pg_tables
  where schemaname = 'public'
  order by tablename;
`);
const policyCheck = await runReadOnlyQuery(`
  select tablename, count(*)::int as policies
  from pg_policies
  where schemaname = 'public'
  group by tablename
  order by tablename;
`);
const productCheck = await runReadOnlyQuery(`
  select slug, name, plan_type, grants_app_access, entitlement_key, kiwify_product_id, active
  from public.products
  order by slug;
`);
const seedCheck = await runReadOnlyQuery(`
  select
    (select count(*)::int from public.manufacturers) as manufacturers,
    (select count(*)::int from public.official_references) as official_references,
    (select count(*)::int from public.technical_references) as technical_references,
    (select count(*)::int from public.technical_references where review_status = 'Aprovado') as technical_references_approved,
    (select count(*)::int from public.technical_references where approved_specs_json is not null) as technical_references_with_specs;
`);

console.log('Tabelas/RLS:', JSON.stringify(rlsCheck, null, 2));
console.log('Políticas RLS:', JSON.stringify(policyCheck, null, 2));
console.log('Produtos:', JSON.stringify(productCheck, null, 2));
console.log('Seeds:', JSON.stringify(seedCheck, null, 2));

const tablesWithoutRls = rlsCheck.filter((t) => !t.rowsecurity);
if (tablesWithoutRls.length > 0) {
  throw new Error(`FALHA RLS: tabelas sem RLS habilitado: ${tablesWithoutRls.map((t) => t.tablename).join(', ')}`);
}
const seed = seedCheck[0];
if (seed.technical_references_approved !== 0 || seed.technical_references_with_specs !== 0) {
  throw new Error(`FALHA SEGURANÇA: technical_references contém registros aprovados ou com specs sem revisão humana!`);
}

console.log('SUCESSO: migrações v2, v3 e v3.1 aplicadas e auditadas exclusivamente em qlowgmipqqtanbmddaaw.');
