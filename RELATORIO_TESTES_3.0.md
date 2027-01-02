# RELATÓRIO DE TESTES E AUDITORIA — CENTRAL SPLIT PRO 3.0 (v3.1 Homologação)

**Data:** 2027-01-02  
**Branch testada:** `feat/central-split-pro-3.0` (base runtime homologada no commit `30597f3c344940a97c1320f95fcb81b38b2faf4f`)  
**Ambientes:** Local isolado (`Vitest` + `ESLint` + `TypeScript` + `Vite`) + Supabase real (`qlowgmipqqtanbmddaaw`) + Vercel Preview isolado (`miniapp-git-feat-central-split-pro-30-rrblowticket.vercel.app`)

---

## 1. Resumo Executivo

| Verificação | Comando / Ferramenta | Resultado | Observações |
| --- | --- | --- | --- |
| Auditoria da base técnica | `npm run audit-kb` | **APROVADO** | 24 referências oficiais; 21 fichas (14 públicas / 7 servidor); 36 códigos (8 públicos / 28 servidor); 8 instalações (0 públicas / 8 servidor); 0 erros, 0 vazamentos |
| Lint (frontend + backend) | `npm run lint` | **APROVADO** | `eslint .` — 0 erros |
| Tipagem TypeScript (`src/`, `api/`, `server/`) | `tsc -b` + deploy Vercel (`NodeNext`) | **APROVADO** | Strict mode ativo em `tsconfig.app.json`, `tsconfig.node.json` e `tsconfig.server.json` (`TS errors count: 0` na Vercel após commit `30597f3`) |
| Build de produção | `vite build` | **APROVADO** | `dist/assets/index-CmF9mtUe.js` (`754.55 kB`, gzip `201.88 kB`), `index-BkXVL_cc.css` (`37.21 kB`, gzip `7.74 kB`) — aviso informativo de chunk > 500 kB |
| Testes automatizados | `npm test` (`vitest run`) | **APROVADO** | **6 arquivos, 50 testes aprovados** (683 ms na última execução) |
| Vulnerabilidades npm | `npm audit` | **APROVADO** | `0 vulnerabilities` |
| Auditoria de bundle e vazamentos | `server/__tests__/bundle-and-catalog-security.test.ts` | **APROVADO** | Varredura de todos os 43 IDs pendentes, `SUPABASE_SECRET_KEY`, regex `/sb_secret_[A-Za-z0-9_-]{8,}/`, `SUPABASE_SERVICE_ROLE_KEY`, `KIWIFY_WEBHOOK_TOKEN`, `InMemoryCommerceRepository`, `ReviewAdminPage` e `pendingCatalog` em `dist/assets/*.js` |
| Homologação real Supabase (7 usuários sintéticos) | `scripts/seed-homologation-users.mjs` | **APROVADO** | 8 etapas ao vivo em `qlowgmipqqtanbmddaaw`: logins, ocultação de pendentes, bloqueio de autoelevação com reconsulta, SoD, RPCs, RLS `42501`, isolamento cruzado e concessão/revogação ao vivo |
| APIs Vercel Preview (7 perfis reais) | `GET /api/me/access`, `/api/content/approved`, `/api/admin/access`, `/api/admin/technical-review` | **APROVADO** | Todos os 4 endpoints em `401` sem token (zero `500`/`503`) e matriz completa de `200`/`403` com SoD e 43 itens pendentes exclusivos do especialista |
| E2E mobile ao vivo no Preview (7 perfis) | Playwright (`390×844`) | **APROVADO** | Todos os 7 perfis renderizaram a tela correta sem `pageerror` e sem overflow horizontal |

---

## 2. Cobertura dos Testes Automatizados (6 arquivos, 50 testes)

### `src/__tests__/app.test.ts` (15 testes)
- Cálculo preliminar de BTUs (manhã, tarde, acima de 30k), orçamento simples, busca com acentos/sinônimos (incluindo `CH05` retornando apenas código documentado, sem ficha restrita no bundle, e `'dreno'` retornando fichas documentadas), travas comerciais padrão, RBAC fail-closed, ausência de aprovações fictícias, integridade de referências, validação de backup JSON e validação estrita de `isValidSupabasePublishableKey` (`sb_publishable_...` apenas).

