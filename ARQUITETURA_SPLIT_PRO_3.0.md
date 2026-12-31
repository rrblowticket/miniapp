# ARQUITETURA — CENTRAL SPLIT PRO 3.0

## 1. Visão Geral

A Central Split Pro 3.0 evolui o aplicativo web progressivo (PWA) React 19 + TypeScript + Vite para uma central de campo com controle de acesso individual no servidor e integração preparada para Kiwify + Supabase.

- **Frontend (`src/`):** SPA mobile-first com navegação inferior de 5 abas (`Início`, `Consultas`, `Calcular`, `Serviços`, `Perfil`) e dashboard inicial com os 8 módulos principais.
- **Camada de Autenticação e Autorização (`src/context/AuthAccessContext.tsx`):** opera em modo **fail-closed**. Nenhum acesso pago é liberado apenas por `localStorage` ou cadastro de e-mail.
- **Backend Serverless (`api/` + `server/`):** funções Vercel Serverless isoladas fora de `src/`, garantindo que `SUPABASE_SECRET_KEY` (`sb_secret_...`) e `KIWIFY_WEBHOOK_TOKEN` nunca entrem no bundle público (`dist/`).
- **Banco de Dados e RLS (`supabase/migrations/`):** PostgreSQL com Row Level Security estrita por `user_id` e verificação de entitlement ativo.

## 2. Mapa de Rotas e Navegação

| Aba Inferior | Rotas agrupadas | Módulos acessíveis |
| --- | --- | --- |
| `Início` | `inicio` | Dashboard com busca global e 8 cards de módulos |
| `Consultas` | `diagnosticos`, `ficha`, `instalacao`, `codigos`, `checklists`, `biblioteca`, `salvos` | Diagnóstico (somente liberados), Instalação, Códigos (somente documentados), Checklists, Biblioteca, Favoritos |
| `Calcular` | `materiais`, `precificacao`, `ferramentas` | Lista de Materiais, Calculadora de Precificação (margem vs. markup), Carga Térmica preliminar (BTU) |
| `Serviços` | `orcamentos`, `atendimentos`, `volta-programada` | Gerador de Orçamento, Meus Atendimentos (5 status), Volta Programada |
| `Perfil` | `perfil`, `configuracoes`, `admin`, `revisao` | Sessão verificada, logout seguro, Preferências/Backup/PWA, Painel Admin (somente staff) |

## 3. Fluxo de Autorização (Fail-Closed)

1. Usuário autentica via Supabase Auth (e-mail verificado por OTP / link seguro).
2. Frontend chama `GET /api/me/access` enviando `Authorization: Bearer <jwt>`.
3. O servidor valida o JWT no Supabase Auth, verifica `email_confirmed_at`, consulta `profiles` e `entitlements` no banco e retorna o estado autoritativo:
   - `active`: libera os módulos do Plano Completo.
   - `basic_plan_only`: informa que a conta possui apenas o Plano Básico (PDF na área de membros da Kiwify).
   - `pending_purchase`: informa ausência de compra aprovada do Plano Completo.
   - `revoked`: exibe tela de acesso revogado e limpa caches privados.
4. Quando as variáveis do Supabase não estão presentes, o app exibe `AuthLoginScreen` em modo `backend_unconfigured` sem simular login.

## 4. Persistência Local e Proteção PWA

- Chaves no IndexedDB e `localStorage` são isoladas por usuário (`split-pro-v3:user:<userId>`), preservando migração não destrutiva das chaves legadas (`split-pro-v2:state`, `dsp:saved-diagnostics`, `dsp:checklist-progress`).
- `public/sw.js` (`central-split-pro-shell-v3.0.0`) exclui `/api/`, `/admin/`, requisições com `Authorization` e domínios `supabase.co`.
- No logout ou revogação, `purgePrivateLocalSessionData()` limpa `sessionStorage`, registros locais do usuário e envia `CLEAR_PRIVATE_CACHES` ao Service Worker.

## 5. Separação de Escopos (Core vs. Produto)

- Configurações específicas do produto (nome, paleta, 8 módulos, categorias, 5 abas) ficam centralizadas em `src/config/app.config.ts`.
- As regras de negócio financeiras (`src/utils/materials.ts`, `src/utils/pricing.ts`, `src/utils/quotation.ts`) são puras, testadas e independentes da camada visual.
