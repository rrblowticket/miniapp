# TEMPLATE_MASTER_LTF.md — LTF E-book App Engine

Arquitetura reutilizável para a fábrica de **E-book Apps PWA** da Low Ticket Factory.

## 1. Separação em Dois Níveis

### Núcleo Reutilizável (NÃO depende do nicho)

| Camada | Arquivos | Responsabilidade |
| --- | --- | --- |
| Shell & Navegação | `src/components/AppShell.tsx`, `src/components/StatusBadges.tsx`, `src/components/PwaUpdateBanner.tsx` | Layout mobile-first (bottom nav) + sidebar desktop, temas claro/escuro, avisos de atualização SW |
| Persistência Offline | `src/services/storage.ts`, `public/sw.js`, `src/hooks/usePwaInstall.ts` | IndexedDB nativo, migração legada, backup/restauração JSON validada, instalação PWA |
| Segurança & Auth | `src/services/supabase.ts`, `src/config/featureFlags.ts`, `supabase/migrations/` | RBAC (5 perfis), RLS, fail-closed, travas comerciais desligadas por padrão |
| Motor de Revisão | `src/pages/ReviewAdminPage.tsx` | 8 status oficiais, filtros combináveis, KPIs, exportação `.MD`/`.JSON`/impressão |
| Comercial (Gated) | `src/services/commercial.ts` | Captura UTM e placeholder Hotmart bloqueados por `COMMERCIAL_ENABLED=false` |
| Qualidade | `scripts/audit-kb.mjs`, `eslint.config.js`, `src/__tests__/app.test.ts` | Auditoria da base, ESLint, testes unitários/integração |

### Camada Específica do Produto (substituir para cada novo nicho)

| Camada | Arquivos | Exemplo (Split Pro) |
| --- | --- | --- |
| Configuração | `src/config/app.config.ts` | Nome, paleta, tipografia, headline, categorias e navegação |
| Base de Conhecimento | `src/data/` (`diagnostics`, `error-codes`, `manufacturers`, `models`, `references`, `glossary`) | 21 fichas, 36 códigos, 24 fontes oficiais |
| Ilustrações | `src/components/illustrations/` | 8 diagramas SVG originais de climatização |
| Regras & Ferramentas | `src/utils/calculations.ts`, `src/pages/ToolsPage.tsx` | Estimativa preliminar de BTUs, orçamento, ficha de atendimento |

## 2. Como Criar um Novo E-book App a Partir Deste Engine

1. Duplicar a base (somente quando autorizado — **não** criar novo repositório nesta etapa).
2. Atualizar `src/config/app.config.ts` (identidade, paleta, categorias, textos).
3. Substituir os datasets em `src/data/` mantendo o contrato de `src/types/knowledge.ts`.
4. Trocar as ilustrações em `src/components/illustrations/`.
5. Ajustar ou substituir as ferramentas em `src/pages/ToolsPage.tsx`.
6. Atualizar `public/manifest.json` e ícones em `public/`.
7. Executar `npm run audit-kb && npm run lint && npm run test && npm run build`.
