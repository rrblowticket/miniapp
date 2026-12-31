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
SUPABASE_ANON_KEY=... \
SUPABASE_SERVICE_ROLE_KEY=... \
HOMOLOG_ADMIN_EMAIL=... \
HOMOLOG_SPECIALIST_EMAIL=... \
node scripts/seed-homologation-users.mjs

# 3. Configurar variáveis apenas no Preview da branch feat/central-split-pro-3.0 na Vercel
VERCEL_TOKEN=... \
SUPABASE_ANON_KEY=... \
SUPABASE_SERVICE_ROLE_KEY=... \
CREATE_SHAREABLE_LINK=true \
node scripts/configure-vercel-preview.mjs
```

## Variáveis de Ambiente Necessárias (Preview Vercel)

- `VITE_SUPABASE_URL` = `https://qlowgmipqqtanbmddaaw.supabase.co`
- `VITE_SUPABASE_ANON_KEY` = *(chave pública `anon` do projeto)*
- `SUPABASE_URL` = `https://qlowgmipqqtanbmddaaw.supabase.co`
- `SUPABASE_SERVICE_ROLE_KEY` = *(chave privada `service_role` — somente servidor)*
