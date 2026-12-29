# AUDITORIA_SPLIT_PRO_V2.md

- **Data:** 2026-12-28
- **Repositório:** `rrblowticket/miniapp` (`PUBLIC`)
- **Branch de trabalho:** `feat/split-pro-2.0`
- **Commit auditado (base):** `5073ab2e16be1fae57a3167c4f0a23170004809a`
- **Produção intacta:** `main` (`12e0dc6`) — tag **`v1.0-prod-backup`**
- **Vulnerabilidades (`npm audit --omit=dev`):** **0**

## 1. Achados Críticos de Segurança e Arquitetura (Base `5073ab2`)

| ID | Achado | Severidade | Mitigação aplicada / planejada |
| --- | --- | --- | --- |
| SEC-01 | Painel de revisão (`ReviewAdminPage`) acessível sem autenticação real de servidor | **Alta** | Adicionada camada de autorização fail-closed (`src/services/supabase.ts` + `src/config/featureFlags.ts`) + schema Supabase Auth/RLS com 5 perfis (`supabase/migrations/`). Sem credenciais configuradas, o painel opera **exclusivamente** em modo local de preparação/exportação, sem conceder aprovações. |
| SEC-02 | Base de conhecimento em repositório GitHub `PUBLIC` e embarcada no bundle JS | **Alta** | Documentado risco de histórico Git público (**sem** alterar visibilidade ou reescrever histórico sem autorização). Estruturada migração para PostgreSQL/Supabase com separação entre catálogo público seguro e registros privados/restritos. |
| SEC-03 | Proteção de fichas restritas baseada apenas em filtro de interface (`bloqueadoOperacional`) | **Alta** | Reforçada com políticas RLS no schema Supabase (`status_revisao = 'APROVADO PARA PUBLICAÇÃO'` ou `risco <> 'Alto'` para leitura pública) e trava `TECHNICAL_APPROVAL_REQUIRED=true`. |
| SEC-04 | Migração incompleta de chaves legadas (`dsp:saved-diagnostics`, `dsp:checklist-progress`) | **Média** | Corrigida em `src/services/storage.ts` para ler e preservar dados legados sem sobrescrever/descartar registros válidos. |
| SEC-05 | Busca sem normalização de acentos e sem sinônimos populares | **Baixa** | Implementada normalização `NFD` e dicionário de sinônimos em `src/utils/calculations.ts`. |
| SEC-06 | Faltavam status intermediários (`EM REVISÃO`, `CORREÇÃO SOLICITADA`) e exportação imprimível no painel de revisão | **Média** | Expandido para os 8 status oficiais e adicionada exportação em Markdown, JSON e visualização imprimível (`window.print()`). |

## 2. Auditoria do Histórico Público do Git

- Commits existentes: `5e46a83`, `12e0dc6` (`main` / `v1.0-prod-backup`), `4a61a82`, `0451121`, `5073ab2` (`feat/split-pro-2.0`).
- **Atenção:** remover arquivos em um novo commit **não** apaga commits anteriores do histórico público do GitHub. Recomenda-se, **somente com autorização expressa do proprietário**, tornar o repositório privado antes da comercialização e/ou migrar conteúdos privados para o banco Supabase.
- Nenhuma credencial, token ou chave privada foi encontrada no código-fonte.

## 3. Funcionalidades Atuais Preservadas

- Template modular (`src/config/app.config.ts`) com tema claro/escuro e escala de fonte.
- 8 telas responsivas (sidebar no desktop + bottom nav no mobile).
- 21 fichas originais rastreáveis + 36 códigos de falha + 24 referências oficiais + 8 ilustrações SVG originais.
- Ferramentas (estimativa preliminar de BTUs, calculadora de orçamento, fichas de atendimento).
- PWA (manifest, service worker versionado `split-pro-public-v2.1.0`, aviso de atualização, IndexedDB, backup/restauração JSON).
- Verificações automatizadas (`audit-kb`, `eslint`, `vitest`, `tsc -b && vite build`).

## 4. Bloqueios Externos Registrados

- **Credenciais Supabase:** ausentes no ambiente. Migrations SQL, políticas RLS, tipos, `.env.example` e adapter client-side foram criados; a conexão real ao backend **não** foi testada.
- **Revisão técnica especializada:** nenhum profissional habilitado (NR-10/NR-35/climatização) assinou revisão ainda. `APROVADO PARA PUBLICAÇÃO` permanece com **0 registros**.
- **Infraestrutura comercial (Hotmart/Meta Pixel):** desativada por padrão (`COMMERCIAL_ENABLED=false`, `CHECKOUT_ENABLED=false`).
