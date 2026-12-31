-- ============================================================================
-- CENTRAL SPLIT PRO 3.1 — Migration de Homologação, RLS, SoD e Matriz Comercial
-- Executar APÓS:
--   1. 20261228_init_split_pro_v2.sql
--   2. 20261230_central_split_pro_v3.sql
--
-- Projeto Supabase exclusivo: central-split-pro (qlowgmipqqtanbmddaaw)
-- ============================================================================

-- 1. Corrige constraint entitlements.status para aceitar 'revoked' (bug identificado na auditoria)
alter table if exists public.entitlements
  drop constraint if exists entitlements_status_check;

alter table if exists public.entitlements
  add constraint entitlements_status_check
  check (status in ('active', 'refunded', 'chargeback', 'revoked', 'expired'));

-- 2. Endurece policy de profiles contra auto-escalonamento de privilégio
drop policy if exists "profiles_update_admin_only" on public.profiles;
create policy "profiles_update_admin_only" on public.profiles
  for update
  using (public.current_user_role() = 'admin')
  with check (public.current_user_role() = 'admin');

-- 3. Atualiza catálogo comercial oficial (sem IDs fictícios da Kiwify!)
update public.products
set name = 'Plano Básico — Diagnóstico Split Pro 5.0 (PDF)',
    plan_type = 'basic_pdf',
    grants_app_access = false,
    entitlement_key = 'diagnostico_pdf_5_0',
    updated_at = now()
where slug = 'plano_basico_pdf';

update public.products
set name = 'Plano Completo — Diagnóstico Split Pro 5.0 + Instala Split Pro + App Central Split Pro',
    plan_type = 'complete_app',
    grants_app_access = true,
    entitlement_key = 'app_central_split_pro',
    updated_at = now()
where slug = 'plano_completo_central_split_pro';

update public.products
set name = 'Order Bump — Ferramentas do Técnico Moderno',
    plan_type = 'order_bump',
    grants_app_access = false,
    entitlement_key = 'ferramentas_tecnico_moderno',
    updated_at = now()
where slug = 'order_bump_ferramentas';

-- Desativa produto legado não utilizado na matriz atual se existir
update public.products
set active = false, updated_at = now()
where slug = 'order_bump_kit_atendimento';

-- 4. Função genérica para checar qualquer licença independente (Order Bump, Básico, Completo)
create or replace function public.user_has_entitlement(target_key text)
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
        and coalesce(e.entitlement_key, e.product_code) = target_key
    );
$$;

-- 5. Fluxo de Revisão Técnica com 5 status oficiais e Separação de Funções (SoD)
alter table if exists public.technical_references
  add column if not exists reviewer_email text,
  add column if not exists source_reference text,
  add column if not exists target_model text,
  add column if not exists review_version text;

alter table if exists public.technical_references
  drop constraint if exists technical_references_review_status_check;

update public.technical_references
set review_status = 'Pendente de revisão'
where review_status = 'Pendente de revisão técnica';

update public.technical_references
set review_status = 'Aprovado'
where review_status = 'Aprovado por especialista';

alter table if exists public.technical_references
  add constraint technical_references_review_status_check
  check (review_status in ('Rascunho', 'Fonte documental identificada', 'Pendente de revisão', 'Aprovado', 'Arquivado'));

alter table if exists public.technical_review_records
  add column if not exists reviewer_email text,
  add column if not exists source_reference text,
  add column if not exists target_model text,
  add column if not exists review_version text;

-- SoD ESTRITA: somente specialist_reviewer pode aprovar conteúdo técnico (nem admin pode auto-aprovar!)
create or replace function public.guard_technical_reference_approval()
returns trigger
language plpgsql
as $$
begin
  if new.review_status in ('Aprovado', 'Aprovado por especialista') then
    if public.current_user_role() <> 'specialist_reviewer' then
      raise exception 'Separação de funções: apenas especialista revisor autenticado pode aprovar conteúdo técnico.';
    end if;
    new.approved_at := coalesce(new.approved_at, now());
    new.reviewer_id := coalesce(new.reviewer_id, auth.uid());
  end if;
  new.updated_at := now();
  return new;
end;
$$;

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
    if public.current_user_role() <> 'specialist_reviewer' then
      raise exception 'Separação de funções: apenas especialista revisor autenticado pode aprovar para publicação.';
    end if;
    new.approved_at := coalesce(new.approved_at, now());
    new.reviewer_id := auth.uid();
  end if;

  new.updated_at := now();
  return new;
