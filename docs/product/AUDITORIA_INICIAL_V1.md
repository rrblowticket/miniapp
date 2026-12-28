# Auditoria Inicial — Diagnóstico Split Pro (v1.0 → 2.0)

- **Data da auditoria:** 2026-12-28
- **Repositório:** `rrblowticket/miniapp`
- **Versão de produção (intacta):** `main` (`12e0dc6`) — tag de backup **`v1.0-prod-backup`**
- **Branch de desenvolvimento 2.0:** `feat/split-pro-2.0`
- **URL de produção atual:** https://miniapp-vert-eight.vercel.app/

## 1. Estrutura e Stack Atual

- **Framework:** React `19.1.0` + TypeScript `5.8.3` + Vite `6.3.5`
- **Estilização:** Tailwind CSS `4.1.7` (`@tailwindcss/vite`)
- **Ícones:** `lucide-react` `0.511.0`
- **Hospedagem:** Vercel (`vercel.json` com rewrite SPA e headers de PWA)
- **Backend / Auth / DB:** inexistente (100% client-side com `localStorage`)

### Mapeamento de arquivos v1.0

| Camada | Arquivos |
| --- | --- |
| Configuração | `package.json`, `vite.config.ts`, `tsconfig*.json`, `vercel.json`, `index.html`, `.gitignore` |
| PWA | `public/manifest.json`, `public/sw.js`, `public/icon.svg`, `public/icon-192.png`, `public/icon-512.png` |
| Core | `src/main.tsx`, `src/App.tsx`, `src/index.css`, `src/types.ts`, `src/vite-env.d.ts` |
| Hooks | `src/hooks/useLocalStorage.ts` |
| Componentes | `Header.tsx`, `BottomNav.tsx`, `UrgencyBadge.tsx`, `DiagnosticsTab.tsx`, `DiagnosticDetail.tsx`, `ErrorCodesTab.tsx`, `CalculatorsTab.tsx`, `SavedTab.tsx` |
| Dados | `src/data/diagnosticos.ts` (12 itens), `src/data/codigosErro.ts` (36 itens) |

## 2. Inventário dos 12 Diagnósticos Atuais (`src/data/diagnosticos.ts`)

| ID | Categoria | Urgência v1 | Situação na revisão 2.0 |
| --- | --- | --- | --- |
| `evap-suja-nao-gela` | Não Gela | Média | Refatorar (remover delta T universal `8–12 °C` sem ressalva de modelo) |
| `capacitor-compressor-nao-parte` | Não Gela | Alta | **Risco elétrico** — restringir/reformular (envolve descarga de capacitor e bobinas) |
| `evap-nao-liga-display-apagado` | Não Liga | Alta | **Risco elétrico** — restringir/reformular (envolve fusível, varistor, fonte chaveada) |
| `controle-nao-responde` | Não Liga | Baixa | Baixo risco — manter e estruturar com referências |
| `pingando-agua-interno` | Pingando/Gelo | Média | Baixo risco — manter e expandir com ilustração de drenagem |
| `congelamento-serpentina-evap` | Pingando/Gelo | Alta | Refatorar (separar inspeção visual de testes elétricos/pressão) |
| `gelo-linha-liquido-externa` | Pingando/Gelo | Alta | **Risco pressão/fluido** — restringir `500 microns` e pressurização N₂ até revisão |
| `disjuntor-desarmando` | Desarmando | Alta | **Risco elétrico** — encaminhar para profissional habilitado NR-10 |
| `compressor-desarma-termico` | Desarmando | Alta | Refatorar (remover conclusões sem medição referenciada por modelo) |
| `inverter-erro-comunicacao` | Inverter | Alta | **Risco elétrico** — remover faixa universal `10–60 V` / `0–24 V` e vincular à doc. LG/fabricante |
| `inverter-nao-acelera-modulo-ipm` | Inverter | Alta | **Alto risco elétrico** — remover `300–320 V DC`, teste IPM e U-V-W da área pública sem revisão |
| `inverter-sensor-ntc-deriva` | Inverter | Média | Refatorar (remover faixa genérica `5k–20k Ω` / `5 V DC` sem curva por modelo) |

## 3. Auditoria dos 36 Códigos de Erro (`src/data/codigosErro.ts`)

- **Total:** 36 registros (6 por fabricante: LG, Samsung, Midea, Gree, Daikin, Elgin).
- **Falhas identificadas:**
  - Nenhum registro possui campo de **linha/modelo aplicável** (risco de extrapolação indevida para toda a marca).
  - Nenhum registro possui **fonte oficial**, **versão**, **data da consulta** ou **status de revisão**.
  - Alguns códigos citam valores numéricos genéricos (ex.: `10 kΩ a 25 °C`) sem referência documental específica do modelo.

## 4. Auditoria das Calculadoras (`src/components/CalculatorsTab.tsx`)

- **Calculadora de BTUs:** usa regra simplificada (`600` / `800` BTU/m²). Deve ser mantida apenas como **estimativa preliminar** com metodologia e limitações explícitas (pé-direito, isolamento, vidros, carga térmica real).
- **Tabela elétrica (`ELECTRICAL_TABLE`):** contém valores genéricos de disjuntor (`10 A`, `16 A`, `25–32 A`) e bitola (`2,5 mm²`, `4,0 mm²`, `6,0 mm²`). **Deve ser removida da versão pública 2.0**, conforme diretriz de segurança.

## 5. Persistência, PWA e Interface

- **Persistência atual:** `useLocalStorage` salva `dsp:saved-diagnostics` e `dsp:checklist-progress`. Funciona bem localmente, mas não possui exportação/restauração, histórico de acessos, anotações nem IndexedDB.
- **PWA:** `manifest.json`, `sw.js` e ícones PNG/SVG existem e estão registrados em produção (`import.meta.env.PROD`). Porém ainda **não há** aviso de nova versão disponível (`sw` update prompt), cache versionado da base nem teste automatizado de modo offline real.
- **UI/UX:** v1.0 utiliza 4 abas fixas (`Diagnósticos`, `Códigos`, `Calculadoras`, `Salvos`) em `max-w-md`. Na 2.0, evoluir para paleta `#091D30` / `#163249` / `#0EA5E9` / `#38BDF8`, modo claro/escuro, sidebar no desktop e navegação inferior no mobile, cobrindo as 8 telas previstas.

## 6. Pendências para Revisão Técnica Especializada

- Nenhum registro atual possui **revisão por profissional habilitado (técnico/engenheiro)**.
- Todos os registros da v1.0 devem entrar na v2.0 com status **`PENDENTE DE REVISÃO TÉCNICA`** ou **`RASCUNHO`**, nunca como `APROVADO PARA PUBLICAÇÃO` fictício.
- Conteúdos envolvendo eletricidade, capacitores, barramento DC/IPM, pressão, fluidos refrigerantes ou trabalho em altura serão mantidos em área interna de preparação (`docs/technical-review/`) até aprovação real.
