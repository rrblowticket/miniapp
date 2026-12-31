# AUDITORIA TÉCNICA E PLANO DE BACKUP — CENTRAL SPLIT PRO 3.0

**Data da auditoria:** 2026-12-30  
**Repositório:** `https://github.com/rrblowticket/miniapp`  
**Projeto Vercel:** `miniapp` (conta `rrblowticket`)  
**Produção atual:** `https://miniapp-vert-eight.vercel.app/`  
**Branch de desenvolvimento criada:** `feat/central-split-pro-3.0`

---

## 1. Estado do Git, Produção e Backups

| Referência | Hash completo | Descrição |
| --- | --- | --- |
| `main` / `origin/main` | `dbeb76fdc10dc1da5e19ce45709fd68ea7e50dce` | Versão MVP E-book App atualmente em produção (intocada) |
| `v2.1-mvp-prod-backup` (nova tag) | `dbeb76fdc10dc1da5e19ce45709fd68ea7e50dce` | Backup adicional da produção atual antes da evolução 3.0 |
| `feat/split-pro-2.0` / `v2.0-complex-backup` | `39b029448c329a4fca71a1fa0ff3a3befae88593` | **Base escolhida** para `feat/central-split-pro-3.0` |
| `v1.0-prod-backup` | `12e0dc6cab50cdee199e6760e8c1ab80a6ccec93` | Backup histórico da v1.0 |

### Justificativa da base (`39b0294`)

A comparação direta (`git diff 39b0294..dbeb76f`) confirmou que o commit `dbeb76f` (`main`) simplificou a interface para um MVP aberto e removeu travas visuais de revisão técnica (`ReviewStatusBadge`, `RestrictedBadge`, banner de `bloqueadoOperacional` em `CardDetailPage.tsx` e o acesso ao painel de revisão técnica `ReviewAdminPage.tsx`). Isso fazia com que fichas marcadas como `PENDENTE DE REVISÃO TÉCNICA` e `bloqueadoOperacional: true` aparecessem na interface pública.

O commit `39b0294` (`feat/split-pro-2.0` / tag `v2.0-complex-backup`) preserva integralmente:
- Toda a base de dados estruturada e rastreável;
- Persistência local em IndexedDB (`split-pro-v2-db`) com migração não destrutiva;
- Service Worker versionado e banner de atualização PWA;
- Migration inicial do Supabase (`supabase/migrations/20261228_init_split_pro_v2.sql`);
- Testes Vitest e auditoria documental `scripts/audit-kb.mjs`;
- Travas de governança e revisão técnica.

Portanto, `feat/central-split-pro-3.0` foi criada a partir de `39b0294`, mantendo `main` (`dbeb76f`) 100% preservada.

Arquivos locais não rastreados anteriores (`docs/commercial/Diagnostico-Split-Pro-Guia-Visual.pdf` e `scripts/generate-ebook.mjs`) foram movidos para backup fora do repositório para evitar inclusão acidental de binários grandes em commits.

---

## 2. Stack Tecnológica e Saúde das Dependências

- **Framework:** React `19.1.0` + Vite `6.3.5` + TypeScript `5.8.3`
- **Estilização:** Tailwind CSS `4.1.7` (`@tailwindcss/vite`)
- **Ícones:** `lucide-react` `0.511.0`
- **Qualidade/Testes:** ESLint `10.17.0` (`typescript-eslint`, `eslint-plugin-react-hooks`), Vitest `5.1.2`
- **Segurança npm (`npm audit`):** `0 vulnerabilities` encontradas na linha de base.
- **Testes existentes (`npm test`):** `14/14` aprovados.
- **Auditoria da base (`npm run audit-kb`):** `0` erros de integridade ou referências quebradas.
- **Autor Git verificado:** `rrblowticket <rrb.lowticket@gmail.com>` (compatível com builds automáticos do plano Vercel Hobby).

---

## 3. Inventário Real da Base Técnica e Classificação

| Recurso | Total | Documentados | Pendentes de revisão | Bloqueados operacionalmente |
| --- | ---: | ---: | ---: | ---: |
| Referências oficiais | 24 | — | — | — |
| Fichas de diagnóstico | 21 | 14 | 7 | 6 |
| Códigos de erro | 36 | 8 | 28 | — |
| Diagramas SVG originais | 8 | 8 (conceituais) | — | — |
| Termos de glossário | 10 | 10 | — | — |
| Modelos catalogados | 8 | — | — | — |

---

## 4. Funcionalidades Atuais e Arquitetura Relevante