### `src/__tests__/pricing-materials-quotations.test.ts` (9 testes)
- Lista de Materiais: subtotais por categoria, centavos inteiros, estoque disponível vs. total a comprar, bloqueio de importação não aprovada, importação de fixture aprovada, formatação WhatsApp e HTML imprimível PDF.
- Calculadora de Precificação: fórmula `Custos / (1 - margem - taxas)`, diferenciação margem sobre venda vs. markup sobre custo, rejeição de denominador ≥ 100%, rejeição de negativos/desconto ≥ 100%, impacto do desconto.
- Gerador de Orçamento: criação, duplicação, cálculo total, aceite manual sem validade jurídica certificada, clipboard e HTML PDF.

### `src/__tests__/crm-reminders-governance.test.ts` (5 testes)
- Isolamento de chaves de armazenamento local por `userId`.
- Migração não destrutiva de `serviceRecords` legados para `serviceJobs`.
- Classificação de lembretes Volta Programada (`vencido`, `proximo`, `futuro`), cálculo `+N meses` e mensagem padrão.
- Exclusão de fichas/códigos pendentes e bloqueados nas listagens comerciais.
- Garantia de que todas as 8 fichas de instalação retornam `null` até aprovação real e exibem exatamente *"Especificação não disponível. Consulte o manual oficial do modelo."*

### `server/__tests__/kiwify-webhook.test.ts` (11 testes)
1. Vetor oficial de teste HMAC-SHA1 da documentação Kiwify (`bf18f352a4f981b91dfa3f6d8742a81080ab8c86`).
2. Rejeição de assinatura inválida/ausente (`401`).
3. Compra aprovada libera acesso e reenvio duplicado é idempotente (`duplicate: true`).
4. Reembolso simulado (`order_refunded`) revoga acesso daquela compra.
5. Chargeback (`chargeback`) revoga imediatamente mesmo com `customer_access.has_access: true`.
6. Eventos fora de ordem (`order_refunded` antes de `order_approved`) impedem reativação indevida.
7. Comprador com múltiplas compras.
8. Reembolso de uma compra preserva outra compra válida ativa.
9. Oferta desconhecida (`unmapped_offer`) e Plano Básico Instala Split Pro PDF (`instala_split_pro`) não liberam o app pago.
10. E-mail diferente do comprador permanece sem acesso (`pending_purchase`).
11. Suporte a `order_bumps[]` e licença independente `ferramentas_tecnico_moderno`.

### `server/__tests__/security-access.test.ts` (8 testes)
- Matriz dos 7 perfis de homologação alinhada à oferta aprovada (sem licença, Plano Básico `instala_split_pro`, Plano Completo `app_central_split_pro` incluindo `hasBasicPdfAccess: true`, licença revogada, Order Bump `ferramentas_tecnico_moderno`, Administrador, Especialista Revisor).
- Negação de acesso para e-mail não verificado ou sem compra.
- Bloqueio `403` para cliente comum tentando conceder/revogar acesso ou aprovar revisão técnica.
- Segregação estrita de funções (SoD): `admin` gerencia licenças/acessos com justificativa obrigatória (≥ 10 chars) e trilha em `audit_logs`, mas recebe `403` ao tentar definir status `'Aprovado'` em revisão técnica (exclusivo de `specialist_reviewer`).
- Rate limiting sliding-window (`429`).
- Validação de `isValidSupabaseSecretKey` / `createSupabaseServiceClient()` aceitando somente `SUPABASE_SECRET_KEY` (`sb_secret_...`) e rejeitando chaves legadas `eyJ...` ou `sb_publishable_...`.
- Endurecimento de `verifyBearerUser()` rejeitando `sb_publishable_...`, `sb_secret_...` e tokens não-JWT em `Authorization: Bearer` sem chamar `auth.getUser`.
- `createApiKeyOnlyFetch()`: remove a chave secreta copiada em `Authorization: Bearer`, mantém `apikey` e preserva `Authorization: Bearer <user-jwt>` de sessões de usuários.

