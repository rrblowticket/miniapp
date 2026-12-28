# Matriz de Revisão Técnica e Plano de Expansão — Diagnóstico Split Pro 2.0

Data: **2026-12-28** | Branch: `feat/split-pro-2.0`

## 1. Achados Críticos da Fase 02

1. **Divergência real de códigos na mesma marca (Elgin):**
   - No manual *HW Eco Inverter III* (`ref-elgin-eco3`, p. 34), **`E1`** significa *Falha no sensor de temperatura ambiente interno*.
   - Já no boletim SAC *Eco Life Inverter* (2021), **`E1`** significa *Falha de comunicação entre unidades* e **`E4`** é *Sensor de temperatura ambiente interno*.
   - **Ação tomada na 2.0:** códigos passaram a exibir **linha/modelo obrigatório** e alerta explícito para não extrapolar o código para toda a marca.
2. **Divergência de códigos na Midea (`P0` e `P4`):**
   - Em diferentes linhas/gerações Midea (split residencial vs. comercial/multi), `P0` e `P4` variam entre proteção de temperatura de descarga, sobrecorrente IGBT/IPM e falha de acionamento do compressor.
   - **Ação tomada na 2.0:** marcados como `PENDENTE DE REVISÃO TÉCNICA` com exigência de conferência no manual da série instalada.
3. **Atualização normativa da NR-10:**
   - Localizada a **Portaria MTE nº 737/2026** (vigência prevista para 01/06/2027), coexistindo no portal oficial com o texto vigente (`nr-10-atualizada-2019-1.pdf`).
4. **Remoção de valores universais indevidos:**
   - Removidos da visão pública: tabela elétrica genérica (`ELECTRICAL_TABLE`), faixas universais de resistência NTC (`5k–20k Ω`), tensões universais de comunicação (`10–60 V DC`), barramento DC (`300–320 V DC`), tolerância fixa de capacitor (`±5%`) e vácuo fixo (`500 microns`) sem contexto de modelo/norma.

## 2. Status da Base de Conhecimento 2.0 (Inventário Real)

- **Fichas originais criadas na v2.0:** **20 fichas** (12 migradas e auditadas da v1.0 + 8 novas cobrindo ruído, vibração, fluxo de ar, drenagem, manutenção preventiva, identificação de placa/modelo, proteção/condensadora e segurança NR-10/NR-35).
- **Códigos de erro auditados:** **36 códigos** (6 por marca: LG, Samsung, Midea, Gree, Daikin, Elgin), todos com aplicabilidade, fonte, limitação e status individual.
- **Registros com aprovação fictícia:** **0** (nenhum item recebeu `APROVADO PARA PUBLICAÇÃO`).
- **Status reais usados:**
  - `DOCUMENTADO`: conceito/triagem visual de baixo risco apoiado em documentação oficial verificada, aguardando assinatura final do especialista para selo de aprovação.
  - `PENDENTE DE REVISÃO TÉCNICA`: fichas de médio/alto risco ou códigos dependentes de leitura integral do manual específico da linha BR.
  - `RASCUNHO`: reservados para expansão futura.

## 3. Plano de Expansão Progressiva (Meta: até 120 Fichas Originais)

> Nenhuma ficha será inventada ou duplicada para inflar volume. A contagem comercial anunciada refletirá **exclusivamente** as fichas efetivamente disponíveis e aprovadas.

| Lote | Categorias Foco | Meta Acumulada | Critério de Liberação |
| --- | --- | --- | --- |
| **Lote 1 (Atual — 2.0 Alpha)** | 20 categorias essenciais (1 ficha por cenário principal) | **20 fichas** | Base estruturada + audit-kb passando |
| **Lote 2** | Detalhamento por sintoma (Não gela, Drenagem, Gelo, Ruído, Fluxo de ar, Preventiva) | 45 fichas | Evidência em manuais BR + revisão técnica |
| **Lote 3** | Linhas específicas LG Dual Inverter, Samsung WindFree, Midea Xtreme Save/AI Ecomaster | 75 fichas | Leitura integral de manuais PDF oficiais |
| **Lote 4** | Linhas Gree (G-Top/G-Diamond/G-Classic), Daikin (Full Inverter/Advance), Elgin (Eco Inverter II/III) | 100 fichas | Confirmação de revisão + ilustração dedicada |
| **Lote 5** | Boas práticas de atendimento, registro de medições, checklist pré-instalação e NR-10/NR-35 | **120 fichas** | Revisão final por engenheiro/técnico habilitado |