- **Configuração central:** `src/config/app.config.ts`, `src/config/featureFlags.ts`
- **Telas:** `HomePage.tsx`, `DiagnosticsPage.tsx`, `CardDetailPage.tsx`, `ErrorCodesPage.tsx`, `LibraryPage.tsx`, `ToolsPage.tsx`, `SavedHistoryPage.tsx`, `SettingsPage.tsx`, `ReviewAdminPage.tsx`
- **Persistência local:** `src/services/storage.ts` (IndexedDB `split-pro-v2-db` + espelho `localStorage` `split-pro-v2:state`, com migração segura das chaves legadas `dsp:saved-diagnostics` e `dsp:checklist-progress`)
- **PWA:** `public/manifest.json`, `public/sw.js` (cache `split-pro-public-v2.1.0`), `src/components/PwaUpdateBanner.tsx`, `src/hooks/usePwaInstall.ts`
- **Integrações preparadas (não ativas):** `src/services/supabase.ts` (fail-closed, sem credenciais), `src/services/commercial.ts` (Hotmart placeholder legado — será substituído/evoluído para Kiwify na 3.0), `supabase/migrations/20261228_init_split_pro_v2.sql`.

---

## 5. Riscos Identificados

1. **Rewrite SPA em `vercel.json`:** o padrão atual `"/((?!assets/|icon.*|manifest\\.json|sw\\.js).*)"` redireciona qualquer rota `/api/*` para `/index.html`, o que impediria o funcionamento do webhook Kiwify e APIs server-side. Correção obrigatória na Fase 10.
2. **Exposição de conteúdo pendente na área comercial:** registros com `statusRevisao = 'PENDENTE DE REVISÃO TÉCNICA'` ainda podem ser listados na UI atual caso não haja filtro estrito por status autorizado. Correção obrigatória nas Fases 02 e 03.
3. **Ausência de isolamento de dados locais por usuário:** `IndexedDB` e `localStorage` utilizam chave única global (`singleton` / `split-pro-v2:state`), sem separação por `user_id` nem limpeza no logout. Correção obrigatória nas Fases 07 e 09.
4. **Ausência de backend autenticado e webhook Kiwify:** não há credenciais Supabase nem IDs reais de produtos/ofertas Kiwify neste ambiente. A integração será implementada de forma completa, testável localmente com repositório isolado e pronta para ativação via variáveis de ambiente.
5. **Reutilização do cache SW em rotas privadas:** o Service Worker deve excluir estritamente `/api/`, `/admin/` e hosts externos (`supabase.co`), além de limpar caches privados no logout/revogação.

---

## 6. Plano de Implementação (Sequencial)

1. **Fase 01 (este commit):** Backup (`v2.1-mvp-prod-backup`), branch `feat/central-split-pro-3.0` e auditoria.
2. **Fases 02 & 03:** Identidade Central Split Pro 3.0, menu inferior com 5 opções, dashboard de 8 módulos, Checklists dedicados, filtro estrito de conteúdo autorizado e módulo de Instalação.
3. **Fases 04, 05 & 06:** Assistente de Lista de Materiais, Calculadora de Precificação (margem sobre venda vs. markup) e Gerador de Orçamento (PDF/WhatsApp).
4. **Fases 07 & 08:** Meus Atendimentos, Volta Programada e persistência local isolada por usuário com migração segura.
5. **Fases 09, 10, 11 & 12:** Supabase Auth (`@supabase/supabase-js`), migration SQL v3 com RLS, backend serverless `/api/webhooks/kiwify` (HMAC-SHA1 oficial Kiwify), `/api/me/access`, `/api/admin/*`, painel administrativo e endurecimento PWA.
6. **Fases 13 & 14:** Testes unitários/integração/segurança/Kiwify, validação E2E mobile, documentação completa (9 arquivos) e Preview Deploy isolado na Vercel.

---

## 7. Estratégia de Rollback

- A branch `main` permanece inalterada em `dbeb76fdc10dc1da5e19ce45709fd68ea7e50dce` e é a única branch de produção na Vercel (`https://miniapp-vert-eight.vercel.app/`).
- Em caso de qualquer regressão ou necessidade de restauração:
  - Restaurar produção para o MVP atual: manter `main` apontando para `v2.1-mvp-prod-backup` (`dbeb76f`).
  - Restaurar base v2.0 completa: usar a tag `v2.0-complex-backup` (`39b0294`).
  - Restaurar v1.0 original: usar a tag `v1.0-prod-backup` (`12e0dc6`).
  - A migration SQL v3 será aditiva e versionada em arquivo separado (`20261230_central_split_pro_v3.sql`), preservando a migration v2 existente.

