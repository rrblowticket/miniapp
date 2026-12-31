# CONFIGURAÇÃO DO SUPABASE — CENTRAL SPLIT PRO 3.0

## Projeto Oficial Exclusivo

- **Nome:** `central-split-pro`
- **Project REF:** `qlowgmipqqtanbmddaaw`
- **Project URL:** `https://qlowgmipqqtanbmddaaw.supabase.co`
- **Organização:** `rrbfy` (Região: São Paulo, Brasil — plano gratuito)
- **Painel:** https://supabase.com/dashboard/project/qlowgmipqqtanbmddaaw

> **Restrição absoluta:** não tocar em `rrblowticket's Project` nem em `rrbfy-staging`.

## Ordem Obrigatória das Migrations

1. `supabase/migrations/20261228_init_split_pro_v2.sql`
2. `supabase/migrations/20261230_central_split_pro_v3.sql`
3. `supabase/migrations/20261231_homologation_v3_1.sql` *(corrige constraint `entitlements.status` para `'revoked'`, endurece `profiles_update_admin_only`, atualiza matriz comercial, impõe SoD na aprovação técnica e realiza o seed seguro dos 6 fabricantes + `'norma'`, 24 referências e 8 registros de instalação sem dados técnicos inventados)*

## Execução Automatizada (quando as credenciais forem fornecidas com segurança)

```bash
# 1. Aplicar e auditar migrations + RLS exclusivamente em qlowgmipqqtanbmddaaw
SUPABASE_ACCESS_TOKEN=... node scripts/supabase-migrate-and-verify.mjs

# 2. Provisionar os 7 usuários sintéticos de homologação e testar RLS com JWTs reais
SUPABASE_URL=https://qlowgmipqqtanbmddaaw.supabase.co \
SUPABASE_PUBLISHABLE_KEY=sb_publishable_... \
SUPABASE_SECRET_KEY=sb_secret_... \
HOMOLOG_ADMIN_EMAIL=... \
HOMOLOG_SPECIALIST_EMAIL=... \
node scripts/seed-homologation-users.mjs

# 3. Configurar variáveis apenas no Preview da branch feat/central-split-pro-3.0 na Vercel
VERCEL_TOKEN=... \
SUPABASE_PUBLISHABLE_KEY=sb_publishable_... \
SUPABASE_SECRET_KEY=sb_secret_... \
CREATE_SHAREABLE_LINK=true \
node scripts/configure-vercel-preview.mjs
```

## Onde Obter as Novas Chaves (padrão 2027)

No painel do projeto `central-split-pro` → **Project Settings → API Keys → Publishable and secret API keys**:

- `VITE_SUPABASE_URL` = `https://qlowgmipqqtanbmddaaw.supabase.co`
- `VITE_SUPABASE_PUBLISHABLE_KEY` = *(chave pública `sb_publishable_...` — substitui a legacy `anon`)*
- `SUPABASE_URL` = `https://qlowgmipqqtanbmddaaw.supabase.co`
- `SUPABASE_SECRET_KEY` = *(chave privada `sb_secret_...` — substitui a legacy `service_role`, **somente servidor**)*

> **Formato de autenticação:** as novas chaves `sb_publishable_...` e `sb_secret_...` **não** são JWTs. O SDK `@supabase/supabase-js` `2.121.0` envia as chaves no header `apikey`, reservando `Authorization: Bearer <user-jwt>` exclusivamente para sessões de usuários autenticados. O backend (`server/supabaseAdmin.ts`) rejeita explicitamente qualquer `sb_publishable_...` ou `sb_secret_...` recebido em `Authorization: Bearer`. No PostgreSQL, a chave `sb_secret_...` continua resolvendo para a role `service_role` (`BYPASSRLS`), mantendo as migrations SQL 100% compatíveis.
