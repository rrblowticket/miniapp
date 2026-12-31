# PENDÊNCIAS DE REVISÃO TÉCNICA — CENTRAL SPLIT PRO 3.0

Todos os itens abaixo permanecem **bloqueados ou indisponíveis** na área comercial até revisão e aprovação formal por profissional habilitado (CREA/CFT) autenticado.

## 1. Módulo de Instalação (8 registros — 0 aprovados)

Nenhum registro exibe bitolas de tubulação, espessura, torque, disjuntor, carga de refrigerante ou pressão até validação real no manual oficial correspondente. Mensagem exibida: *"Especificação não disponível. Consulte o manual oficial do modelo."*

| ID | Fabricante | Linha / Modelo | Status atual |
| --- | --- | --- | --- |
| `inst-lg-dual-inverter` | LG | Dual Inverter | Fonte documental identificada |
| `inst-samsung-windfree` | Samsung | WindFree / Digital Inverter | Fonte documental identificada |
| `inst-midea-liva-12k` | Midea | Liva Inverter (42VFCA12M5 / 38VFCA12M5) | Pendente de revisão técnica |
| `inst-midea-xtremesave-30k` | Midea | Xtreme Save (30k Q/F) | Pendente de revisão técnica |
| `inst-gree-gtop-gclassic` | Gree | G-Top / G-Classic | Fonte documental identificada |
| `inst-daikin-fths-atxn` | Daikin | Exclusive / ATXN-L | Fonte documental identificada |
| `inst-elgin-eco-inverter-3` | Elgin | Eco Inverter III (Rev. H) | Pendente de revisão técnica |
| `inst-elgin-eco-inverter-2-30k` | Elgin | Eco Inverter II Wi-Fi 30k | Pendente de revisão técnica |

## 2. Base de Diagnósticos (21 fichas)

- **14 fichas** com status `DOCUMENTADO` e `bloqueadoOperacional: false`: liberadas para consulta segura.
- **7 fichas** com status `PENDENTE DE REVISÃO TÉCNICA` (sendo **6** com `bloqueadoOperacional: true`): **filtradas e ocultas** da área comercial do cliente via `getAuthorizedCommercialCards()`.

## 3. Códigos de Falhas (36 códigos)

- **8 códigos** com status `DOCUMENTADO`: liberados para consulta.
- **28 códigos** com status `PENDENTE DE REVISÃO TÉCNICA`: **filtrados e ocultos** da área comercial via `getAuthorizedCommercialErrorCodes()`.

## 4. Ação Necessária do Especialista

1. Confirmar cada ficha técnica de instalação com modelo exato da etiqueta, edição do manual e página consultada.
2. Revisar os 7 diagnósticos e 28 códigos pendentes, com atenção especial a divergências intra-marca (ex.: **Elgin E1** e **Midea P0/P4**).
3. Validar ressalvas de segurança elétrica (NR-10, incluindo transição Portaria MTE nº 737/2026 com vigência em 01/06/2027), trabalho em altura (NR-35) e ABNT NBR 5410 / NBR 16401.