---

## 8. Auditoria e Endurecimento v3.1 — Homologação Final (`2026-12-31`)

- **Ponto de restauração criado:** tag `v3.0-pre-homologation-backup` apontando para `0b6417f0e0f9ddd7c2f67cabecc05a8c681d71d0`.
- **Branch de produção (`main` / `origin/main`):** preservada e intocada em `dbeb76fdc10dc1da5e19ce45709fd68ea7e50dce`.
- **Projeto Supabase exclusivo alvo:** `central-split-pro` (REF `qlowgmipqqtanbmddaaw`, `https://qlowgmipqqtanbmddaaw.supabase.co`, região São Paulo, plano gratuito). Nenhum outro banco (`rrblowticket's Project` ou `rrbfy-staging`) foi acessado ou alterado.
- **Migration SQL v3.1 criada (aguardando execução com `SUPABASE_ACCESS_TOKEN`):** `supabase/migrations/20261231_homologation_v3_1.sql`.

### Problemas encontrados e corrigidos na auditoria v3.1

1. **`entitlements_status_check` sem `'revoked'` (migration v2):** corrigido em `20261231_homologation_v3_1.sql` para aceitar revogação explícita sem violação de constraint.
2. **`profiles_update_admin_only` sem `WITH CHECK` explícito:** endurecido em `20261231_homologation_v3_1.sql` com `WITH CHECK (public.current_user_role() = 'admin')` contra escalonamento de privilégios.
3. **FK de `official_references.manufacturer_id`:** garantido seed da linha `'norma'` em `public.manufacturers` antes da inserção das 24 referências oficiais.
4. **Painel legado sem autenticação (`src/pages/ReviewAdminPage.tsx`):** removido junto com o botão `open-review-panel-btn` em `SettingsPage.tsx`, a rota `'revisao'` e os arquivos legados não utilizados (`src/data/diagnosticos.ts`, `src/data/codigosErro.ts`, `src/components/DiagnosticsTab.tsx`, `src/components/ErrorCodesTab.tsx`, `src/components/DiagnosticDetail.tsx`, `src/components/SavedTab.tsx`).
5. **Repositório em memória no código de servidor:** `InMemoryCommerceRepository` removido de `server/types.ts` e movido exclusivamente para `server/__tests__/helpers/inMemoryCommerceRepository.ts`.
6. **Isolamento físico de conteúdo técnico pendente fora do bundle público:** os **43 itens pendentes** (**7** fichas de diagnóstico + **28** códigos de erro + **8** fichas de instalação não aprovadas) foram removidos de `src/data/` e movidos exclusivamente para `server/data/pendingCatalog.ts`. O bundle frontend carrega apenas **14** fichas e **8** códigos `DOCUMENTADO`, além de `APPROVED_INSTALLATION_RECORDS = []`. Registros futuros aprovados serão servidos apenas por `GET /api/content/approved` (JWT + licença ativa).
7. **Segregação estrita de funções (SoD):** apenas `specialist_reviewer` autenticado pode conceder status `'Aprovado'` em `/api/admin/technical-review` (tentativas de `admin` retornam HTTP `403`). Rotas de gestão comercial (`/api/admin/access`) são restritas exclusivamente a `admin`.
8. **Matriz comercial oficial e Order Bump:** produtos alinhados em `instala_split_pro` (Plano Básico — Instala Split Pro em PDF), `app_central_split_pro` (Plano Completo — Instala Split Pro + Diagnóstico 5.0 + App) e `ferramentas_tecnico_moderno` (Order Bump independente com tela dedicada `ModernTechnicianToolsPage.tsx` e suporte a `order_bumps[]` no webhook Kiwify).
9. **Recuperação de senha e sessão expirada:** suporte a login por senha e OTP, `resetPasswordForEmail`, evento `PASSWORD_RECOVERY` + `updatePassword` e sinalização explícita de `session_expired` em respostas HTTP `401`.
10. **Scripts de automação prontos (travados no projeto alvo):**
    - `scripts/supabase-migrate-and-verify.mjs` (executa v2 → v3 → v3.1 e valida RLS exclusivamente em `qlowgmipqqtanbmddaaw`);
    - `scripts/seed-homologation-users.mjs` (cria os 7 perfis sintéticos de homologação e testa RLS ao vivo);
    - `scripts/configure-vercel-preview.mjs` (configura variáveis apenas no ambiente `preview` da branch `feat/central-split-pro-3.0` e permite gerar Shareable Link de 24h via `VERCEL_TOKEN`).