end;
$$;

drop policy if exists "tech_refs_read_approved_or_staff" on public.technical_references;
create policy "tech_refs_read_approved_or_staff" on public.technical_references
  for select using (
    public.current_user_role() in ('admin', 'specialist_reviewer', 'content_editor')
    or (review_status = 'Aprovado' and public.user_has_entitlement('app_central_split_pro'))
  );

-- Restringe leitura de logs de auditoria comercial e eventos de webhook somente ao admin (SoD)
drop policy if exists "audit_logs_read_admin" on public.audit_logs;
create policy "audit_logs_read_admin" on public.audit_logs
  for select using (public.current_user_role() = 'admin');

-- 6. Seed documental seguro (6 fabricantes + 'norma', 24 referências oficiais e 8 instalações não aprovadas)
insert into public.manufacturers (id, name, main_lines, technologies, portal_url, scope_note)
values
  ('lg', 'LG', array['Dual Inverter', 'Dual Inverter Voice', 'Artcool', 'Comercial Multi V']::text[], array['Inverter']::text[], 'https://www.lg.com/br/suporte/suporte-ao-producto/manuais/', 'Códigos CH variam entre gerações residenciais e linhas comerciais.'),
  ('samsung', 'Samsung', array['WindFree', 'Digital Inverter Ultra', 'WindFree Connect']::text[], array['Inverter']::text[], 'https://www.samsung.com/br/support/home-appliances/codigos-de-erro-no-seu-ar-condicionado-samsung/', 'Códigos podem aparecer no visor ou por sequência de LEDs conforme o modelo.'),
  ('midea', 'Midea', array['Xtreme Save', 'AI Ecomaster', 'AirVolution', 'Liva Inverter']::text[], array['On/Off', 'Inverter']::text[], 'https://www.midea.com.br/centro-de-suporte', 'Série e geração alteram o significado de códigos P0/P4 e E-series.'),
  ('gree', 'Gree', array['G-Top', 'G-Diamond', 'G-Classic', 'G-Prime', 'G-Max']::text[], array['On/Off', 'Inverter']::text[], 'https://gree.com.br/manuais/', 'Consultar sempre o manual da revisão (R-410A vs. R-32).'),
  ('daikin', 'Daikin', array['Full Inverter', 'Advance', 'Exclusive (FTHS)', 'Multi Split']::text[], array['Inverter']::text[], 'https://www.daikin.com.br/profissionais/downloads', 'Tabela SM-TS3 serve como referência; validar com o manual específico da unidade BR.'),
  ('elgin', 'Elgin', array['Eco Inverter II', 'Eco Inverter III', 'Eco Life Inverter', 'Eco Pro']::text[], array['On/Off', 'Inverter']::text[], 'https://www.elgin.com.br/download-center', 'ATENÇÃO: E1 diverge entre Eco Inverter III (sensor ambiente) e Eco Life (comunicação).'),
  ('norma', 'Normas Regulamentadoras / MTE', array['NR-10', 'NR-35']::text[], array['Ambos']::text[], 'https://www.gov.br/trabalho-e-emprego/', 'Entidade técnica de referência para segurança elétrica e altura.')
on conflict (id) do nothing;

