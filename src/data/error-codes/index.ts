import type { ErrorCodeRecord } from '../../types/knowledge';

/**
 * Códigos de erro documentados e seguros para consulta no aplicativo.
 * Registros pendentes de revisão técnica permanecem isolados exclusivamente
 * no servidor (server/data/pendingCatalog.ts).
 */
export const ERROR_CODES: ErrorCodeRecord[] = [
  {
    "id": "lg-ch01",
    "fabricanteId": "lg",
    "marca": "LG",
    "codigo": "CH01",
    "linhaModeloAplicavel": "Linhas residenciais Inverter LG (confirmar etiqueta do modelo)",
    "tecnologia": "Inverter",
    "descricaoCurta": "Falha relacionada a sensor de temperatura ambiente",
    "causaDocumentada": "Help Library LG associa CH01 a sensor de temperatura/tubulação solto, desconectado, defeituoso ou falha temporária/placa.",
    "acaoSeguraRecomendada": "Registrar modelo completo e código exibido; reiniciar uma única vez e encaminhar inspeção técnica caso persista.",
    "limitacao": "A curva de resistência do sensor varia conforme modelo e revisão. Não desmontar partes internas sem habilitação.",
    "referenciasIds": [
      "ref-lg-sensores-comp"
    ],
    "secaoReferencia": "Help Library — Sensores",
    "versaoDoc": "2026-08-20",
    "dataConsulta": "2026-12-28",
    "risco": "Médio",
    "statusRevisao": "DOCUMENTADO"
  },
  {
    "id": "lg-ch02",
    "fabricanteId": "lg",
    "marca": "LG",
    "codigo": "CH02",
    "linhaModeloAplicavel": "Linhas residenciais Inverter LG (confirmar etiqueta do modelo)",
    "tecnologia": "Inverter",
    "descricaoCurta": "Falha relacionada a sensor de tubulação / serpentina",
    "causaDocumentada": "Documentação LG enquadra CH02 no grupo de falhas de sensor de tubulação ou leitura pela placa principal.",
    "acaoSeguraRecomendada": "Documentar comportamento (se gela, congela ou desliga logo ao ligar) e consultar manual de serviço do modelo.",
    "limitacao": "Não substituir sensor ou placa apenas pelo código; validar conector e manual específico da unidade.",
    "referenciasIds": [
      "ref-lg-sensores-comp"
    ],
    "secaoReferencia": "Help Library — Sensores",
    "versaoDoc": "2026-08-20",
    "dataConsulta": "2026-12-28",
    "risco": "Médio",
    "statusRevisao": "DOCUMENTADO"
  },
  {
    "id": "lg-ch05",
    "fabricanteId": "lg",
    "marca": "LG",
    "codigo": "CH05",
    "linhaModeloAplicavel": "Splits Inverter LG (confirmar etiqueta do modelo)",
    "tecnologia": "Inverter",
    "descricaoCurta": "Comunicação anormal entre unidade interna e externa",
    "causaDocumentada": "Documentação oficial LG define CH05 como detecção de falha de comunicação entre evaporadora e condensadora.",
    "acaoSeguraRecomendada": "Registrar se há alimentação nas duas unidades e se houve queda recente de energia antes de solicitar verificação elétrica habilitada.",
    "limitacao": "Não há tensão universal válida para todas as gerações; medições elétricas exigem NR-10 e manual de serviço.",
    "referenciasIds": [
      "ref-lg-ch05"
    ],
    "secaoReferencia": "Help Library — CH05",
    "versaoDoc": "2025-10-30",
    "dataConsulta": "2026-12-28",
    "risco": "Alto",
    "statusRevisao": "DOCUMENTADO"
  },
  {
    "id": "lg-ch38",
    "fabricanteId": "lg",
    "marca": "LG",
    "codigo": "CH38",
    "linhaModeloAplicavel": "Splits LG (confirmar etiqueta do modelo)",
    "tecnologia": "Inverter",
    "descricaoCurta": "Baixa carga ou fuga de fluido refrigerante",
    "causaDocumentada": "Help Library LG relaciona CH38 a vazamento/baixa carga de refrigerante no sistema ou falha de instalação.",
    "acaoSeguraRecomendada": "Desligar imediatamente, observar visualmente sinais de gelo ou óleo nas conexões e encaminhar para assistência especializada.",
    "limitacao": "Não recarregar fluido sem localizar o vazamento e sem habilitação adequada ao fluido indicado na etiqueta.",
    "referenciasIds": [
      "ref-lg-ch38"
    ],
    "secaoReferencia": "Help Library — CH38",
    "versaoDoc": "2024-12-19",
    "dataConsulta": "2026-12-28",
    "risco": "Alto",
    "statusRevisao": "DOCUMENTADO"
  },
  {
    "id": "dai-u4",
    "fabricanteId": "daikin",
    "marca": "Daikin",
    "codigo": "U4",
    "linhaModeloAplicavel": "Série SM-TS3 / ATXN-L / Splits Daikin (confirmar modelo)",
    "tecnologia": "Inverter",
    "descricaoCurta": "Erro de transmissão/comunicação entre unidades",
    "causaDocumentada": "Documentação Daikin (SM-TS3) relaciona U4 à falha de transmissão entre unidade interna e externa.",
    "acaoSeguraRecomendada": "Anotar se o código é persistente e validar fiação/alimentação exclusivamente com profissional habilitado e manual do modelo.",
    "limitacao": "Confirmar equivalência na linha comercializada no Brasil em daikin.com.br/profissionais/downloads.",
    "referenciasIds": [
      "ref-daikin-sm-ts3",
      "ref-daikin-downloads"
    ],
    "secaoReferencia": "Simple Self-Diagnosis SM-TS3",
    "versaoDoc": "SM-TS3",
    "dataConsulta": "2026-12-28",
    "risco": "Alto",
    "statusRevisao": "DOCUMENTADO"
  },
  {
    "id": "dai-u0",
    "fabricanteId": "daikin",
    "marca": "Daikin",
    "codigo": "U0",
    "linhaModeloAplicavel": "Série Exclusive FTHS / ATXN-L / SM-TS3",
    "tecnologia": "Inverter",
    "descricaoCurta": "Escassez de fluido refrigerante",
    "causaDocumentada": "Manual da série FTHS e tabela SM-TS3 associam U0 à escassez de fluido refrigerante.",
    "acaoSeguraRecomendada": "Desligar o aparelho, inspecionar sinais visuais de gelo/óleo e encaminhar para verificação técnica especializada.",
    "limitacao": "Não recarregar fluido sem reparo do vazamento e procedimento adequado ao fluido da etiqueta.",
    "referenciasIds": [
      "ref-daikin-fths",
      "ref-daikin-sm-ts3"
    ],
    "secaoReferencia": "Tabela de Códigos FTHS / SM-TS3",
    "versaoDoc": "Série FTHS",
    "dataConsulta": "2026-12-28",
    "risco": "Alto",
    "statusRevisao": "DOCUMENTADO"
  },
  {
    "id": "dai-c4",
    "fabricanteId": "daikin",
    "marca": "Daikin",
    "codigo": "C4",
    "linhaModeloAplicavel": "ATXN-L / ARXN-L / FTHS / SM-TS3",
    "tecnologia": "Inverter",
    "descricaoCurta": "Termistor do trocador de calor interno em curto/aberto",
    "causaDocumentada": "Manuais Daikin ATXN-L e FTHS identificam C4 como anomalia no sensor de temperatura do permutador interno.",
    "acaoSeguraRecomendada": "Documentar o comportamento do aparelho e consultar tabela de termistor específica do modelo.",
    "limitacao": "Não aplicar curva genérica de resistência entre modelos distintos.",
    "referenciasIds": [
      "ref-daikin-arxn",
      "ref-daikin-fths"
    ],
    "secaoReferencia": "Manual de Funcionamento — Códigos",
    "versaoDoc": "ATXN-L / FTHS",
    "dataConsulta": "2026-12-28",
    "risco": "Médio",
    "statusRevisao": "DOCUMENTADO"
  },
  {
    "id": "dai-e7",
    "fabricanteId": "daikin",
    "marca": "Daikin",
    "codigo": "E7",
    "linhaModeloAplicavel": "ATXN-L / ARXN-L / SM-TS3",
    "tecnologia": "Inverter",
    "descricaoCurta": "Bloqueio ou falha do motor ventilador externo",
    "causaDocumentada": "Manuais Daikin ATXN-L e SM-TS3 relacionam E7 ao bloqueio/falha do motor do ventilador externo.",
    "acaoSeguraRecomendada": "Inspecionar visualmente (com energia desligada e acesso seguro) se há detritos obstruindo a hélice.",
    "limitacao": "Acesso externo pode envolver NR-35; não abrir unidade energizada.",
    "referenciasIds": [
      "ref-daikin-arxn",
      "ref-daikin-sm-ts3"
    ],
    "secaoReferencia": "Manual de Funcionamento — Códigos",
    "versaoDoc": "ATXN-L / SM-TS3",
    "dataConsulta": "2026-12-28",
    "risco": "Médio",
    "statusRevisao": "DOCUMENTADO"
  }
];
