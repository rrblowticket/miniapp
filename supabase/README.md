# Integração Supabase — Diagnóstico Split Pro 2.0

> **Status atual:** *Migrations, políticas RLS e adaptador client-side preparados. Nenhuma credencial está configurada neste ambiente; portanto, a integração real com o backend ainda **não** foi testada.*

## Passos para ativar em produção

1. Crie um projeto no Supabase.
2. Execute `supabase/migrations/20261228_init_split_pro_v2.sql` no **SQL Editor**.
3. Copie `.env.example` para `.env.local` (ou variáveis da Vercel) e preencha apenas as **chaves públicas**:
   - `VITE_SUPABASE_URL`
   - `VITE_SUPABASE_PUBLISHABLE_KEY` (`sb_publishable_...`)
4. **Nunca** exponha `SUPABASE_SECRET_KEY` (`sb_secret_...`) no frontend nem commite arquivos `.env`.
5. Cadastre os usuários iniciais em **Authentication → Users** e defina os perfis (`admin`, `specialist_reviewer`, `content_editor`) na tabela `public.profiles`.
6. Somente após revisão formal, migre fichas privadas/restritas para `public.knowledge_cards` e remova-as do repositório público (lembrando que o histórico Git anterior permanece público se o repositório não for privado).