insert into public.official_references (id, manufacturer_id, organization, title, url, doc_version, consulted_at, source_type, notes)
values
  ('ref-lg-manuais-sistema', 'lg', 'LG Electronics Brasil', 'Manuais Sistema — Suporte Técnico', 'https://www.lg.com/br/suporte/manuais-sistema/', 'Portal ativo', '2026-12-28', 'Portal Oficial', 'Confirmar código exato do modelo na etiqueta lateral antes de aplicar orientações.'),
  ('ref-lg-manuais', 'lg', 'LG Electronics Brasil', 'Manuais de Produto', 'https://www.lg.com/br/suporte/suporte-ao-producto/manuais/', 'Portal ativo', '2026-12-28', 'Portal Oficial', null),
  ('ref-lg-ch05', 'lg', 'LG Electronics Brasil', 'Help Library — Código de verificação CH05', 'https://www.lg.com/br/suporte/suporte-ao-producto/solucionar-problemas/help-library/cs-CT52001754-20154073322194/', '2025-10-30', '2026-12-28', 'Help Library', 'Descreve detecção de comunicação anormal entre unidade interna e externa em modelos inverter.'),
  ('ref-lg-sensores-comp', 'lg', 'LG Electronics Brasil', 'Help Library — Códigos CH01, CH02, CH21 e correlatos', 'https://www.lg.com/br/suporte/suporte-ao-producto/solucionar-problemas/help-library/cs-CT52001754-20155399553375/', '2026-08-20', '2026-12-28', 'Help Library', 'Relaciona CH01/CH02 a sensores e CH21 a compressor/circuitos de controle externos; alerta contra desmontagem sem habilitação.'),
  ('ref-lg-ch38', 'lg', 'LG Electronics Brasil', 'Help Library — Código de erro CH38', 'https://www.lg.com/br/suporte/suporte-ao-producto/solucionar-problemas/help-library/cs-CT52001754-20154203811247/', '2024-12-19', '2026-12-28', 'Help Library', 'Associa CH38 a fuga de refrigerante e orienta desligar imediatamente e acionar assistência especializada.'),
  ('ref-samsung-erros', 'samsung', 'Samsung Brasil', 'Códigos de erro em seu ar-condicionado Samsung', 'https://www.samsung.com/br/support/home-appliances/codigos-de-erro-no-seu-ar-condicionado-samsung/', '2026-12-19', '2026-12-28', 'Help Library', 'Orienta anotar letras/números exibidos no visor ou sequência de LEDs antes do atendimento.'),
  ('ref-samsung-manuais', 'samsung', 'Samsung Brasil', 'Manuais & Downloads', 'https://www.samsung.com/br/support/user-manuals-and-guide/', 'Portal ativo', '2026-12-28', 'Portal Oficial', null),
  ('ref-midea-suporte', 'midea', 'Midea Brasil', 'Centro de Suporte e Manuais', 'https://www.midea.com.br/centro-de-suporte', 'Portal ativo', '2026-12-28', 'Portal Oficial', null),
  ('ref-midea-xtremesave', 'midea', 'Midea Brasil', 'Manual Split Inverter 30k Xtreme Save Q/F', 'https://conteudo.midea.com.br/manuais/ar-condicionado-split-inverter-30000-btu-xtremesave-quente-e-frio-midea.pdf', 'PDF informado', '2026-12-28', 'Manual', 'Leitura integral por seção ainda pendente de revisão técnica.'),
  ('ref-midea-liva', 'midea', 'Midea Brasil', 'IOM SHW Midea Liva Inverter (42V/38V)', 'https://img.mideadobrasil.com.br/downloads_docs/794f8-IOM-SHW-Midea-Liva-Inverter-A-03-15--print-.pdf', 'Rev. A — 03/2015', '2026-12-28', 'Manual', null),
  ('ref-midea-cassete', 'midea', 'Midea Brasil', 'Manual de Instalação Split Cassete Inverter 1 Via', 'https://www.midea.com/content/dam/midea-aem/br/climatizacao/pisoteto-e-cassette/split-cassete-inverter-1-via/Manual%20de%20Instala%C3%A7%C3%A3o.pdf', 'PDF oficial', '2026-12-28', 'Manual', null),
  ('ref-gree-manuais', 'gree', 'Gree Brasil', 'Materiais Técnicos (G-Top, G-Diamond, G-Prime, G-Classic, G-Max)', 'https://gree.com.br/manuais/', 'Catálogo 2026', '2026-12-28', 'Portal Oficial', null),
  ('ref-gree-capacita', 'gree', 'Gree Brasil', 'Gree Capacita — Treinamentos Técnicos', 'https://capacita.gree.com.br/', 'Portal ativo', '2026-12-28', 'Portal Oficial', null),
  ('ref-gree-lomo-r32', 'gree', 'Gree (Service Manual)', '9-24K BTU/h Lomo R32 Inverter Service Manual', 'https://gree.md/wp-content/uploads/2022/02/9-24K-Btu_h-Lomo-R32-Inverter-Service-manual.pdf', '2022-02 (p. 159)', '2026-12-28', 'Espelho Técnico', 'Referência internacional; confirmar equivalência com o modelo comercializado no Brasil.'),
  ('ref-daikin-downloads', 'daikin', 'Daikin Brasil', 'Downloads Profissionais', 'https://www.daikin.com.br/profissionais/downloads', 'Portal ativo', '2026-12-28', 'Portal Oficial', null),
  ('ref-daikin-sm-ts3', 'daikin', 'Daikin Global', 'Simple Self-Diagnosis by Malfunction Code (SM-TS3)', 'https://www.daikin.com/-/media/Project/Daikin/daikin_com/products/ac/services/error_codes/pdf/sm-ts3_p1-6_errorcode-pdf.pdf?rev=-1&hash=EB9A47B35985182BC51091ECC254E40F', 'SM-TS3', '2026-12-28', 'Manual', null),
  ('ref-daikin-arxn', 'daikin', 'Daikin Portugal', 'Manual de Funcionamento ATXN-L / ARXN-L', 'https://www.daikin.pt/content/dam/document-library/operation-manuals/ac/split/arxn-l/ATXN-L-ARXN-L_Operation%20manuals_Portuguese.pdf', 'ATXN-L/ARXN-L', '2026-12-28', 'Manual', null),
  ('ref-daikin-fths', 'daikin', 'Daikin (espelho Leveros)', 'Manual de Operação Exclusive Série FTHS', 'https://www.leverosintegra.com.br/download/manuais/Daikin/Manual-De-Operacao-Daikin-Exclusive-Serie-FTHS.pdf', 'Série FTHS', '2026-12-28', 'Espelho Técnico', null),
  ('ref-elgin-download', 'elgin', 'Elgin Brasil', 'Download Center', 'https://www.elgin.com.br/download-center', 'Portal ativo', '2026-12-28', 'Portal Oficial', null),
  ('ref-elgin-eco3', 'elgin', 'Elgin (espelho Leveros)', 'Manual de Instalação HW Eco Inverter III (p. 34)', 'https://www.leverosintegra.com.br/download/manuais/elgin/manual-de-instalacao-hw-eco-inverter-III-final-H-elgin.pdf', 'Rev. H', '2026-12-28', 'Espelho Técnico', 'Define E1 como sensor de temperatura ambiente interno — diverge da linha Eco Life Inverter.'),
  ('ref-elgin-eco2-wifi', 'elgin', 'Elgin (espelho varejista)', 'Manual de Instalação Eco Inverter II Wi-Fi 30k', 'https://cdn.leroymerlin.com.br/medias/document-3024383819-installation-guide-ar-condicionado-split-inverter-quente-e-frio-30000-btus-com-wi-fi-220v-eco-inverter-ii-wi-fi-elgin.pdf', 'Eco Inverter II', '2026-12-28', 'Espelho Técnico', null),
  ('ref-mte-nr10-2019', 'norma', 'MTE / Gov.br', 'NR-10 — Segurança em Instalações e Serviços em Eletricidade (texto vigente)', 'https://www.gov.br/trabalho-e-emprego/pt-br/acesso-a-informacao/participacao-social/conselhos-e-orgaos-colegiados/comissao-tripartite-partitaria-permanente/arquivos/normas-regulamentadoras/nr-10-atualizada-2019-1.pdf', 'Port. MTE 598/2004 e SEPRT 915/2019', '2026-12-28', 'Norma Regulamentadora', null),
  ('ref-mte-nr10-2026', 'norma', 'MTE / Gov.br', 'NR-10 — Portaria MTE nº 737/2026 (vigência 01/06/2027)', 'https://www.gov.br/trabalho-e-emprego/pt-br/acesso-a-informacao/participacao-social/conselhos-e-orgaos-colegiados/comissao-tripartite-partitaria-permanente/arquivos/normas-regulamentadoras/nr-10.pdf', 'Port. MTE 737/2026 (DOU 01/06/2026)', '2026-12-28', 'Norma Regulamentadora', 'Nova redação publicada com entrada em vigor prevista para 01/06/2027.'),
  ('ref-mte-nr35', 'norma', 'MTE / Gov.br', 'NR-35 — Trabalho em Altura', 'https://www.gov.br/trabalho-e-emprego/pt-br/acesso-a-informacao/participacao-social/conselhos-e-orgaos-colegiados/comissao-tripartite-partitaria-permanente/arquivos/normas-regulamentadoras/nr-35-atualizada-2022.pdf', 'Atualizada 2022', '2026-12-28', 'Norma Regulamentadora', null)
