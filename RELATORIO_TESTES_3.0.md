# RELATÓRIO DE TESTES E AUDITORIA — CENTRAL SPLIT PRO 3.0

**Data:** 2026-12-30  
**Branch testada:** `feat/central-split-pro-3.0`  
**Ambiente:** Local isolado (Node.js + Vitest + ESLint + TypeScript + Vite Preview + Playwright Chromium headless)

---

## 1. Resumo Executivo

| Verificação | Comando / Ferramenta | Resultado | Observações |
| --- | --- | --- | --- |
| Auditoria da base técnica | `npm run audit-kb` | **APROVADO** | 24 referências, 21 fichas, 36 códigos, 8 instalações; 0 erros de integridade ou aprovação artificial |
| Lint (frontend + backend) | `npm run lint` | **APROVADO** | `eslint .` — 0 erros, 0 avisos |
| Tipagem TypeScript (`src/`, `api/`, `server/`) | `tsc -b` (em `npm run build`) | **APROVADO** | Strict mode ativo em `tsconfig.app.json`, `tsconfig.node.json` e `tsconfig.server.json` |
| Build de produção | `vite build` | **APROVADO** | 1.719 módulos; `dist/assets/index-DQhgzzvR.js` (`793.99 kB`, gzip `209.19 kB`) — aviso informativo de chunk > 500 kB (code-splitting sugerido como melhoria futura) |
| Testes automatizados | `npm test` (`vitest run`) | **APROVADO** | **5 arquivos, 42 testes aprovados** (692 ms) |
| Vulnerabilidades npm | `npm audit` | **APROVADO** | `0 vulnerabilities` |
| Auditoria de segredos no bundle | `grep` em `dist/` | **APROVADO** | Nenhuma ocorrência de `SUPABASE_SERVICE_ROLE_KEY`, `KIWIFY_WEBHOOK_TOKEN` ou `createSupabaseServiceClient` |
| E2E mobile e desktop | Playwright (`390×844` e `1280×800`) | **APROVADO** | Sem erros de console/página, sem overflow horizontal, `manifest.json` e `sw.js` v3 validados, bloqueio fail-closed visível |

---

## 2. Cobertura dos Testes Automatizados (42 testes)

### `src/__tests__/app.test.ts` (14 testes)
- Cálculo preliminar de BTUs (manhã, tarde, acima de 30k), orçamento simples, busca com acentos/sinônimos, travas comerciais padrão, RBAC fail-closed, ausência de aprovações fictícias, integridade de referências e validação de backup JSON.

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

### `server/__tests__/kiwify-webhook.test.ts` (9 testes — 10 cenários)
1. Vetor oficial de teste HMAC-SHA1 da documentação Kiwify (`bf18f352a4f981b91dfa3f6d8742a81080ab8c86`).
2. Rejeição de assinatura inválida/ausente (`401`).
3. Compra aprovada libera acesso e reenvio duplicado é idempotente (`duplicate: true`).
4. Reembolso simulado (`order_refunded`) revoga acesso daquela compra.
5. Chargeback (`chargeback`) revoga imediatamente mesmo com `customer_access.has_access: true`.
6. Eventos fora de ordem (`order_refunded` antes de `order_approved`) impedem reativação indevida.
7. Comprador com múltiplas compras.
8. Reembolso de uma compra preserva outra compra válida ativa.
9. Oferta desconhecida (`unmapped_offer`) e Plano Básico PDF (`basic_plan_only`) não liberam o app pago.
10. E-mail diferente do comprador permanece sem acesso (`pending_purchase`).

### `server/__tests__/security-access.test.ts` (5 testes)
- Negação de acesso para e-mail não verificado ou sem compra.
- Bloqueio `403` para cliente comum tentando conceder/revogar acesso ou aprovar revisão técnica.
- Concessão/revogação manual somente por `admin` com justificativa obrigatória (≥ 10 chars) e trilha em `audit_logs`.
- Revisão técnica permitida por `specialist_reviewer` com gravação de auditoria.
- Rate limiting sliding-window (`429`).

---

## 3. O Que Foi Simulado vs. O Que Aguarda Infraestrutura Real

- **Validado com fixtures isoladas (`InMemoryCommerceRepository`):** todos os fluxos de webhook Kiwify, cálculo de acesso, painel administrativo e revisão técnica.
- **Não testado ao vivo (bloqueado por ausência de credenciais externas neste ambiente):**
  - Login OTP/Magic Link real via servidor Supabase Auth;
  - Aplicação das migrations SQL v2/v3 e políticas RLS em instância PostgreSQL real;
  - Recebimento real de webhook enviado pelo painel da Kiwify (**Testar Webhook**);
  - Compra/reembolso real (não executado por regra obrigatória).

---

## 4. Verificação E2E Headless (`vite preview` + Playwright)

- `GET /manifest.json` → `name: "Central Split Pro"`, `short_name: "Split Pro"` ✅
- `GET /sw.js` → contém `central-split-pro-shell-v3.0.0`, `CLEAR_PRIVATE_CACHES` e exclusão de `supabase.co` ✅
- Viewport **mobile `390×844`**: `scrollWidth: 390`, `clientWidth: 390`, sem overflow, tela fail-closed exibida corretamente, 0 erros de console/página ✅
- Viewport **desktop `1280×800`**: `scrollWidth: 1280`, `clientWidth: 1280`, sem overflow, tela fail-closed exibida corretamente, 0 erros de console/página ✅