### `server/__tests__/bundle-and-catalog-security.test.ts` (2 testes)
- Confirma ausência física de todos os **43 IDs pendentes** (7 fichas + 28 códigos + 8 instalações) em `dist/assets/*.js`.
- Confirma ausência de segredos (`SUPABASE_SECRET_KEY`, valores reais `/sb_secret_[A-Za-z0-9_-]{8,}/`, `SUPABASE_SERVICE_ROLE_KEY`, `KIWIFY_WEBHOOK_TOKEN`, `createSupabaseServiceClient`), `InMemoryCommerceRepository`, `ReviewAdminPage` e `pendingCatalog` nos artefatos enviados ao navegador.

---

## 3. Resultados Reais — Etapa 1 e Etapa 2 (Supabase + Vercel Preview)

### 3.1. Banco de Dados Supabase (`qlowgmipqqtanbmddaaw` — `central-split-pro`, `sa-east-1`, Postgres `17.12.0.012`)
- **Migrações aplicadas via `POST /v1/projects/qlowgmipqqtanbmddaaw/database/migrations`:**
  - `20261231133626` — `20261228_init_split_pro_v2` ✅
  - `20261231133628` — `20261230_central_split_pro_v3` ✅
  - `20261231133631` — `20261231_homologation_v3_1` ✅
- **Segurança estrutural:** 23 tabelas em `public`, todas com `rowsecurity: true` (**33 políticas RLS**).
- **Produtos alinhados (`kiwify_product_id = null`):** `plano_basico_pdf` (`instala_split_pro`, `grants_app_access: false`), `plano_completo_central_split_pro` (`app_central_split_pro`, `grants_app_access: true`), `order_bump_ferramentas` (`ferramentas_tecnico_moderno`, `grants_app_access: false`) e `order_bump_kit_atendimento` (`active: false`).
- **Seeds verificados:** `manufacturers: 7`, `official_references: 24`, `technical_references: 8` (`approved: 0`, `with_specs: 0`).

### 3.2. Homologação Real dos 7 Perfis Sintéticos (`scripts/seed-homologation-users.mjs`)
- As 7 contas sintéticas `@splitpro-homolog.local` foram provisionadas com credenciais armazenadas exclusivamente fora do Git (`0600`), sem tocar em usuários reais.
- Ajuste no script de teste: corrigido nome da coluna `customers.full_name` → `customers.name` e adicionada asserção explícita de erro RLS **`42501`**.
- **Todas as 8 etapas ao vivo aprovadas:**
  1. Listagem inicial sem interferir em usuários reais.
  2. Provisionamento das 7 contas sintéticas.
  3. Login real dos 7 perfis usando `sb_publishable_...` via header `apikey`.
  4. 8 `technical_references` pendentes ocultas dos 5 perfis de cliente e visíveis para `specialist_reviewer`.
  5. Tentativas de autoelevação em `profiles` e autoconcessão em `entitlements` bloqueadas e confirmadas por reconsulta autoritativa via `adminClient`.
  6. SoD em PostgreSQL: `admin` bloqueado ao tentar aprovar `inst-lg-dual-inverter` (status permaneceu `Fonte documental identificada`).
  7. RPC `user_has_entitlement` coerente em todos os perfis; `customers.insert` bloqueado com **RLS `42501`** para `noLic`, `basic`, `revoked` e `bump`.
  8. Isolamento cruzado (`Customer A` vs `Customer B`), concessão temporária, revogação imediata (RLS `42501` logo após revogar) e limpeza dos registros de teste aprovados.

