# CONFIGURAÇÃO DO SUPABASE — CENTRAL SPLIT PRO 3.0

## 1. Status Atual

O código-fonte está **totalmente preparado** para Supabase Auth + PostgreSQL + RLS, mas **nenhum projeto remoto foi criado ou modificado** automaticamente, pois não há credenciais fornecidas neste ambiente.

## 2. Passo a Passo para Ativação

1. Crie (ou selecione) um projeto Supabase exclusivo para a Central Split Pro.
2. Execute as migrations em ordem no **SQL Editor** (ou via Supabase CLI):
   - `supabase/migrations/20261228_init_split_pro_v2.sql`
   - `supabase/migrations/20261230_central_split_pro_v3.sql`
3. Em **Authentication → Providers → Email**:
   - Ative login por e-mail / Magic Link + código OTP.
   - Mantenha **Confirm email** habilitado (o sistema exige `email_confirmed_at` não nulo para liberar compras).
4. Em **Authentication → URL Configuration**:
   - Defina `Site URL` como a URL oficial do aplicativo (e adicione URLs de preview em `Redirect URLs`).
5. Cadastre seu próprio usuário como administrador (após o primeiro login verificado):
   ```sql
   update public.profiles
   set role = 'admin'
   where lower(email) = 'seu-email-admin@exemplo.com';
   ```
6. Para habilitar um especialista revisor técnico real:
   ```sql
   update public.profiles
   set role = 'specialist_reviewer',
       professional_registry = 'CREA/CFT-REAL-AQUI'
   where lower(email) = 'especialista@exemplo.com';
   ```
7. Configure as variáveis de ambiente na Vercel (Projeto `miniapp`):
   - `VITE_SUPABASE_URL` (pública)
   - `VITE_SUPABASE_ANON_KEY` (pública — chave anon)
   - `SUPABASE_URL` (servidor)
   - `SUPABASE_SERVICE_ROLE_KEY` (somente servidor — **NUNCA** com prefixo `VITE_`)

## 3. Tabelas Criadas pela Migration v3

`profiles`, `products`, `offers`, `purchases`, `entitlements`, `webhook_events`, `customers`, `customer_equipment`, `material_lists`, `material_list_items`, `quotations`, `quotation_items`, `service_jobs`, `maintenance_reminders`, `technical_references`, `technical_review_records`, `audit_logs`.

## 4. Segurança (RLS)

- Todas as tabelas de clientes/atendimentos/orçamentos exigem `auth.uid() = user_id AND public.user_has_active_app_access()`.
- Clientes não podem ler registros em `technical_references` que não estejam com `review_status = 'Aprovado por especialista'`.
- Um trigger SQL (`trg_technical_references_guard`) impede que perfis não autorizados aprovem especificações técnicas mesmo que tentem via API direta.
