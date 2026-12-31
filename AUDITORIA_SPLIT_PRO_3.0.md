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
