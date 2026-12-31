# PENDÊNCIAS DE REVISÃO TÉCNICA — CENTRAL SPLIT PRO 3.0

Todos os **43 itens pendentes** abaixo (8 instalações + 7 fichas de diagnóstico + 28 códigos de falhas) estão **fisicamente isolados no servidor** em `server/data/pendingCatalog.ts` — **não** integram o bundle frontend (`dist/`), o cache público do Service Worker nem buscas públicas — e são acessíveis somente via `/api/admin/technical-review` (ou `/api/content/approved` após aprovação humana por `specialist_reviewer` autenticado).

## 1. Módulo de Instalação (8 registros — 0 aprovados)

Nenhum registro exibe bitolas de tubulação, espessura, torque, disjuntor, carga de refrigerante ou pressão até validação real no manual oficial correspondente. `APPROVED_INSTALLATION_RECORDS` no frontend permanece vazio (`[]`). Mensagem exibida: *"Especificação não disponível. Consulte o manual oficial do modelo."*

| ID | Fabricante | Linha / Modelo | Status atual |
| --- | --- | --- | --- |
| `inst-lg-dual-inverter` | LG | Dual Inverter | Fonte documental identificada |
| `inst-samsung-windfree` | Samsung | WindFree / Digital Inverter | Fonte documental identificada |
| `inst-midea-liva-12k` | Midea | Liva Inverter (42VFCA12M5 / 38VFCA12M5) | Pendente de revisão |
| `inst-midea-xtremesave-30k` | Midea | Xtreme Save (30k Q/F) | Pendente de revisão |
| `inst-gree-gtop-gclassic` | Gree | G-Top / G-Classic | Fonte documental identificada |
| `inst-daikin-fths-atxn` | Daikin | Exclusive / ATXN-L | Fonte documental identificada |
| `inst-elgin-eco-inverter-3` | Elgin | Eco Inverter III (Rev. H) | Pendente de revisão |
| `inst-elgin-eco-inverter-2-30k` | Elgin | Eco Inverter II Wi-Fi 30k | Pendente de revisão |

## 2. Base de Diagnósticos (21 fichas)

- **14 fichas** com status `DOCUMENTADO` e `bloqueadoOperacional: false`: mantidas em `src/data/diagnostics/index.ts` para consulta segura.
- **7 fichas** pendentes/restritas (sendo **6** com `bloqueadoOperacional: true`): **isoladas exclusivamente no servidor** em `server/data/pendingCatalog.ts` e ausentes do bundle público.

## 3. Códigos de Falhas (36 códigos)

- **8 códigos** com status `DOCUMENTADO`: mantidos em `src/data/error-codes/index.ts` para consulta segura.
- **28 códigos** pendentes: **isolados exclusivamente no servidor** em `server/data/pendingCatalog.ts` e ausentes do bundle público.

## 4. Ação Necessária do Especialista

1. Confirmar cada ficha técnica de instalação com modelo exato da etiqueta, edição do manual e página consultada.
2. Revisar os 7 diagnósticos e 28 códigos pendentes, com atenção especial a divergências intra-marca (ex.: **Elgin E1** e **Midea P0/P4**).
3. Validar ressalvas de segurança elétrica (NR-10, incluindo transição Portaria MTE nº 737/2026 com vigência em 01/06/2027), trabalho em altura (NR-35) e ABNT NBR 5410 / NBR 16401.
