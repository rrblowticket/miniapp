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

## Execução Automatizada

> **Status das migrations:** `v2`, `v3` e `v3.1` já foram **aplicadas e verificadas ao vivo** em `qlowgmipqqtanbmddaaw` via `POST /v1/projects/qlowgmipqqtanbmddaaw/database/migrations` (23 tabelas com `rowsecurity: true`, 33 políticas RLS). O script abaixo permanece idempotente para futuras auditorias.

```bash
# 1. Aplicar/auditar migrations + RLS exclusivamente em qlowgmipqqtanbmddaaw (endpoint /database/migrations)
SUPABASE_ACCESS_TOKEN=... node scripts/supabase-migrate-and-verify.mjs

# 2. Provisionar SOMENTE as 7 contas sintéticas (@splitpro-homolog.local) e validar RLS ao vivo
SUPABASE_URL=https://qlowgmipqqtanbmddaaw.supabase.co \
SUPABASE_PUBLISHABLE_KEY=<chave-publishable-ou-placeholder-proxy> \
SUPABASE_SECRET_KEY=<chave-secret-ou-placeholder-proxy> \
node scripts/seed-homologation-users.mjs

# 3. Gerar/inspecionar Shareable Link de 24h na Vercel (NÃO envia chaves Supabase para api.vercel.com)
VERCEL_TOKEN=... \
CREATE_SHAREABLE_LINK=true \
node scripts/configure-vercel-preview.mjs
```

## Configuração Manual Segura no Painel da Vercel (Preview apenas)

Por segurança, **não** enviamos chaves Supabase (`sb_publishable_...` / `sb_secret_...`) para `api.vercel.com` através do proxy de segredos. Configure manualmente no painel da Vercel em **Project `miniapp` → Settings → Environment Variables**, marcando **somente Target: `Preview`** e **Git Branch: `feat/central-split-pro-3.0`**:

- `VITE_SUPABASE_URL` = `https://qlowgmipqqtanbmddaaw.supabase.co`
- `VITE_SUPABASE_PUBLISHABLE_KEY` = *(chave pública `sb_publishable_...` — substitui a legacy `anon`)*
- `SUPABASE_URL` = `https://qlowgmipqqtanbmddaaw.supabase.co`
- `SUPABASE_SECRET_KEY` = *(chave privada `sb_secret_...` — substitui a legacy `service_role`, **somente servidor**, sem prefixo `VITE_`)*

> **Onde encontrar as chaves:** no projeto `central-split-pro` → **Project Settings → API Keys → Publishable and secret API keys**.  
> **Formato de autenticação:** as novas chaves `sb_publishable_...` e `sb_secret_...` **não** são JWTs. O frontend e o backend (`server/supabaseAdmin.ts` via `createApiKeyOnlyFetch`) enviam as chaves exclusivamente no header `apikey`, reservando `Authorization: Bearer <user-jwt>` para sessões autenticadas de usuários. No PostgreSQL, `sb_secret_...` continua resolvendo para a role `service_role` (`BYPASSRLS`), mantendo as migrations SQL 100% compatíveis.