### 3.3. Vercel Preview (`30597f3c344940a97c1320f95fcb81b38b2faf4f`)
- **Variáveis Preview (`target: ["preview"]`, sem alterar Production):** `VITE_SUPABASE_URL`, `VITE_SUPABASE_PUBLISHABLE_KEY`, `SUPABASE_URL` e `SUPABASE_SECRET_KEY` (`sensitive`).
- **Correção ESM (`30597f3`):** `tsconfig.server.json` configurado para `NodeNext` com extensões `.js` explícitas nos imports relativos de `api/` e `server/`, eliminando `HTTP 500` na função serverless (`TS errors count: 0`).
- **Proteção SSO preservada:** URL direta do Preview retorna `302`; Shareable Link de 24h retorna `200`. Produção (`https://miniapp-vert-eight.vercel.app/`, `origin/main` = `dbeb76fdc10dc1da5e19ce45709fd68ea7e50dce`) permaneceu intacta (`HTTP 200`, título `Diagnóstico Split Pro — Guia Rápido de Campo`).
- **Matriz real de APIs no Preview:**
  - Sem token: `GET /api/me/access`, `/api/content/approved`, `/api/admin/access`, `/api/admin/technical-review` → **`401`** (zero `500`/`503`).
  - `GET /api/me/access`: `noLic` → `pending_purchase`, `basic` → `basic_plan_only`, `full` → `active`, `revoked` → `revoked`, `bump` → `order_bump_only`, `admin` → `role=admin`, `specialist` → `role=specialist_reviewer`.
  - `GET /api/content/approved`: `full` → **`200` (`installations: []`)**; `noLic`, `basic`, `revoked` → **`403`**.
  - `GET /api/admin/access` (SoD): `admin` → **`200`**; `full` e `specialist` → **`403`**.
  - `GET/POST /api/admin/technical-review` (SoD): `specialist` GET → **`200` (43 itens pendentes)**; `full` GET → **`403`**; `admin` POST `newStatus: "Aprovado"` → **`403`**.

### 3.4. O Que Ainda Aguarda Etapas Seguintes
- **Etapa 3 (Kiwify):** IDs reais de produtos/ofertas, `KIWIFY_WEBHOOK_TOKEN` e disparo controlado de **Testar Webhook** (nota: SSO da Vercel bloqueia chamadas externas de webhook no Preview; o recebimento externo direto pela Kiwify ocorrerá no endpoint de Produção quando autorizado).
- **Etapa 4 (Admin real & revisão técnica):** promoção do e-mail real do proprietário para `admin` e revisão humana especializada dos itens pendentes.
- **Etapa 5 (Produção):** configuração das variáveis em `Production` na Vercel e merge autorizado de `feat/central-split-pro-3.0` → `main`.
- **Observação menor de otimização futura:** após login no frontend, `GET /api/me/access` é chamado 3 vezes em sequência; todas retornam `200`, sem erro funcional.

---

## 4. Verificação E2E Headless (`vite preview` + Preview ao vivo no Playwright)

### 4.1. Build local (`vite preview` + Playwright)
- `GET /manifest.json` → `name: "Central Split Pro"`, `short_name: "Split Pro"` ✅
- `GET /sw.js` → contém `central-split-pro-shell-v3.0.0`, `CLEAR_PRIVATE_CACHES` e exclusão de `supabase.co` ✅
- Viewports `390×844` e `1280×800`: sem overflow horizontal, `console_errors: []`, `page_errors: []`, bloqueio fail-closed visível ✅

### 4.2. Preview Vercel ao vivo (`390×844`, 7 perfis sintéticos)
- Preflight CORS real em `https://qlowgmipqqtanbmddaaw.supabase.co/auth/v1/token?grant_type=password` confirmado via `curl` (`HTTP/2 200`, `access-control-allow-origin: *`, `access-control-allow-headers: apikey,authorization,content-type,x-client-info`).
- **Nota de ambiente de sandbox:** no Chromium headless da VM, o proxy TLS local resolve `supabase.co` para endereço privado, acionando a política *Local Network Access* (`ERR_CERT_AUTHORITY_INVALID` / `CORS local address space`). O transporte das requisições para `supabase.co` foi encaminhado pela pilha TLS do sistema no script Playwright mantendo 100% reais o bundle Vercel, o Supabase Auth e as APIs `/api/*` da Vercel.
- **Resultado dos 7 logins (`POST /auth/v1/token -> 200`, `GET /api/me/access -> 200`, `overflow: false`, `page_errors: []`):**
  - `completo`: dashboard `Central Split Pro v3.0.0 · Ferramentas de Campo` ✅
  - `basico`: tela `Seu plano é o Plano Básico (PDF)` (sem acesso ao app completo nem Diagnóstico 5.0) ✅
  - `orderbump`: tela `Order Bump Licenciado — Ferramentas do Técnico Moderno` ✅
  - `sem-licenca`: tela `Acesso pendente de liberação` ✅
  - `revogado`: tela `Acesso revogado` ✅
  - `admin`: dashboard liberado com acesso administrativo server-side ✅
  - `especialista`: dashboard liberado com acesso exclusivo de revisão técnica server-side ✅