on conflict (id) do nothing;

insert into public.technical_references (
  id, manufacturer_id, line_name, evaporator_model, condenser_model, capacity_btu,
  nominal_voltage, technology, refrigerant, approved_specs_json, source_reference_id,
  manual_url, manual_edition, reference_page, consulted_at, review_status
)
values
  ('inst-lg-dual-inverter', 'lg', 'Dual Inverter', 'Confirmar etiqueta (série S4)', 'Confirmar etiqueta (série S4)', 12000, 'Confirmar etiqueta (127V / 220V)', 'Inverter', 'R-410A / R-32 (conforme ano)', null, 'ref-lg-manuais-sistema', 'https://www.lg.com/br/suporte/manuais-sistema/', 'Portal ativo — confirmar revisão do modelo', 'Seção Instalação / Tubulação', '2026-12-28', 'Fonte documental identificada'),
  ('inst-samsung-windfree', 'samsung', 'WindFree / Digital Inverter', 'Confirmar código AR completo', 'Confirmar código AR completo', 12000, 'Confirmar etiqueta do modelo', 'Inverter', 'R-410A / R-32 (conforme ano)', null, 'ref-samsung-manuais', 'https://www.samsung.com/br/support/user-manuals-and-guide/', 'Portal ativo — confirmar revisão do modelo', 'Manual de Instalação específico', '2026-12-28', 'Fonte documental identificada'),
  ('inst-midea-liva-12k', 'midea', 'Liva Inverter', '42VFCA12M5', '38VFCA12M5', 12000, 'Confirmar etiqueta do modelo', 'Inverter', 'Confirmar etiqueta do modelo', null, 'ref-midea-liva', 'https://img.mideadobrasil.com.br/downloads_docs/794f8-IOM-SHW-Midea-Liva-Inverter-A-03-15--print-.pdf', 'Rev. A — 03/2015', 'Seção Instalação e Especificações', '2026-12-28', 'Pendente de revisão'),
  ('inst-midea-xtremesave-30k', 'midea', 'Xtreme Save', 'Confirmar código interno (30k Q/F)', 'Confirmar código externo (30k Q/F)', 30000, 'Confirmar etiqueta do modelo', 'Inverter', 'Confirmar etiqueta do modelo', null, 'ref-midea-xtremesave', 'https://conteudo.midea.com.br/manuais/ar-condicionado-split-inverter-30000-btu-xtremesave-quente-e-frio-midea.pdf', 'PDF oficial — revisão integral pendente', 'Seção Instalação / Dimensões', '2026-12-28', 'Pendente de revisão'),
  ('inst-gree-gtop-gclassic', 'gree', 'G-Top / G-Classic', 'Confirmar catálogo Gree 2026', 'Confirmar catálogo Gree 2026', null, 'Confirmar etiqueta do modelo', 'Inverter', 'R-32 / R-410A (conforme versão)', null, 'ref-gree-manuais', 'https://gree.com.br/manuais/', 'Catálogo 2026', 'Manual técnico da linha', '2026-12-28', 'Fonte documental identificada'),
  ('inst-daikin-fths-atxn', 'daikin', 'Exclusive / ATXN-L', 'Série FTHS / ATXN-L / FTXC-C', 'Série correspondente (confirmar etiqueta)', null, 'Confirmar etiqueta do modelo', 'Inverter', 'R-410A / R-32 (conforme série)', null, 'ref-daikin-downloads', 'https://www.daikin.com.br/profissionais/downloads', 'Downloads Profissionais', 'Manual de Instalação específico', '2026-12-28', 'Fonte documental identificada'),
  ('inst-elgin-eco-inverter-3', 'elgin', 'Eco Inverter III', 'HW Eco Inverter III (confirmar sufixo)', 'HW Eco Inverter III (confirmar sufixo)', null, 'Confirmar etiqueta do modelo', 'Inverter', 'Confirmar etiqueta do modelo', null, 'ref-elgin-eco3', 'https://www.leverosintegra.com.br/download/manuais/elgin/manual-de-instalacao-hw-eco-inverter-III-final-H-elgin.pdf', 'Rev. H', 'Seção Instalação e Elétrica', '2026-12-28', 'Pendente de revisão'),
  ('inst-elgin-eco-inverter-2-30k', 'elgin', 'Eco Inverter II Wi-Fi', 'Eco Inverter II 30k Q/F Wi-Fi', 'Confirmar etiqueta externa', 30000, '220V (confirmar etiqueta)', 'Inverter', 'Confirmar etiqueta do modelo', null, 'ref-elgin-eco2-wifi', 'https://cdn.leroymerlin.com.br/medias/document-3024383819-installation-guide-ar-condicionado-split-inverter-quente-e-frio-30000-btus-com-wi-fi-220v-eco-inverter-ii-wi-fi-elgin.pdf', 'Eco Inverter II', 'Guia de instalação específico', '2026-12-28', 'Pendente de revisão')
on conflict (id) do nothing;
