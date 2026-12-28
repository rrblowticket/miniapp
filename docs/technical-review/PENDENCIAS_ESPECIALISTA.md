# Lista de Pendências para Revisão Especializada

Documento preparado para envio a **profissional habilitado em climatização/refrigeração e segurança (NR-10 / NR-35)**.

- **Data de geração:** 2026-12-28
- **Status global:** **AGUARDANDO REVISÃO HUMANA** — nenhum item foi marcado como `APROVADO PARA PUBLICAÇÃO`.

## 1. Itens de Risco Alto / Restritos na Área Pública

Os itens abaixo estão **bloqueados para instrução operacional invasiva** na versão pública da 2.0 e exibem apenas identificação, coleta de observações, referência documental e encaminhamento seguro:

1. `diag-capacitor-compressor` — Condensadora ventila, mas compressor não parte (capacitor/bobinas).
   - *Pergunta ao especialista:* quais verificações seguras de pré-triagem podem ser exibidas antes de exigir profissional NR-10?
2. `diag-evap-nao-liga` — Evaporadora totalmente apagada (alimentação/fonte/fusível).
   - *Pergunta ao especialista:* confirmar alerta padrão de desenergização (NR-10) e critérios de encaminhamento.
3. `diag-gelo-linha-liquido` — Tubo fino congelando na condensadora (baixa carga / vazamento / fluido).
   - *Pergunta ao especialista:* validar distinção segura entre R-410A e R-32 e requisitos de recolhimento/estanqueidade sem liberar passo a passo invasivo para não habilitados.
4. `diag-disjuntor-desarmando` — Disjuntor desarmando (risco de curto-circuito / choque / incêndio).
   - *Pergunta ao especialista:* confirmar texto de bloqueio e recomendação de inspeção por eletricista qualificado (ABNT NBR 5410).
5. `diag-inverter-comunicacao` — Falha de comunicação interna/externa em Inverter.
   - *Pergunta ao especialista:* validar se a inspeção visual de aperto/identificação de cabos (desenergizado) está adequada por fabricante (LG `CH05`, Samsung `E101/E202`, Midea `E1`, Gree `E6`, Daikin `U4`).
6. `diag-inverter-ipm` — Proteção de módulo IPM / sobrecorrente em Inverter.
   - *Pergunta ao especialista:* manter 100% restrito a técnicos especializados devido ao barramento DC energizado/residual?
7. `diag-seguranca-nr10-nr35` — Avaliação de risco elétrico e trabalho em altura (condensadoras externas).
   - *Pergunta ao especialista:* validar adequação ao texto vigente da NR-10 (2019) e preparação para Portaria MTE nº 737/2026 (vigência 01/06/2027) e NR-35 (2022).

## 2. Itens de Códigos de Erro que Exigem Confirmação por Manual BR

- **LG:** confirmar página exata de `CH10` na linha Dual Inverter comercializada no Brasil.
- **Samsung:** confirmar páginas dos manuais WindFree/Digital Inverter para `E101`, `E121`, `E154`, `E202`, `E416`, `E464` (portal `ref-samsung-erros` orienta leitura por visor/LEDs, mas não lista tabela integral na página geral).
- **Midea:** validar tabela de erros do PDF oficial *Xtreme Save 30k Q/F* (`ref-midea-xtremesave`) e *AI Ecomaster*, diferenciando `P0` e `P4` por geração.
- **Gree:** validar diretamente nos PDFs de `gree.com.br/manuais/` (G-Top, G-Diamond, G-Classic R-32) para substituir espelhos internacionais.
- **Daikin:** validar nos downloads oficiais de `daikin.com.br/profissionais/downloads` os códigos `A6`, `C4`, `E7`, `L5`, `U0`, `U4` para linhas Hi Wall comercializadas no Brasil.
- **Elgin:** confirmar matriz oficial de divergência entre *Eco Inverter II*, *Eco Inverter III* (`E1` = sensor ambiente) e *Eco Life Inverter* (`E1` = comunicação).

## 3. Ferramentas

- **Calculadora preliminar de BTUs:** validar aviso de metodologia (estimativa inicial simplificada não substitui cálculo de carga térmica ABNT NBR 16401).
- **Tabela elétrica genérica (bitola/disjuntor):** **removida da interface pública 2.0** até que seja vinculada a manual específico de modelo e validada por engenheiro eletricista.
