-- ============================================================================
-- CENTRAL SPLIT PRO 3.0 — Migration incremental v3
-- Banco PostgreSQL / Supabase Auth / Row Level Security (RLS) / Kiwify
--
-- ATENÇÃO:
-- - Preserva a migration v2 (20261228_init_split_pro_v2.sql).
-- - Nenhum identificador comercial fictício da Kiwify é cadastrado aqui.
--   Os campos kiwify_product_id e kiwify_offer_id permanecem NULL até configuração real.
-- - Todas as tabelas de usuário exigem auth.uid() = user_id e acesso ativo.
-- ============================================================================

create extension if not exists "pgcrypto";

-- Extensão segura de profiles
alter table if exists public.profiles
  add column if not exists email_verified boolean not null default false;

-- Catálogo de produtos (Plano Básico PDF, Plano Completo App, Order Bumps futuros)
create table if not exists public.products (
  id uuid primary key default gen_random_uuid(),
  slug text not null unique,
  name text not null,
  plan_type text not null check (plan_type in ('basic_pdf', 'complete_app', 'order_bump')),
  grants_app_access boolean not null default false,
  entitlement_key text not null,
  kiwify_product_id text unique, -- Configurar com o ID real da Kiwify posteriormente
  active boolean not null default true,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table if not exists public.offers (
  id uuid primary key default gen_random_uuid(),
  product_id uuid not null references public.products (id) on delete cascade,
  label text not null,
  kiwify_offer_id text unique, -- Configurar com o ID real da oferta Kiwify posteriormente
  active boolean not null default true,
  created_at timestamptz not null default now()
);

-- Seed lógico sem IDs comerciais inventados
insert into public.products (slug, name, plan_type, grants_app_access, entitlement_key, kiwify_product_id)
values
  ('plano_basico_pdf', 'Plano Básico — Guia Visual de Instalação e Materiais (PDF)', 'basic_pdf', false, 'guia_pdf_basico', null),
  ('plano_completo_central_split_pro', 'Plano Completo — Guias Visuais + App Central Split Pro', 'complete_app', true, 'app_central_split_pro', null),
  ('order_bump_ferramentas', 'Guia de Ferramentas do Técnico Moderno', 'order_bump', false, 'bump_ferramentas_tecnico', null),
  ('order_bump_kit_atendimento', 'Kit de Atendimento Profissional', 'order_bump', false, 'bump_kit_atendimento', null)
on conflict (slug) do nothing;

-- Compras registradas via webhook Kiwify (sem dados sensíveis de cartão/pagamento)
create table if not exists public.purchases (
  id uuid primary key default gen_random_uuid(),
  provider text not null default 'kiwify',
  provider_order_id text not null,
  provider_subscription_id text,
  buyer_email text not null,
  user_id uuid references public.profiles (id) on delete set null,
  product_id uuid references public.products (id),
  offer_id uuid references public.offers (id),
  provider_product_id text,
  provider_offer_id text,
  status text not null check (status in ('pending', 'paid', 'refused', 'refunded', 'chargedback', 'canceled', 'late')),
  purchased_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  unique (provider, provider_order_id)
);

create index if not exists idx_purchases_buyer_email on public.purchases (lower(buyer_email));
create index if not exists idx_purchases_user_id on public.purchases (user_id);

-- Evolução de entitlements para vínculo por e-mail verificado e transação individual
alter table if exists public.entitlements
  alter column user_id drop not null,
  add column if not exists buyer_email text,
  add column if not exists purchase_id uuid references public.purchases (id) on delete set null,
  add column if not exists entitlement_key text,
  add column if not exists source text not null default 'webhook',
  add column if not exists reason text,
  add column if not exists updated_by uuid references public.profiles (id);

create index if not exists idx_entitlements_buyer_email on public.entitlements (lower(buyer_email));
create index if not exists idx_entitlements_purchase_id on public.entitlements (purchase_id);

-- Eventos recebidos do webhook Kiwify (idempotência e auditoria)
create table if not exists public.webhook_events (
  id uuid primary key default gen_random_uuid(),
  provider text not null default 'kiwify',
  idempotency_key text not null unique,
  event_type text not null,
  order_id text,
  subscription_id text,
  buyer_email_hash text, -- minimização de dados pessoais (SHA-256)
  outcome text not null check (outcome in ('processed', 'duplicate', 'ignored', 'unmapped_offer', 'error')),
  error_message text,
  sanitized_payload jsonb not null default '{}'::jsonb,
  received_at timestamptz not null default now()
);

-- ============================================================================
-- TABELAS OPERACIONAIS DO TÉCNICO (ISOLAMENTO ESTRITO POR user_id)
-- ============================================================================

create table if not exists public.customers (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references public.profiles (id) on delete cascade,
  name text not null,
  phone text,
  address text,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table if not exists public.customer_equipment (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references public.profiles (id) on delete cascade,
  customer_id uuid not null references public.customers (id) on delete cascade,
  manufacturer text not null,
  model text not null,
  capacity_btu text,
  room_label text,
  last_maintenance_date date,
  created_at timestamptz not null default now()
);

create table if not exists public.material_lists (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references public.profiles (id) on delete cascade,
  title text not null,
  customer_or_job text not null,
  manufacturer text,
  model text,
  capacity_btu text,
  estimated_length_m numeric(8,2) not null default 0,
  updated_at timestamptz not null default now(),
  created_at timestamptz not null default now()
);

create table if not exists public.material_list_items (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references public.profiles (id) on delete cascade,
  material_list_id uuid not null references public.material_lists (id) on delete cascade,
  category text not null,
  description text not null,
  unit text not null default 'un',
  quantity numeric(10,2) not null check (quantity >= 0),
  unit_price_cents integer not null default 0 check (unit_price_cents >= 0),
  in_stock boolean not null default false,
  purchased boolean not null default false,
  from_approved_spec boolean not null default false
);

create table if not exists public.quotations (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references public.profiles (id) on delete cascade,
  number_code text not null,
  status text not null check (status in ('Rascunho', 'Enviado', 'Aceito', 'Recusado', 'Concluído')),
  technician_name text,
  contact_info text,
  customer_name text,
  customer_phone text,
  equipment_info text,
  service_description text,
  included_materials text,
  materials_cents integer not null default 0 check (materials_cents >= 0),
  labor_cents integer not null default 0 check (labor_cents >= 0),
  extras_cents integer not null default 0 check (extras_cents >= 0),
  discount_cents integer not null default 0 check (discount_cents >= 0),
  total_cents integer not null default 0 check (total_cents >= 0),
  estimated_deadline text,
  validity_label text,
  payment_terms text,
  excluded_items text,
  notes text,
  manual_accepted_at timestamptz,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table if not exists public.quotation_items (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references public.profiles (id) on delete cascade,
  quotation_id uuid not null references public.quotations (id) on delete cascade,
  description text not null,
  item_type text not null check (item_type in ('material', 'mao_de_obra', 'adicional')),
  amount_cents integer not null default 0 check (amount_cents >= 0)
);

create table if not exists public.service_jobs (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references public.profiles (id) on delete cascade,
  customer_id uuid references public.customers (id) on delete set null,
  equipment_id uuid references public.customer_equipment (id) on delete set null,
  quotation_id uuid references public.quotations (id) on delete set null,
  material_list_id uuid references public.material_lists (id) on delete set null,
  customer_name text not null,
  equipment_summary text,
  service_type text not null,
  scheduled_date date,
  status text not null check (status in ('Atendimento agendado', 'Em andamento', 'Concluído', 'Aguardando aprovação', 'Cancelado')),
  checklist_summary text,
  notes text,
  history_json jsonb not null default '[]'::jsonb,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table if not exists public.maintenance_reminders (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references public.profiles (id) on delete cascade,
  equipment_id uuid references public.customer_equipment (id) on delete set null,
  customer_name text not null,
  customer_phone text,
  equipment_summary text not null,
  last_maintenance_date date not null,
  next_suggested_date date not null,
  message_text text not null,
  completed_at timestamptz,
  created_at timestamptz not null default now()
);

-- Referências técnicas e registros de revisão (módulo de Instalação + Diagnóstico)
create table if not exists public.technical_references (
  id text primary key,
  manufacturer_id text not null,
  line_name text not null,
  evaporator_model text not null,
  condenser_model text not null,
  capacity_btu integer,
  nominal_voltage text,
  technology text not null check (technology in ('On/Off', 'Inverter')),
  refrigerant text,
  approved_specs_json jsonb, -- NULL até aprovação real por especialista
  source_reference_id text references public.official_references (id),
  manual_url text not null,
  manual_edition text,
  reference_page text,
  consulted_at date not null default current_date,
  review_status text not null default 'Fonte documental identificada'
    check (review_status in ('Rascunho', 'Fonte documental identificada', 'Pendente de revisão técnica', 'Aprovado por especialista', 'Arquivado')),
  reviewer_id uuid references public.profiles (id),
  approved_at timestamptz,
  updated_at timestamptz not null default now()
);

create table if not exists public.technical_review_records (
  id uuid primary key default gen_random_uuid(),
  entity_type text not null check (entity_type in ('installation', 'card', 'error_code')),
  entity_id text not null,
  previous_status text,
  new_status text not null,
  reviewer_id uuid not null references public.profiles (id),
  justification text not null,
  created_at timestamptz not null default now()
);

-- ============================================================================
-- FUNÇÕES DE AUTORIZAÇÃO E RECONCILIAÇÃO
-- ============================================================================

create or replace function public.user_has_active_app_access()
returns boolean
language sql
stable
security definer
set search_path = public
as $$
  select
    exists (
      select 1 from public.profiles p
      where p.id = auth.uid()
        and p.role in ('admin', 'specialist_reviewer')
    )
    or exists (
      select 1
      from public.profiles p
      join public.entitlements e
        on (e.user_id = p.id or (p.email_verified = true and lower(e.buyer_email) = lower(p.email)))
      where p.id = auth.uid()
        and p.email_verified = true
        and e.status = 'active'
        and coalesce(e.entitlement_key, e.product_code) = 'app_central_split_pro'
    );
$$;

-- Trigger que impede aprovação técnica por usuário não autorizado
create or replace function public.guard_technical_reference_approval()
returns trigger
language plpgsql
as $$
begin
  if new.review_status = 'Aprovado por especialista' then
    if public.current_user_role() not in ('specialist_reviewer', 'admin') then
      raise exception 'Apenas especialista revisor autenticado pode aprovar especificações técnicas.';
    end if;
    new.approved_at := coalesce(new.approved_at, now());
    new.reviewer_id := coalesce(new.reviewer_id, auth.uid());
  end if;
  new.updated_at := now();
  return new;
end;
$$;

drop trigger if exists trg_technical_references_guard on public.technical_references;
create trigger trg_technical_references_guard
before insert or update on public.technical_references
for each row execute function public.guard_technical_reference_approval();

-- Sincronização segura de novo usuário auth.users -> profiles + reconciliação de compras
create or replace function public.handle_new_auth_user()
returns trigger
language plpgsql
security definer
set search_path = public
as $$
begin
  insert into public.profiles (id, email, email_verified, role)
  values (
    new.id,
    lower(new.email),
    (new.email_confirmed_at is not null),
    'customer'
  )
  on conflict (id) do update
    set email = excluded.email,
        email_verified = (new.email_confirmed_at is not null),
        updated_at = now();

  if new.email_confirmed_at is not null then
    update public.purchases
      set user_id = new.id
      where user_id is null and lower(buyer_email) = lower(new.email);

    update public.entitlements
      set user_id = new.id
      where user_id is null and lower(buyer_email) = lower(new.email);
  end if;

  return new;
end;
$$;

drop trigger if exists on_auth_user_created_or_confirmed on auth.users;
create trigger on_auth_user_created_or_confirmed
after insert or update of email_confirmed_at on auth.users
for each row execute function public.handle_new_auth_user();

-- ============================================================================
-- ROW LEVEL SECURITY (RLS)
-- ============================================================================
alter table public.products enable row level security;
alter table public.offers enable row level security;
alter table public.purchases enable row level security;
alter table public.webhook_events enable row level security;
alter table public.customers enable row level security;
alter table public.customer_equipment enable row level security;
alter table public.material_lists enable row level security;
alter table public.material_list_items enable row level security;
alter table public.quotations enable row level security;
alter table public.quotation_items enable row level security;
alter table public.service_jobs enable row level security;
alter table public.maintenance_reminders enable row level security;
alter table public.technical_references enable row level security;
alter table public.technical_review_records enable row level security;

-- Produtos e ofertas: leitura pública controlada; escrita somente admin
create policy "products_read_active" on public.products for select using (active = true or public.current_user_role() = 'admin');
create policy "products_admin_write" on public.products for all using (public.current_user_role() = 'admin');
create policy "offers_read_active" on public.offers for select using (active = true or public.current_user_role() = 'admin');
create policy "offers_admin_write" on public.offers for all using (public.current_user_role() = 'admin');

-- Compras e webhooks: leitura restrita; escrita somente service_role (backend)
create policy "purchases_select_own_or_admin" on public.purchases
  for select using (user_id = auth.uid() or public.current_user_role() = 'admin');
create policy "webhook_events_admin_read" on public.webhook_events
  for select using (public.current_user_role() = 'admin');

-- Tabelas privadas do técnico: isolamento estrito + verificação de acesso ativo
do $$
declare
  tbl text;
begin
  foreach tbl in array array[
    'customers',
    'customer_equipment',
    'material_lists',
    'material_list_items',
    'quotations',
    'quotation_items',
    'service_jobs',
    'maintenance_reminders'
  ] loop
    execute format('drop policy if exists %I on public.%I', tbl || '_owner_rw', tbl);
    execute format(
      'create policy %I on public.%I for all using (auth.uid() = user_id and public.user_has_active_app_access()) with check (auth.uid() = user_id and public.user_has_active_app_access())',
      tbl || '_owner_rw',
      tbl
    );
  end loop;
end $$;

-- Referências técnicas: clientes ativos só veem registros aprovados; equipe vê todos
create policy "tech_refs_read_approved_or_staff" on public.technical_references
  for select using (
    public.current_user_role() in ('admin', 'specialist_reviewer', 'content_editor')
    or (review_status = 'Aprovado por especialista' and public.user_has_active_app_access())
  );
create policy "tech_refs_write_staff" on public.technical_references
  for all using (public.current_user_role() in ('admin', 'specialist_reviewer', 'content_editor'));

create policy "tech_review_records_staff" on public.technical_review_records
  for all using (public.current_user_role() in ('admin', 'specialist_reviewer'));
