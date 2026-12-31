# RELATÓRIO DE TESTES E AUDITORIA — CENTRAL SPLIT PRO 3.0 (v3.1 Homologação)

**Data:** 2026-12-31  
**Branch testada:** `feat/central-split-pro-3.0`  
**Ambiente:** Local isolado (Node.js + Vitest + ESLint + TypeScript + Vite Preview + Playwright Chromium headless)

---

## 1. Resumo Executivo

| Verificação | Comando / Ferramenta | Resultado | Observações |
| --- | --- | --- | --- |
| Auditoria da base técnica | `npm run audit-kb` | **APROVADO** | 24 referências oficiais; 21 fichas (14 públicas / 7 servidor); 36 códigos (8 públicos / 28 servidor); 8 instalações (0 públicas / 8 servidor); 0 erros, 0 vazamentos |
| Lint (frontend + backend) | `npm run lint` | **APROVADO** | `eslint .` — 0 erros, 0 avisos |
| Tipagem TypeScript (`src/`, `api/`, `server/`) | `tsc -b` (em `npm run build`) | **APROVADO** | Strict mode ativo em `tsconfig.app.json`, `tsconfig.node.json` e `tsconfig.server.json` |
| Build de produção | `vite build` | **APROVADO** | `dist/assets/index-CmF9mtUe.js` (`754.55 kB`, gzip `201.88 kB`), `index-BkXVL_cc.css` (`37.21 kB`, gzip `7.74 kB`) — aviso informativo de chunk > 500 kB |
| Testes automatizados | `npm test` (`vitest run`) | **APROVADO** | **6 arquivos, 50 testes aprovados** (890 ms) |
| Vulnerabilidades npm | `npm audit` | **APROVADO** | `0 vulnerabilities` |
| Auditoria de bundle e vazamentos | `server/__tests__/bundle-and-catalog-security.test.ts` | **APROVADO** | Varredura de todos os 43 IDs pendentes, `SUPABASE_SECRET_KEY`, regex `/sb_secret_[A-Za-z0-9_-]{8,}/`, `SUPABASE_SERVICE_ROLE_KEY`, `KIWIFY_WEBHOOK_TOKEN`, `InMemoryCommerceRepository`, `ReviewAdminPage` e `pendingCatalog` em `dist/assets/*.js` |
| E2E mobile e desktop | Playwright (`390×844` e `1280×800`) | **APROVADO** | 0 erros de console/página, 0 overflow horizontal, `manifest.json` (`Central Split Pro`) e `sw.js` v3.0.0 validados, bloqueio fail-closed visível (executado na etapa v3.1 anterior) |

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

## 3. Diagnóstico ao Vivo no Supabase e O Que Ainda Aguarda Execução

- **Validado localmente com fixtures isoladas (`server/__tests__/helpers/inMemoryCommerceRepository.ts`):** webhook Kiwify (11 cenários), matriz dos 7 perfis, regras de SoD, auditoria do painel administrativo e revisão técnica.
- **Migrações aplicadas e auditadas ao vivo em `qlowgmipqqtanbmddaaw` (`central-split-pro`, `sa-east-1`, `ACTIVE_HEALTHY`, Postgres `17.12.0.012`) via `POST /v1/projects/qlowgmipqqtanbmddaaw/database/migrations`:**
  - `20261231133626` — `20261228_init_split_pro_v2` ✅
  - `20261231133628` — `20261230_central_split_pro_v3` ✅
  - `20261231133631` — `20261231_homologation_v3_1` ✅
  - **23 tabelas em `public`**, todas com `rowsecurity: true` (**33 políticas RLS** no total).
  - **Produtos alinhados (`kiwify_product_id = null`):** `plano_basico_pdf` (`instala_split_pro`, `grants_app_access: false`), `plano_completo_central_split_pro` (`app_central_split_pro`, `grants_app_access: true`), `order_bump_ferramentas` (`ferramentas_tecnico_moderno`, `grants_app_access: false`) e `order_bump_kit_atendimento` (`active: false`).
  - **Seeds verificados:** `manufacturers: 7`, `official_references: 24`, `technical_references: 8` (`approved: 0`, `with_specs: 0`).
- **Aguardando credenciais / ação externa para concluir os testes de runtime ao vivo:**
  - Teste do proxy `http_secret` pelo header `apikey`, criação das 7 contas exclusivamente sintéticas (`@splitpro-homolog.local`) e validação real de RLS, bloqueio de autoelevação com reconsulta, SoD, isolamento cruzado e concessão/revogação ao vivo (`scripts/seed-homologation-users.mjs`; aguarda `SUPABASE_PUBLISHABLE_KEY` e `SUPABASE_SECRET_KEY`);
  - Configuração manual das 4 variáveis no painel da Vercel (Target `Preview`, branch `feat/central-split-pro-3.0`);
  - Geração do Shareable Link de 24h na Vercel (`scripts/configure-vercel-preview.mjs`; aguarda `VERCEL_TOKEN`);
  - Recebimento real de webhook enviado pelo painel da Kiwify (aguarda IDs reais e `KIWIFY_WEBHOOK_TOKEN`);
  - Compra/reembolso real (não executado por regra obrigatória).

---

## 4. Verificação E2E Headless (`vite preview` + Playwright)

- `GET /manifest.json` → `name: "Central Split Pro"`, `short_name: "Split Pro"` ✅
- `GET /sw.js` → contém `central-split-pro-shell-v3.0.0`, `CLEAR_PRIVATE_CACHES` e exclusão de `supabase.co` ✅
- Viewport **mobile `390×844`**: `scrollWidth: 390`, `clientWidth: 390`, `has_brand: true`, `has_fail_closed: true`, `overflow: false`, `console_errors: []`, `page_errors: []` ✅
- Viewport **desktop `1280×800`**: `scrollWidth: 1280`, `clientWidth: 1280`, `has_brand: true`, `has_fail_closed: true`, `overflow: false`, `console_errors: []`, `page_errors: []` ✅

