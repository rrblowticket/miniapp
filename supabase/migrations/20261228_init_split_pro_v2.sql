-- ============================================================================
-- Diagnóstico Split Pro 2.0 / LTF E-book App Engine
-- Migration inicial: Perfis, RBAC, Base de Conhecimento, Revisão, Auditoria,
-- Entitlements (Hotmart futuro) e Row Level Security (RLS).
--
-- IMPORTANTE: Esta migration prepara o backend Supabase. Nenhuma credencial
-- real foi inserida e o modo comercial permanece DESATIVADO por padrão.
-- ============================================================================

create extension if not exists "pgcrypto";

-- Perfis de acesso
create type public.user_role as enum (
  'admin',
  'specialist_reviewer',
  'content_editor',
  'customer',
  'visitor'
);

-- 8 status oficiais de revisão técnica
create type public.review_status as enum (
  'RASCUNHO',
  'DOCUMENTADO',
  'PENDENTE DE REVISÃO TÉCNICA',
  'EM REVISÃO',
  'CORREÇÃO SOLICITADA',
  'REVISADO',
  'APROVADO PARA PUBLICAÇÃO',
  'ARQUIVADO'
);

create type public.risk_level as enum ('Baixo', 'Médio', 'Alto');

-- Perfis vinculados ao auth.users do Supabase
create table if not exists public.profiles (
  id uuid primary key references auth.users (id) on delete cascade,
  email text,
  full_name text,
  role public.user_role not null default 'customer',
  professional_registry text, -- CREA / CFT quando aplicável ao especialista revisor
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

-- Flags globais de governança e comercialização (enforced no servidor!)
create table if not exists public.app_settings (
  id text primary key default 'default',
  commercial_enabled boolean not null default false,
  checkout_enabled boolean not null default false,
  technical_approval_required boolean not null default true,
  updated_by uuid references public.profiles (id),
  updated_at timestamptz not null default now()
);

insert into public.app_settings (id, commercial_enabled, checkout_enabled, technical_approval_required)
values ('default', false, false, true)
on conflict (id) do nothing;

-- Fabricantes
create table if not exists public.manufacturers (
  id text primary key,
  name text not null,
  main_lines text[] not null default '{}',
  technologies text[] not null default '{}',
  portal_url text,
  scope_note text,
  created_at timestamptz not null default now()
);

-- Referências oficiais
create table if not exists public.official_references (
  id text primary key,
  manufacturer_id text references public.manufacturers (id),
  organization text not null,
  title text not null,
  url text not null,
  doc_version text not null,
  consulted_at date not null,
  source_type text not null,
  notes text,
  created_at timestamptz not null default now()
);

-- Fichas de conhecimento (públicas seguras vs. privadas/restritas)
create table if not exists public.knowledge_cards (
  id text primary key,
  title text not null,
  category_id text not null,
  manufacturer_id text not null default 'multimarcas',
  applicable_models text not null,
  technology text not null,
  symptom text not null,
  description text not null,
  illustration_id text not null,
  documented_causes jsonb not null default '[]'::jsonb,
  limitations text not null,
  field_observations jsonb not null default '[]'::jsonb,
  checklist jsonb not null default '[]'::jsonb,
  reference_ids text[] not null default '{}',
  reference_section text not null,
  doc_version text not null,
  consulted_at date not null,
  risk_level public.risk_level not null default 'Médio',
  is_operationally_blocked boolean not null default true,
  review_status public.review_status not null default 'RASCUNHO',
  reviewer_id uuid references public.profiles (id),
  approved_at timestamptz,
  technical_caveats text,
  content_version integer not null default 1,
  updated_at timestamptz not null default now()
);

-- Códigos de falha
create table if not exists public.error_codes (
  id text primary key,
  manufacturer_id text not null references public.manufacturers (id),
  code text not null,
  applicable_line_model text not null,
  technology text not null,
  short_description text not null,
  documented_cause text not null,
  safe_action text not null,
  limitation text not null,
  reference_ids text[] not null default '{}',
  reference_section text not null,
  doc_version text not null,
  consulted_at date not null,
  risk_level public.risk_level not null default 'Médio',
  review_status public.review_status not null default 'PENDENTE DE REVISÃO TÉCNICA',
  reviewer_id uuid references public.profiles (id),
  approved_at timestamptz,
  updated_at timestamptz not null default now()
);

-- Histórico de revisão
create table if not exists public.review_history (
  id uuid primary key default gen_random_uuid(),
  record_type text not null check (record_type in ('card', 'error_code')),
  record_id text not null,
  previous_status public.review_status,
  new_status public.review_status not null,
  reviewer_id uuid not null references public.profiles (id),
  notes text,
  created_at timestamptz not null default now()
);

-- Trilha de auditoria administrativa (append-only)
create table if not exists public.audit_logs (
  id uuid primary key default gen_random_uuid(),
  actor_id uuid references public.profiles (id),
  action text not null,
  entity_type text not null,
  entity_id text,
  payload jsonb not null default '{}'::jsonb,
  created_at timestamptz not null default now()
);

-- Controle de acesso / compras futuras (Hotmart webhook via Edge Function)
create table if not exists public.entitlements (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references public.profiles (id) on delete cascade,
  product_code text not null,
  provider text not null default 'hotmart',
  provider_transaction_id text unique,
  status text not null check (status in ('active', 'refunded', 'chargeback', 'expired')),
  granted_at timestamptz not null default now(),
  revoked_at timestamptz
);

-- Função auxiliar de perfil
create or replace function public.current_user_role()
returns public.user_role
language sql
stable
security definer
set search_path = public
as $$
  select coalesce(
    (select role from public.profiles where id = auth.uid()),
    'visitor'::public.user_role
  );
$$;

-- Trigger: alteração material em ficha aprovada exige nova revisão!
create or replace function public.enforce_re_review_on_material_change()
returns trigger
language plpgsql
as $$
begin
  if old.review_status = 'APROVADO PARA PUBLICAÇÃO'
     and (new.title is distinct from old.title
          or new.description is distinct from old.description
          or new.documented_causes is distinct from old.documented_causes
          or new.checklist is distinct from old.checklist
          or new.limitations is distinct from old.limitations) then
    new.review_status := 'PENDENTE DE REVISÃO TÉCNICA';
    new.approved_at := null;
    new.reviewer_id := null;
    new.content_version := old.content_version + 1;
  end if;

  if new.review_status = 'APROVADO PARA PUBLICAÇÃO' then
    if public.current_user_role() not in ('specialist_reviewer', 'admin') then
      raise exception 'Apenas especialista revisor autenticado pode aprovar para publicação.';
    end if;
    new.approved_at := coalesce(new.approved_at, now());
    new.reviewer_id := auth.uid();
  end if;

  new.updated_at := now();
  return new;
end;
$$;

drop trigger if exists trg_knowledge_cards_re_review on public.knowledge_cards;
create trigger trg_knowledge_cards_re_review
before update on public.knowledge_cards
for each row execute function public.enforce_re_review_on_material_change();

-- ============================================================================
-- ROW LEVEL SECURITY (RLS)
-- ============================================================================
alter table public.profiles enable row level security;
alter table public.app_settings enable row level security;
alter table public.manufacturers enable row level security;
alter table public.official_references enable row level security;
alter table public.knowledge_cards enable row level security;
alter table public.error_codes enable row level security;
alter table public.review_history enable row level security;
alter table public.audit_logs enable row level security;
alter table public.entitlements enable row level security;

-- Profiles: usuário lê o próprio; admin lê todos
create policy "profiles_select_own_or_admin" on public.profiles
  for select using (id = auth.uid() or public.current_user_role() = 'admin');
create policy "profiles_update_admin_only" on public.profiles
  for update using (public.current_user_role() = 'admin');

-- App settings: leitura pública (flags), escrita somente admin
create policy "app_settings_read_all" on public.app_settings for select using (true);
create policy "app_settings_write_admin" on public.app_settings
  for all using (public.current_user_role() = 'admin');

-- Fabricantes e referências: leitura pública, escrita editor/admin
create policy "manufacturers_read_all" on public.manufacturers for select using (true);
create policy "manufacturers_write_staff" on public.manufacturers
  for all using (public.current_user_role() in ('admin', 'content_editor'));

create policy "references_read_all" on public.official_references for select using (true);
create policy "references_write_staff" on public.official_references
  for all using (public.current_user_role() in ('admin', 'content_editor'));

-- Fichas: visitante/cliente vê SOMENTE seguras não bloqueadas ou aprovadas;
-- equipe (editor, revisor, admin) vê todas.
create policy "cards_read_public_safe" on public.knowledge_cards
  for select using (
    public.current_user_role() in ('admin', 'specialist_reviewer', 'content_editor')
    or (is_operationally_blocked = false and review_status in ('DOCUMENTADO', 'APROVADO PARA PUBLICAÇÃO'))
  );

create policy "cards_insert_editor_admin" on public.knowledge_cards
  for insert with check (public.current_user_role() in ('admin', 'content_editor'));

create policy "cards_update_staff" on public.knowledge_cards
  for update using (public.current_user_role() in ('admin', 'specialist_reviewer', 'content_editor'));

-- Códigos de erro: leitura segura para todos, escrita equipe
create policy "error_codes_read_public" on public.error_codes
  for select using (
    public.current_user_role() in ('admin', 'specialist_reviewer', 'content_editor')
    or review_status in ('DOCUMENTADO', 'APROVADO PARA PUBLICAÇÃO')
  );
create policy "error_codes_write_staff" on public.error_codes
  for all using (public.current_user_role() in ('admin', 'specialist_reviewer', 'content_editor'));

-- Histórico de revisão: somente equipe lê/insere
create policy "review_history_staff_only" on public.review_history
  for all using (public.current_user_role() in ('admin', 'specialist_reviewer', 'content_editor'));

-- Logs de auditoria: somente admin lê; staff insere
create policy "audit_logs_read_admin" on public.audit_logs
  for select using (public.current_user_role() = 'admin');
create policy "audit_logs_insert_staff" on public.audit_logs
  for insert with check (public.current_user_role() in ('admin', 'specialist_reviewer', 'content_editor'));

-- Entitlements: usuário vê os próprios; admin/service role gerencia (webhook Hotmart)
create policy "entitlements_read_own_or_admin" on public.entitlements
  for select using (user_id = auth.uid() or public.current_user_role() = 'admin');
