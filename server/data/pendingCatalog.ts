/**
 * Catálogo técnico pendente/restrito — EXCLUSIVO DO SERVIDOR.
 * NUNCA importar este arquivo em src/ para evitar inclusão no bundle frontend (dist/).
 *
 * Total preservado:
 * - 7 fichas de diagnóstico pendentes/bloqueadas
 * - 28 códigos de falha pendentes
 * - 8 registros documentais de instalação pendentes/identificados
 */

export interface PendingCatalogItem {
  entityType: 'card' | 'error_code' | 'installation';
  entityId: string;
  titulo: string;
  fabricante: string;
  linhaModelo: string;
  statusInicial: 'Rascunho' | 'Fonte documental identificada' | 'Pendente de revisão';
  fonteReferencia: string;
  versaoDoc: string;
  dataConsulta: string;
  risco?: string;
  bloqueadoOperacional?: boolean;
  dadosOriginais: Record<string, unknown>;
}

export const PENDING_DIAGNOSTIC_CARDS = [
  {
    "id": "diag-sensores-conceito",
    "titulo": "Leitura anormal ou suspeita em sensores de temperatura (NTC)",
    "categoriaId": "sensores",
    "fabricanteId": "multimarcas",
    "linhasModelos": "Splits On/Off e Inverter",
    "tecnologia": "Ambos",
    "sintomaObservado": "Desligamentos fora de hora, oscilação de temperatura ou código de falha de sensor.",
    "descricao": "Ficha conceitual para registro de sintomas associados a termistores e localização da tabela específica do fabricante.",
    "ilustracaoId": "sensores",
    "causasFundamentadas": [
      "Sensor deslocado da posição original na serpentina ou retorno de ar.",
      "Conector solto, oxidação ou rompimento de fiação.",
      "Alteração de curva ôhmica (exige tabela oficial do modelo para confirmação)."
    ],
    "limitacoes": "NÃO utilize valores genéricos (ex.: 5k/10k/20k Ω) sem confirmar a tabela do modelo específico no manual.",
    "observacoesCampo": [
      "Registrar código exibido (ex.: LG CH01/CH02, Daikin C4, Elgin E1/Eco III).",
      "Anotar qual sensor o manual vincula ao código exibido."
    ],
    "pontosInvestigacao": [
      {
        "id": "sn-1",
        "etapa": "Identificação",
        "texto": "Confirmar código de erro e modelo exato do aparelho."
      },
      {
        "id": "sn-2",
        "etapa": "Documentação",
        "texto": "Localizar tabela ôhmica oficial do sensor para aquela série."
      },
      {
        "id": "sn-3",
        "etapa": "Segurança",
        "texto": "Manter equipamento desenergizado para qualquer inspeção interna."
      },
      {
        "id": "sn-4",
        "etapa": "Conclusão",
        "texto": "Registrar se o diagnóstico depende de teste elétrico por técnico qualificado."
      }
    ],
    "referenciasIds": [
      "ref-lg-sensores-comp",
      "ref-daikin-arxn",
      "ref-elgin-eco3"
    ],
    "secaoReferencia": "Termistores / Códigos de sensor",
    "versaoDoc": "2026-12-28",
    "dataConsulta": "2026-12-28",
    "risco": "Médio",
    "bloqueadoOperacional": false,
    "statusRevisao": "PENDENTE DE REVISÃO TÉCNICA",
    "palavrasChave": [
      "sensor",
      "ntc",
      "termistor",
      "temperatura",
      "oscila"
    ],
    "historicoAlteracoes": [
      {
        "data": "2026-12-28",
        "autor": "Equipe Split Pro",
        "descricao": "Refatorada da v1.0 removendo faixas universais de resistência e tensão."
      }
    ]
  },
  {
    "id": "diag-capacitor-compressor",
    "titulo": "Condensadora ventila, mas compressor não parte (área restrita)",
    "categoriaId": "nao-gela",
    "fabricanteId": "multimarcas",
    "linhasModelos": "Splits On/Off (capacitor de marcha/partida)",
    "tecnologia": "On/Off",
    "sintomaObservado": "Ventilador externo funciona, mas não há indício de partida do compressor.",
    "descricao": "Ficha restrita à triagem documental. Testes de capacitores e enrolamentos envolvem risco elétrico e energia armazenada.",
    "ilustracaoId": "condensadora",
    "causasFundamentadas": [
      "Capacitor fora de especificação, terminal deteriorado ou atuação de proteção térmica.",
      "Alimentação inadequada ou falha no próprio compressor."
    ],
    "limitacoes": "CONTEÚDO RESTRITO: procedimentos de descarga de capacitor e medição de bobinas permanecem bloqueados até revisão por especialista NR-10.",
    "observacoesCampo": [
      "Não tocar em terminais internos sem procedimento formal de desenergização.",
      "Registrar modelo completo e se há ruído intermitente (estalo/zumbido)."
    ],
    "pontosInvestigacao": [
      {
        "id": "cc-1",
        "etapa": "Segurança",
        "texto": "Confirmar se há profissional habilitado (NR-10) disponível."
      },
      {
        "id": "cc-2",
        "etapa": "Identificação",
        "texto": "Registrar modelo da unidade externa e histórico de quedas de energia."
      },
      {
        "id": "cc-3",
        "etapa": "Documentação",
        "texto": "Localizar esquema elétrico original do modelo no manual do fabricante."
      },
      {
        "id": "cc-4",
        "etapa": "Encaminhamento",
        "texto": "Encaminhar diagnóstico elétrico e testes de componentes ao especialista."
      }
    ],
    "referenciasIds": [
      "ref-mte-nr10-2019",
      "ref-mte-nr10-2026"
    ],
    "secaoReferencia": "Segurança em serviços elétricos",
    "versaoDoc": "2026-12-28",
    "dataConsulta": "2026-12-28",
    "risco": "Alto",
    "bloqueadoOperacional": true,
    "statusRevisao": "PENDENTE DE REVISÃO TÉCNICA",
    "palavrasChave": [
      "capacitor",
      "compressor não parte",
      "on off",
      "restrito",
      "nr-10"
    ],
    "historicoAlteracoes": [
      {
        "data": "2026-12-28",
        "autor": "Auditoria de Segurança",
        "descricao": "Bloqueada instrução operacional invasiva e removida tolerância fixa genérica."
      }
    ]
  },
  {
    "id": "diag-evap-nao-liga",
    "titulo": "Evaporadora totalmente apagada / não liga (área restrita)",
    "categoriaId": "nao-liga",
    "fabricanteId": "multimarcas",
    "linhasModelos": "Splits Hi Wall On/Off e Inverter",
    "tecnologia": "Ambos",
    "sintomaObservado": "Sem luzes, sem bip e sem resposta ao comando manual ou remoto.",
    "descricao": "Triagem inicial externa (fornecimento de energia do imóvel e identificação do modelo) antes de encaminhar avaliação elétrica interna.",
    "ilustracaoId": "seguranca-nr",
    "causasFundamentadas": [
      "Ausência de energia no circuito ou dispositivo de proteção desarmado.",
      "Falha interna na fonte/placa ou proteção elétrica aberta."
    ],
    "limitacoes": "CONTEÚDO RESTRITO: abertura de box elétrico, teste de fusível e placa permanecem bloqueados até revisão especializada NR-10.",
    "observacoesCampo": [
      "Verificar apenas se há energia normal em outros pontos do imóvel.",
      "Não insistir em religar disjuntor que desarma repetidamente."
    ],
    "pontosInvestigacao": [
      {
        "id": "nl-1",
        "etapa": "Contexto",
        "texto": "Confirmar se houve queda de energia, raio ou obra recente no local."
      },
      {
        "id": "nl-2",
        "etapa": "Segurança",
        "texto": "Não abrir compartimentos elétricos sem habilitação NR-10."
      },
      {
        "id": "nl-3",
        "etapa": "Registro",
        "texto": "Anotar se o disjuntor do circuito está desarmado."
      },
      {
        "id": "nl-4",
        "etapa": "Encaminhamento",
        "texto": "Encaminhar inspeção elétrica interna ao profissional qualificado."
      }
    ],
    "referenciasIds": [
      "ref-mte-nr10-2019",
      "ref-gree-manuais"
    ],
    "secaoReferencia": "O aparelho não inicializa / NR-10",
    "versaoDoc": "2026-12-28",
    "dataConsulta": "2026-12-28",
    "risco": "Alto",
    "bloqueadoOperacional": true,
    "statusRevisao": "PENDENTE DE REVISÃO TÉCNICA",
    "palavrasChave": [
      "não liga",
      "apagado",
      "sem energia",
      "placa",
      "nr-10"
    ],
    "historicoAlteracoes": [
      {
        "data": "2026-12-28",
        "autor": "Auditoria de Segurança",
        "descricao": "Restrita para triagem segura na v2.0."
      }
    ]
  },
  {
    "id": "diag-disjuntor-desarmando",
    "titulo": "Disjuntor desarmando / desligamento por proteção (área restrita)",
    "categoriaId": "desligamento",
    "fabricanteId": "multimarcas",
    "linhasModelos": "Todos os circuitos de ar-condicionado",
    "tecnologia": "Ambos",
    "sintomaObservado": "Queda imediata ou após alguns minutos no quadro elétrico ao acionar o equipamento.",
    "descricao": "Ficha de alerta e registro de risco. Desarme elétrico pode indicar curto-circuito, sobrecarga ou falha de isolamento.",
    "ilustracaoId": "seguranca-nr",
    "causasFundamentadas": [
      "Curto-circuito ou falha de isolamento na fiação ou no equipamento.",
      "Sobrecarga elétrica no circuito ou dispositivo de proteção incompatível."
    ],
    "limitacoes": "CONTEÚDO RESTRITO: nunca aumentar amperagem do disjuntor. Inspeção elétrica exige profissional habilitado (NR-10 / ABNT NBR 5410).",
    "observacoesCampo": [
      "Anotar se o desarme é instantâneo ou tardio.",
      "Registrar se há odor de aquecimento ou marcas escuras na tomada/quadro."
    ],
    "pontosInvestigacao": [
      {
        "id": "dj-1",
        "etapa": "Segurança",
        "texto": "Interromper tentativas repetidas de religamento do disjuntor."
      },
      {
        "id": "dj-2",
        "etapa": "Registro",
        "texto": "Documentar momento do desarme e outros aparelhos no mesmo circuito."
      },
      {
        "id": "dj-3",
        "etapa": "Documentação",
        "texto": "Conferir requisitos elétricos na etiqueta e manual do fabricante."
      },
      {
        "id": "dj-4",
        "etapa": "Encaminhamento",
        "texto": "Encaminhar imediatamente para eletricista/técnico qualificado (NR-10)."
      }
    ],
    "referenciasIds": [
      "ref-mte-nr10-2019",
      "ref-mte-nr10-2026"
    ],
    "secaoReferencia": "NR-10 — Eliminação do perigo",
    "versaoDoc": "2026-12-28",
    "dataConsulta": "2026-12-28",
    "risco": "Alto",
    "bloqueadoOperacional": true,
    "statusRevisao": "PENDENTE DE REVISÃO TÉCNICA",
    "palavrasChave": [
      "disjuntor",
      "desarma",
      "curto",
      "choque",
      "desligamento"
    ],
    "historicoAlteracoes": [
      {
        "data": "2026-12-28",
        "autor": "Auditoria de Segurança",
        "descricao": "Bloqueio operacional aplicado na v2.0."
      }
    ]
  },
  {
    "id": "diag-gelo-linha-liquido",
    "titulo": "Gelo na tubulação externa / suspeita de vazamento (área restrita)",
    "categoriaId": "congelamento",
    "fabricanteId": "multimarcas",
    "linhasModelos": "Splits com fluido R-410A ou R-32",
    "tecnologia": "Ambos",
    "sintomaObservado": "Tubulação fina externa recoberta de gelo ou código de baixa carga (ex.: LG CH38, Daikin U0).",
    "descricao": "Registra evidências visuais (gelo/óleo) e orienta desligamento e encaminhamento sem liberar manobras invasivas de pressão/fluido.",
    "ilustracaoId": "condensadora",
    "causasFundamentadas": [
      "Possível fuga de fluido refrigerante ou restrição na linha de expansão.",
      "Instalação com conexões deterioradas ou dobras na tubulação."
    ],
    "limitacoes": "CONTEÚDO RESTRITO: testes de pressão com nitrogênio, vácuo e recarga exigem habilitação, ferramental específico do fluido (R-410A/R-32) e revisão técnica.",
    "observacoesCampo": [
      "Identificar tipo de fluido na etiqueta (R-32 exige cuidados específicos de inflamabilidade leve).",
      "Registrar visualmente presença de óleo ou gelo sem desconectar válvulas."
    ],
    "pontosInvestigacao": [
      {
        "id": "gl-1",
        "etapa": "Segurança",
        "texto": "Desligar o equipamento conforme orientação oficial (ex.: LG CH38)."
      },
      {
        "id": "gl-2",
        "etapa": "Identificação",
        "texto": "Registrar tipo de fluido refrigerante especificado na etiqueta."
      },
      {
        "id": "gl-3",
        "etapa": "Inspeção visual",
        "texto": "Fotografar marcas aparentes de gelo, óleo ou dobras na linha."
      },
      {
        "id": "gl-4",
        "etapa": "Encaminhamento",
        "texto": "Acionar técnico refrigerista especializado para estanqueidade e reparo."
      }
    ],
    "referenciasIds": [
      "ref-lg-ch38",
      "ref-daikin-fths"
    ],
    "secaoReferencia": "LG CH38 / Daikin U0",
    "versaoDoc": "2026-12-28",
    "dataConsulta": "2026-12-28",
    "risco": "Alto",
    "bloqueadoOperacional": true,
    "statusRevisao": "PENDENTE DE REVISÃO TÉCNICA",
    "palavrasChave": [
      "tubo fino",
      "gelo fora",
      "vazamento",
      "ch38",
      "u0",
      "fluido"
    ],
    "historicoAlteracoes": [
      {
        "data": "2026-12-28",
        "autor": "Auditoria de Segurança",
        "descricao": "Removido valor fixo de vácuo e instrução invasiva de pressurização."
      }
    ]
  },
  {
    "id": "diag-inverter-comunicacao",
    "titulo": "Falha de comunicação interna/externa em Inverter (área restrita)",
    "categoriaId": "comunicacao",
    "fabricanteId": "multimarcas",
    "linhasModelos": "Inverter LG (CH05), Daikin (U4), Gree (E6), Midea (E1), Samsung (E101/E202)",
    "tecnologia": "Inverter",
    "sintomaObservado": "Display ou LEDs indicam falha de comunicação entre evaporadora e condensadora.",
    "descricao": "Organiza a coleta de informações e direciona ao documento oficial de cada marca antes de qualquer medição elétrica ou troca de placas.",
    "ilustracaoId": "sensores",
    "causasFundamentadas": [
      "Falha ou interrupção na interligação elétrica entre unidades.",
      "Alimentação irregular ou falha em circuito de comunicação de uma das placas."
    ],
    "limitacoes": "CONTEÚDO RESTRITO: não existe faixa universal de tensão de sinal entre marcas. Testes energizados exigem NR-10 e manual específico.",
    "observacoesCampo": [
      "Registrar código exato exibido e se o erro ocorre logo ao ligar ou após minutos.",
      "Localizar na biblioteca a referência específica do fabricante."
    ],
    "pontosInvestigacao": [
      {
        "id": "ic-1",
        "etapa": "Identificação",
        "texto": "Registrar marca, modelo completo e código exato de falha."
      },
      {
        "id": "ic-2",
        "etapa": "Documentação",
        "texto": "Abrir referência oficial do fabricante para o código exibido."
      },
      {
        "id": "ic-3",
        "etapa": "Contexto",
        "texto": "Anotar se houve queda de energia ou alteração elétrica recente."
      },
      {
        "id": "ic-4",
        "etapa": "Encaminhamento",
        "texto": "Encaminhar testes de continuidade e comunicação ao técnico NR-10."
      }
    ],
    "referenciasIds": [
      "ref-lg-ch05",
      "ref-daikin-sm-ts3",
      "ref-gree-lomo-r32"
    ],
    "secaoReferencia": "LG CH05 / Daikin U4 / Gree E6",
    "versaoDoc": "2026-12-28",
    "dataConsulta": "2026-12-28",
    "risco": "Alto",
    "bloqueadoOperacional": true,
    "statusRevisao": "PENDENTE DE REVISÃO TÉCNICA",
    "palavrasChave": [
      "comunicação",
      "inverter",
      "ch05",
      "u4",
      "e6",
      "e1",
      "e101"
    ],
    "historicoAlteracoes": [
      {
        "data": "2026-12-28",
        "autor": "Auditoria de Segurança",
        "descricao": "Removida faixa universal de tensão pulsante de comunicação."
      }
    ]
  },
  {
    "id": "diag-inverter-ipm",
    "titulo": "Proteção de módulo IPM / sobrecorrente Inverter (área restrita)",
    "categoriaId": "compressor-inverter",
    "fabricanteId": "multimarcas",
    "linhasModelos": "Inverter LG (CH21), Daikin (L5), Samsung (E464), Midea (P0/P4)",
    "tecnologia": "Inverter",
    "sintomaObservado": "Unidade externa tenta partir e entra em proteção de sobrecorrente/módulo de potência.",
    "descricao": "Área estritamente documental até revisão especializada. Circuitos de potência Inverter operam com tensões elevadas e carga residual.",
    "ilustracaoId": "seguranca-nr",
    "causasFundamentadas": [
      "Falha em circuito de acionamento (IPM) ou proteção de compressor.",
      "Anomalia de alimentação ou sobrecarga térmica na unidade externa."
    ],
    "limitacoes": "BLOQUEADO PARA INTERVENÇÃO: não incluir medições de barramento DC, U-V-W ou IPM na área pública sem aprovação técnica formal.",
    "observacoesCampo": [
      "Desligar imediatamente e manter o local seguro.",
      "Registrar código completo e modelo antes de solicitar assistência especializada."
    ],
    "pontosInvestigacao": [
      {
        "id": "ip-1",
        "etapa": "Segurança",
        "texto": "Desligar alimentação geral e não abrir o módulo inverter."
      },
      {
        "id": "ip-2",
        "etapa": "Identificação",
        "texto": "Registrar código exibido e etiqueta da unidade externa."
      },
      {
        "id": "ip-3",
        "etapa": "Documentação",
        "texto": "Consultar aviso de risco elétrico no manual oficial do fabricante."
      },
      {
        "id": "ip-4",
        "etapa": "Encaminhamento",
        "texto": "Encaminhar para laboratório/técnico especialista em Inverter."
      }
    ],
    "referenciasIds": [
      "ref-lg-sensores-comp",
      "ref-daikin-sm-ts3",
      "ref-mte-nr10-2019"
    ],
    "secaoReferencia": "Proteções de potência / NR-10",
    "versaoDoc": "2026-12-28",
    "dataConsulta": "2026-12-28",
    "risco": "Alto",
    "bloqueadoOperacional": true,
    "statusRevisao": "PENDENTE DE REVISÃO TÉCNICA",
    "palavrasChave": [
      "ipm",
      "inverter",
      "sobrecorrente",
      "ch21",
      "l5",
      "e464",
      "barramento dc"
    ],
    "historicoAlteracoes": [
      {
        "data": "2026-12-28",
        "autor": "Auditoria de Segurança",
        "descricao": "Removida tensão genérica de barramento DC e bloqueadas instruções invasivas."
      }
    ]
  }
];

export const PENDING_ERROR_CODES = [
  {
    "id": "lg-ch10",
    "fabricanteId": "lg",
    "marca": "LG",
    "codigo": "CH10",
    "linhaModeloAplicavel": "Modelos a confirmar no manual específico LG",
    "tecnologia": "Inverter",
    "descricaoCurta": "Possível anomalia no ventilador interno (pendente de confirmação BR)",
    "causaDocumentada": "Registro mantido da v1.0, porém não localizado nas páginas gerais LG Help Library consultadas em 2026-12-28.",
    "acaoSeguraRecomendada": "Consultar o manual específico do código do modelo na etiqueta lateral antes de qualquer intervenção.",
    "limitacao": "Pendente de confirmação documental oficial em linha comercializada no Brasil.",
    "referenciasIds": [
      "ref-lg-manuais"
    ],
    "secaoReferencia": "Portal de Manuais LG",
    "versaoDoc": "Pendente",
    "dataConsulta": "2026-12-28",
    "risco": "Médio",
    "statusRevisao": "PENDENTE DE REVISÃO TÉCNICA"
  },
  {
    "id": "lg-ch21",
    "fabricanteId": "lg",
    "marca": "LG",
    "codigo": "CH21",
    "linhaModeloAplicavel": "Linhas Inverter LG (confirmar etiqueta do modelo)",
    "tecnologia": "Inverter",
    "descricaoCurta": "Falha no compressor externo ou circuito de proteção/controle",
    "causaDocumentada": "Help Library LG associa CH21 a anomalia no compressor da unidade externa ou em seus circuitos de acionamento/proteção.",
    "acaoSeguraRecomendada": "Desligar o equipamento, registrar o histórico de queda de energia/temperatura ambiente e encaminhar para técnico especializado.",
    "limitacao": "Envolve circuitos de potência e barramento DC. Proibida intervenção invasiva sem capacitação e revisão técnica.",
    "referenciasIds": [
      "ref-lg-sensores-comp"
    ],
    "secaoReferencia": "Help Library — Compressor/Externo",
    "versaoDoc": "2026-08-20",
    "dataConsulta": "2026-12-28",
    "risco": "Alto",
    "statusRevisao": "PENDENTE DE REVISÃO TÉCNICA"
  },
  {
    "id": "sam-e101",
    "fabricanteId": "samsung",
    "marca": "Samsung",
    "codigo": "E101",
    "linhaModeloAplicavel": "Confirmar código exato do modelo Samsung (AR...)",
    "tecnologia": "Inverter",
    "descricaoCurta": "Erro de comunicação entre unidades (pendente de manual do modelo)",
    "causaDocumentada": "Mantido da triagem v1.0; portal geral Samsung orienta registrar o código exato ou sequência de LEDs.",
    "acaoSeguraRecomendada": "Anotar letras/números do visor, foto da etiqueta e consultar manual do modelo no portal Samsung.",
    "limitacao": "Tabela específica do código E101 não constou na página geral consultada; confirmar no manual do equipamento.",
    "referenciasIds": [
      "ref-samsung-erros"
    ],
    "secaoReferencia": "Suporte — Códigos de erro",
    "versaoDoc": "2026-12-19",
    "dataConsulta": "2026-12-28",
    "risco": "Alto",
    "statusRevisao": "PENDENTE DE REVISÃO TÉCNICA"
  },
  {
    "id": "sam-e121",
    "fabricanteId": "samsung",
    "marca": "Samsung",
    "codigo": "E121",
    "linhaModeloAplicavel": "Confirmar código exato do modelo Samsung",
    "tecnologia": "Inverter",
    "descricaoCurta": "Possível erro de sensor ambiente interno (a confirmar por modelo)",
    "causaDocumentada": "Registro preliminar oriundo da v1.0; exige confirmação no manual técnico da série instalada.",
    "acaoSeguraRecomendada": "Registrar modelo completo e confirmar no portal de manuais Samsung antes de solicitar peça.",
    "limitacao": "Não aplicar valor fixo de resistência sem tabela oficial do modelo.",
    "referenciasIds": [
      "ref-samsung-manuais"
    ],
    "secaoReferencia": "Portal de Manuais Samsung",
    "versaoDoc": "Pendente",
    "dataConsulta": "2026-12-28",
    "risco": "Médio",
    "statusRevisao": "PENDENTE DE REVISÃO TÉCNICA"
  },
  {
    "id": "sam-e154",
    "fabricanteId": "samsung",
    "marca": "Samsung",
    "codigo": "E154",
    "linhaModeloAplicavel": "Confirmar código exato do modelo Samsung",
    "tecnologia": "Inverter",
    "descricaoCurta": "Possível anomalia no ventilador interno (a confirmar por modelo)",
    "causaDocumentada": "Registro preliminar oriundo da v1.0; pendente de validação no manual de serviço BR.",
    "acaoSeguraRecomendada": "Observar se o fluxo de ar está obstruído e confirmar documentação oficial do modelo.",
    "limitacao": "Não substituir motor ou placa sem diagnóstico confirmado.",
    "referenciasIds": [
      "ref-samsung-manuais"
    ],
    "secaoReferencia": "Portal de Manuais Samsung",
    "versaoDoc": "Pendente",
    "dataConsulta": "2026-12-28",
    "risco": "Médio",
    "statusRevisao": "PENDENTE DE REVISÃO TÉCNICA"
  },
  {
    "id": "sam-e202",
    "fabricanteId": "samsung",
    "marca": "Samsung",
    "codigo": "E202",
    "linhaModeloAplicavel": "Confirmar código exato do modelo Samsung",
    "tecnologia": "Inverter",
    "descricaoCurta": "Possível falha de comunicação (a confirmar por modelo)",
    "causaDocumentada": "Registro preliminar oriundo da v1.0; pendente de confirmação documental por modelo Samsung.",
    "acaoSeguraRecomendada": "Registrar o momento em que o código surge e consultar manual oficial da linha.",
    "limitacao": "Envolve fiação e alimentação elétrica da condensadora; requer NR-10.",
    "referenciasIds": [
      "ref-samsung-erros"
    ],
    "secaoReferencia": "Suporte — Códigos de erro",
    "versaoDoc": "Pendente",
    "dataConsulta": "2026-12-28",
    "risco": "Alto",
    "statusRevisao": "PENDENTE DE REVISÃO TÉCNICA"
  },
  {
    "id": "sam-e416",
    "fabricanteId": "samsung",
    "marca": "Samsung",
    "codigo": "E416",
    "linhaModeloAplicavel": "Confirmar código exato do modelo Samsung",
    "tecnologia": "Inverter",
    "descricaoCurta": "Possível proteção de temperatura de descarga (a confirmar por modelo)",
    "causaDocumentada": "Registro preliminar oriundo da v1.0; pendente de validação em manual Samsung BR.",
    "acaoSeguraRecomendada": "Verificar visualmente limpeza e ventilação livre ao redor da condensadora; encaminhar para revisão técnica.",
    "limitacao": "Não executar intervenção em circuito frigorífico sem habilitação e manual do modelo.",
    "referenciasIds": [
      "ref-samsung-manuais"
    ],
    "secaoReferencia": "Portal de Manuais Samsung",
    "versaoDoc": "Pendente",
    "dataConsulta": "2026-12-28",
    "risco": "Alto",
    "statusRevisao": "PENDENTE DE REVISÃO TÉCNICA"
  },
  {
    "id": "sam-e464",
    "fabricanteId": "samsung",
    "marca": "Samsung",
    "codigo": "E464",
    "linhaModeloAplicavel": "Confirmar código exato do modelo Samsung",
    "tecnologia": "Inverter",
    "descricaoCurta": "Possível proteção de sobrecorrente IPM (a confirmar por modelo)",
    "causaDocumentada": "Registro preliminar oriundo da v1.0; exige confirmação no manual técnico da série.",
    "acaoSeguraRecomendada": "Desligar o equipamento e encaminhar para especialista em placas Inverter.",
    "limitacao": "Alto risco elétrico (tensão residual em capacitores do barramento DC).",
    "referenciasIds": [
      "ref-samsung-manuais"
    ],
    "secaoReferencia": "Portal de Manuais Samsung",
    "versaoDoc": "Pendente",
    "dataConsulta": "2026-12-28",
    "risco": "Alto",
    "statusRevisao": "PENDENTE DE REVISÃO TÉCNICA"
  },
  {
    "id": "mid-e1",
    "fabricanteId": "midea",
    "marca": "Midea",
    "codigo": "E1",
    "linhaModeloAplicavel": "Série R / Inverter Midea (confirmar no manual da linha)",
    "tecnologia": "Ambos",
    "descricaoCurta": "Proteção de comunicação entre unidades (conforme série)",
    "causaDocumentada": "Referências técnicas de séries Midea associam E1 à falha de comunicação interna/externa; confirmar no manual BR da linha.",
    "acaoSeguraRecomendada": "Anotar código completo da evaporadora (ex.: 42V...) e condensadora (ex.: 38V...) e consultar Centro de Suporte Midea.",
    "limitacao": "Confirmar sempre no manual exato (ex.: Xtreme Save vs. AI Ecomaster vs. Liva).",
    "referenciasIds": [
      "ref-midea-liva",
      "ref-midea-suporte"
    ],
    "secaoReferencia": "Nomenclatura / Suporte Midea",
    "versaoDoc": "Rev. A / Portal",
    "dataConsulta": "2026-12-28",
    "risco": "Alto",
    "statusRevisao": "PENDENTE DE REVISÃO TÉCNICA"
  },
  {
    "id": "mid-e3",
    "fabricanteId": "midea",
    "marca": "Midea",
    "codigo": "E3",
    "linhaModeloAplicavel": "Confirmar linha específica Midea",
    "tecnologia": "Ambos",
    "descricaoCurta": "Possível anomalia de velocidade do ventilador interno",
    "causaDocumentada": "Mantido da v1.0; pendente de confirmação na tabela do PDF oficial Xtreme Save.",
    "acaoSeguraRecomendada": "Verificar obstrução aparente na saída de ar e confirmar código no manual do modelo.",
    "limitacao": "Significado pode variar conforme geração da placa interna.",
    "referenciasIds": [
      "ref-midea-xtremesave"
    ],
    "secaoReferencia": "Leitura integral pendente",
    "versaoDoc": "Pendente",
    "dataConsulta": "2026-12-28",
    "risco": "Médio",
    "statusRevisao": "PENDENTE DE REVISÃO TÉCNICA"
  },
  {
    "id": "mid-e4",
    "fabricanteId": "midea",
    "marca": "Midea",
    "codigo": "E4",
    "linhaModeloAplicavel": "Confirmar linha específica Midea",
    "tecnologia": "Ambos",
    "descricaoCurta": "Possível falha de sensor de temperatura interno",
    "causaDocumentada": "Mantido da v1.0; pendente de confirmação por modelo no Centro de Suporte Midea.",
    "acaoSeguraRecomendada": "Registrar modelo completo e conferir no manual antes de trocar qualquer sensor.",
    "limitacao": "Não aplicar valor fixo de kΩ sem curva oficial do modelo.",
    "referenciasIds": [
      "ref-midea-suporte"
    ],
    "secaoReferencia": "Portal de Suporte Midea",
    "versaoDoc": "Pendente",
    "dataConsulta": "2026-12-28",
    "risco": "Médio",
    "statusRevisao": "PENDENTE DE REVISÃO TÉCNICA"
  },
  {
    "id": "mid-ec",
    "fabricanteId": "midea",
    "marca": "Midea",
    "codigo": "EC",
    "linhaModeloAplicavel": "Confirmar linha específica Midea",
    "tecnologia": "Inverter",
    "descricaoCurta": "Possível detecção de vazamento de refrigerante",
    "causaDocumentada": "Mantido da v1.0; pendente de validação no manual oficial Xtreme Save 30k.",
    "acaoSeguraRecomendada": "Desligar equipamento e inspecionar visualmente sinais de gelo ou óleo nas conexões aparentes.",
    "limitacao": "Não realizar recarga sem localizar vazamento e validar norma/fluido.",
    "referenciasIds": [
      "ref-midea-xtremesave"
    ],
    "secaoReferencia": "Leitura integral pendente",
    "versaoDoc": "Pendente",
    "dataConsulta": "2026-12-28",
    "risco": "Alto",
    "statusRevisao": "PENDENTE DE REVISÃO TÉCNICA"
  },
  {
    "id": "mid-p0",
    "fabricanteId": "midea",
    "marca": "Midea",
    "codigo": "P0",
    "linhaModeloAplicavel": "DIVERGENTE entre linhas Midea — obrigatório confirmar modelo!",
    "tecnologia": "Inverter",
    "descricaoCurta": "Proteção IPM / temperatura de topo / baixa pressão (varia por série)",
    "causaDocumentada": "Na pesquisa da Fase 02, P0 aparece com significados diferentes conforme a linha Midea (ex.: IGBT/sobrecorrente vs. temperatura do compressor vs. baixa pressão).",
    "acaoSeguraRecomendada": "NÃO assumir significado único. Localizar o manual exato pela etiqueta da unidade antes de diagnosticar.",
    "limitacao": "Divergência documentada entre linhas residenciais e comerciais/multi.",
    "referenciasIds": [
      "ref-midea-suporte",
      "ref-midea-xtremesave"
    ],
    "secaoReferencia": "Alerta de divergência",
    "versaoDoc": "2026-12-28",
    "dataConsulta": "2026-12-28",
    "risco": "Alto",
    "statusRevisao": "PENDENTE DE REVISÃO TÉCNICA"
  },
  {
    "id": "mid-p4",
    "fabricanteId": "midea",
    "marca": "Midea",
    "codigo": "P4",
    "linhaModeloAplicavel": "DIVERGENTE entre linhas Midea — obrigatório confirmar modelo!",
    "tecnologia": "Inverter",
    "descricaoCurta": "Erro de acionamento do compressor ou proteção de descarga (varia por série)",
    "causaDocumentada": "Pesquisa da Fase 02 identificou variação de P4 entre drive do compressor Inverter e temperatura de descarga conforme o modelo.",
    "acaoSeguraRecomendada": "Conferir código da unidade na etiqueta e consultar exclusivamente o manual daquela série.",
    "limitacao": "Risco elétrico elevado em placas Inverter; encaminhar para especialista.",
    "referenciasIds": [
      "ref-midea-suporte",
      "ref-midea-xtremesave"
    ],
    "secaoReferencia": "Alerta de divergência",
    "versaoDoc": "2026-12-28",
    "dataConsulta": "2026-12-28",
    "risco": "Alto",
    "statusRevisao": "PENDENTE DE REVISÃO TÉCNICA"
  },
  {
    "id": "gre-e1",
    "fabricanteId": "gree",
    "marca": "Gree",
    "codigo": "E1",
    "linhaModeloAplicavel": "Linhas Gree (confirmar revisão R-410A vs. R-32)",
    "tecnologia": "Ambos",
    "descricaoCurta": "Proteção por alta pressão no sistema",
    "causaDocumentada": "Relacionada à alta pressão de condensação, obstrução de troca térmica ou excesso de fluido conforme manuais Gree.",
    "acaoSeguraRecomendada": "Observar visualmente se a condensadora está obstruída ou em nicho sem ventilação; consultar manual da série.",
    "limitacao": "Validar diretamente no PDF da linha comercializada no Brasil em gree.com.br/manuais.",
    "referenciasIds": [
      "ref-gree-manuais"
    ],
    "secaoReferencia": "Materiais Técnicos Gree",
    "versaoDoc": "Catálogo 2026",
    "dataConsulta": "2026-12-28",
    "risco": "Alto",
    "statusRevisao": "PENDENTE DE REVISÃO TÉCNICA"
  },
  {
    "id": "gre-e2",
    "fabricanteId": "gree",
    "marca": "Gree",
    "codigo": "E2",
    "linhaModeloAplicavel": "Linhas Gree (confirmar manual do modelo)",
    "tecnologia": "Ambos",
    "descricaoCurta": "Proteção contra congelamento da unidade interna",
    "causaDocumentada": "Pode ser acionada por baixo fluxo de ar (filtro/serpentina sujos) ou baixa carga de fluido.",
    "acaoSeguraRecomendada": "Desligar refrigeração, inspecionar filtros de ar e aguardar descongelamento natural antes de nova análise.",
    "limitacao": "Não medir pressão com serpentina congelada.",
    "referenciasIds": [
      "ref-gree-manuais"
    ],
    "secaoReferencia": "Materiais Técnicos Gree",
    "versaoDoc": "Catálogo 2026",
    "dataConsulta": "2026-12-28",
    "risco": "Médio",
    "statusRevisao": "PENDENTE DE REVISÃO TÉCNICA"
  },
  {
    "id": "gre-e5",
    "fabricanteId": "gree",
    "marca": "Gree",
    "codigo": "E5",
    "linhaModeloAplicavel": "Linhas Gree (confirmar manual do modelo)",
    "tecnologia": "Ambos",
    "descricaoCurta": "Proteção elétrica (tensão ou sobrecorrente conforme série)",
    "causaDocumentada": "Variação de tensão de rede ou proteção contra sobrecorrente conforme a família de produto.",
    "acaoSeguraRecomendada": "Registrar se o erro coincide com horários de pico elétrico e acionar profissional habilitado (NR-10).",
    "limitacao": "Não estabelecer limites fixos de tensão sem etiqueta do modelo.",
    "referenciasIds": [
      "ref-gree-manuais"
    ],
    "secaoReferencia": "Materiais Técnicos Gree",
    "versaoDoc": "Catálogo 2026",
    "dataConsulta": "2026-12-28",
    "risco": "Alto",
    "statusRevisao": "PENDENTE DE REVISÃO TÉCNICA"
  },
  {
    "id": "gre-e6",
    "fabricanteId": "gree",
    "marca": "Gree",
    "codigo": "E6",
    "linhaModeloAplicavel": "Linhas Gree Inverter / Lomo (confirmar modelo BR)",
    "tecnologia": "Inverter",
    "descricaoCurta": "Falha de comunicação entre evaporadora e condensadora",
    "causaDocumentada": "Associada a cabo de interligação, mal contato ou alimentação da unidade externa.",
    "acaoSeguraRecomendada": "Documentar o modelo e encaminhar inspeção elétrica/cabo de sinal por profissional qualificado.",
    "limitacao": "Confirmar diagrama específico no manual da unidade instalada.",
    "referenciasIds": [
      "ref-gree-manuais",
      "ref-gree-lomo-r32"
    ],
    "secaoReferencia": "Espelho Lomo R32 / Portal Gree",
    "versaoDoc": "2022-02",
    "dataConsulta": "2026-12-28",
    "risco": "Alto",
    "statusRevisao": "PENDENTE DE REVISÃO TÉCNICA"
  },
  {
    "id": "gre-f0",
    "fabricanteId": "gree",
    "marca": "Gree",
    "codigo": "F0",
    "linhaModeloAplicavel": "Confirmar modelo específico Gree",
    "tecnologia": "Ambos",
    "descricaoCurta": "Possível baixa carga de fluido refrigerante (confirmar série)",
    "causaDocumentada": "Mantido da v1.0; pendente de confirmação direta no PDF brasileiro da linha instalada.",
    "acaoSeguraRecomendada": "Desligar e procurar sinais visuais externos (gelo/óleo); encaminhar para especialista.",
    "limitacao": "Não realizar recarga sem localizar vazamento.",
    "referenciasIds": [
      "ref-gree-manuais"
    ],
    "secaoReferencia": "Materiais Técnicos Gree",
    "versaoDoc": "Pendente",
    "dataConsulta": "2026-12-28",
    "risco": "Alto",
    "statusRevisao": "PENDENTE DE REVISÃO TÉCNICA"
  },
  {
    "id": "gre-h6",
    "fabricanteId": "gree",
    "marca": "Gree",
    "codigo": "H6",
    "linhaModeloAplicavel": "Linha Lomo R32 Inverter / equivalentes (confirmar BR)",
    "tecnologia": "Inverter",
    "descricaoCurta": "Proteção por bloqueio/feedback do motor ventilador interno",
    "causaDocumentada": "Manual técnico Lomo R32 (p. 159) associa H6 ao bloqueio/ausência de feedback do motor do ventilador interno.",
    "acaoSeguraRecomendada": "Com o aparelho desenergizado, verificar visualmente se há obstrução na turbina/saída de ar e confirmar no manual BR.",
    "limitacao": "Referência oriunda de espelho internacional; validar equivalência no modelo BR.",
    "referenciasIds": [
      "ref-gree-lomo-r32",
      "ref-gree-manuais"
    ],
    "secaoReferencia": "p. 159 (Service Manual Lomo R32)",
    "versaoDoc": "2022-02",
    "dataConsulta": "2026-12-28",
    "risco": "Médio",
    "statusRevisao": "PENDENTE DE REVISÃO TÉCNICA"
  },
  {
    "id": "dai-l5",
    "fabricanteId": "daikin",
    "marca": "Daikin",
    "codigo": "L5",
    "linhaModeloAplicavel": "Série SM-TS3 / VRV / Inverter (confirmar modelo)",
    "tecnologia": "Inverter",
    "descricaoCurta": "Sobrecorrente instantânea no inversor / compressor",
    "causaDocumentada": "Tabela Daikin SM-TS3 associa L5 à sobrecorrente momentânea do compressor inverter.",
    "acaoSeguraRecomendada": "Desenergizar e encaminhar para técnico especializado em sistemas Inverter Daikin.",
    "limitacao": "Risco elétrico elevado no circuito inverter/IPM.",
    "referenciasIds": [
      "ref-daikin-sm-ts3",
      "ref-daikin-downloads"
    ],
    "secaoReferencia": "Simple Self-Diagnosis SM-TS3",
    "versaoDoc": "SM-TS3",
    "dataConsulta": "2026-12-28",
    "risco": "Alto",
    "statusRevisao": "PENDENTE DE REVISÃO TÉCNICA"
  },
  {
    "id": "dai-a6",
    "fabricanteId": "daikin",
    "marca": "Daikin",
    "codigo": "A6",
    "linhaModeloAplicavel": "Série SM-TS3 (confirmar modelo BR)",
    "tecnologia": "Inverter",
    "descricaoCurta": "Anormalidade no motor do ventilador interno",
    "causaDocumentada": "Tabela Daikin SM-TS3 relaciona A6 a falha/sobrecarga no motor ventilador da unidade interna.",
    "acaoSeguraRecomendada": "Verificar obstrução aparente na saída de ar e confirmar código no manual do modelo instalado.",
    "limitacao": "Confirmar aplicabilidade na linha Hi Wall comercializada no Brasil.",
    "referenciasIds": [
      "ref-daikin-sm-ts3",
      "ref-daikin-downloads"
    ],
    "secaoReferencia": "Simple Self-Diagnosis SM-TS3",
    "versaoDoc": "SM-TS3",
    "dataConsulta": "2026-12-28",
    "risco": "Médio",
    "statusRevisao": "PENDENTE DE REVISÃO TÉCNICA"
  },
  {
    "id": "elg-e1",
    "fabricanteId": "elgin",
    "marca": "Elgin",
    "codigo": "E1",
    "linhaModeloAplicavel": "DIVERGENTE: Eco Inverter III (sensor ambiente) vs. Eco Life (comunicação)",
    "tecnologia": "Inverter",
    "descricaoCurta": "ATENÇÃO: significado diverge conforme a linha Elgin!",
    "causaDocumentada": "Manual HW Eco Inverter III (Rev. H, p. 34) define E1 como falha no sensor de temperatura ambiente interno. Já o boletim SAC Eco Life Inverter (2021) define E1 como falha de comunicação entre unidades.",
    "acaoSeguraRecomendada": "Obrigatório identificar a linha exata na etiqueta lateral e baixar o manual correspondente no Download Center Elgin.",
    "limitacao": "NUNCA diagnosticar E1 na Elgin sem confirmar se a unidade é Eco Inverter II, III ou Eco Life.",
    "referenciasIds": [
      "ref-elgin-eco3",
      "ref-elgin-download"
    ],
    "secaoReferencia": "p. 34 (HW Eco Inverter III)",
    "versaoDoc": "Rev. H",
    "dataConsulta": "2026-12-28",
    "risco": "Alto",
    "statusRevisao": "PENDENTE DE REVISÃO TÉCNICA"
  },
  {
    "id": "elg-e2",
    "fabricanteId": "elgin",
    "marca": "Elgin",
    "codigo": "E2",
    "linhaModeloAplicavel": "Confirmar linha específica Elgin",
    "tecnologia": "Ambos",
    "descricaoCurta": "Possível falha de sensor de serpentina (confirmar manual)",
    "causaDocumentada": "Registro preliminar oriundo da v1.0; pendente de confirmação oficial por linha no Download Center Elgin.",
    "acaoSeguraRecomendada": "Confirmar código exato do modelo na etiqueta e consultar manual correspondente.",
    "limitacao": "Significado varia entre linhas residenciais Elgin.",
    "referenciasIds": [
      "ref-elgin-download"
    ],
    "secaoReferencia": "Download Center Elgin",
    "versaoDoc": "Pendente",
    "dataConsulta": "2026-12-28",
    "risco": "Médio",
    "statusRevisao": "PENDENTE DE REVISÃO TÉCNICA"
  },
  {
    "id": "elg-e4",
    "fabricanteId": "elgin",
    "marca": "Elgin",
    "codigo": "E4",
    "linhaModeloAplicavel": "Confirmar linha (ex.: Eco Life Inverter vs. outras)",
    "tecnologia": "Inverter",
    "descricaoCurta": "Possível falha de sensor ambiente / comunicação (varia por linha)",
    "causaDocumentada": "Boletins Elgin indicam variação entre linhas (sensor ambiente na Eco Life Inverter; outros códigos em gerações diferentes).",
    "acaoSeguraRecomendada": "Consultar o manual exato da unidade e registrar o CTI quando em garantia.",
    "limitacao": "Não extrapolar para toda a marca Elgin.",
    "referenciasIds": [
      "ref-elgin-download",
      "ref-elgin-eco2-wifi"
    ],
    "secaoReferencia": "Download Center / CTI Elgin",
    "versaoDoc": "Pendente",
    "dataConsulta": "2026-12-28",
    "risco": "Médio",
    "statusRevisao": "PENDENTE DE REVISÃO TÉCNICA"
  },
  {
    "id": "elg-e6",
    "fabricanteId": "elgin",
    "marca": "Elgin",
    "codigo": "E6",
    "linhaModeloAplicavel": "Confirmar linha específica Elgin",
    "tecnologia": "Inverter",
    "descricaoCurta": "Possível erro de comunicação interna/externa (confirmar modelo)",
    "causaDocumentada": "Registro preliminar oriundo da v1.0; confirmar no manual da linha instalada.",
    "acaoSeguraRecomendada": "Anotar etiqueta completa e encaminhar verificação elétrica habilitada.",
    "limitacao": "Pendente de validação por linha comercializada no Brasil.",
    "referenciasIds": [
      "ref-elgin-download"
    ],
    "secaoReferencia": "Download Center Elgin",
    "versaoDoc": "Pendente",
    "dataConsulta": "2026-12-28",
    "risco": "Alto",
    "statusRevisao": "PENDENTE DE REVISÃO TÉCNICA"
  },
  {
    "id": "elg-ec",
    "fabricanteId": "elgin",
    "marca": "Elgin",
    "codigo": "EC",
    "linhaModeloAplicavel": "Linhas Elgin Eco Life / equivalentes (confirmar modelo)",
    "tecnologia": "Inverter",
    "descricaoCurta": "Possível detecção de vazamento de refrigerante",
    "causaDocumentada": "Associado à detecção de baixa eficiência/vazamento em boletins de suporte Elgin.",
    "acaoSeguraRecomendada": "Desligar, inspecionar visualmente marcas de óleo/gelo e acionar técnico qualificado.",
    "limitacao": "Não realizar recarga sem diagnóstico e reparo de estanqueidade.",
    "referenciasIds": [
      "ref-elgin-download"
    ],
    "secaoReferencia": "Download Center Elgin",
    "versaoDoc": "Pendente",
    "dataConsulta": "2026-12-28",
    "risco": "Alto",
    "statusRevisao": "PENDENTE DE REVISÃO TÉCNICA"
  },
  {
    "id": "elg-f3",
    "fabricanteId": "elgin",
    "marca": "Elgin",
    "codigo": "F3",
    "linhaModeloAplicavel": "Confirmar linha (ex.: Eco Life Inverter)",
    "tecnologia": "Inverter",
    "descricaoCurta": "Possível falha em sensor de saída de ar / externo",
    "causaDocumentada": "Registro preliminar oriundo da v1.0; boletim Eco Life cita sensor de saída de ar.",
    "acaoSeguraRecomendada": "Confirmar nome exato do sensor no diagrama da etiqueta interna antes de substituir peça.",
    "limitacao": "Pode variar entre modelos On/Off e Inverter.",
    "referenciasIds": [
      "ref-elgin-download"
    ],
    "secaoReferencia": "Download Center Elgin",
    "versaoDoc": "Pendente",
    "dataConsulta": "2026-12-28",
    "risco": "Médio",
    "statusRevisao": "PENDENTE DE REVISÃO TÉCNICA"
  }
];

export const PENDING_INSTALLATION_RECORDS = [
  {
    "id": "inst-lg-dual-inverter",
    "fabricanteId": "lg",
    "fabricanteNome": "LG",
    "linha": "Dual Inverter",
    "modeloEvaporadora": "Confirmar etiqueta (série S4)",
    "modeloCondensadora": "Confirmar etiqueta (série S4)",
    "capacidadeBtu": 12000,
    "tensaoNominal": "Confirmar etiqueta (127V / 220V)",
    "tecnologia": "Inverter",
    "fluidoRefrigerante": "R-410A / R-32 (conforme ano)",
    "specs": null,
    "referenciaId": "ref-lg-manuais-sistema",
    "manualUrl": "https://www.lg.com/br/suporte/manuais-sistema/",
    "edicaoManual": "Portal ativo — confirmar revisão do modelo",
    "paginaReferencia": "Seção Instalação / Tubulação",
    "dataConsulta": "2026-12-28",
    "statusRevisao": "Fonte documental identificada"
  },
  {
    "id": "inst-samsung-windfree",
    "fabricanteId": "samsung",
    "fabricanteNome": "Samsung",
    "linha": "WindFree / Digital Inverter",
    "modeloEvaporadora": "Confirmar código AR completo",
    "modeloCondensadora": "Confirmar código AR completo",
    "capacidadeBtu": 12000,
    "tensaoNominal": "Confirmar etiqueta do modelo",
    "tecnologia": "Inverter",
    "fluidoRefrigerante": "R-410A / R-32 (conforme ano)",
    "specs": null,
    "referenciaId": "ref-samsung-manuais",
    "manualUrl": "https://www.samsung.com/br/support/user-manuals-and-guide/",
    "edicaoManual": "Portal ativo — confirmar revisão do modelo",
    "paginaReferencia": "Manual de Instalação específico",
    "dataConsulta": "2026-12-28",
    "statusRevisao": "Fonte documental identificada"
  },
  {
    "id": "inst-midea-liva-12k",
    "fabricanteId": "midea",
    "fabricanteNome": "Midea",
    "linha": "Liva Inverter",
    "modeloEvaporadora": "42VFCA12M5",
    "modeloCondensadora": "38VFCA12M5",
    "capacidadeBtu": 12000,
    "tensaoNominal": "Confirmar etiqueta do modelo",
    "tecnologia": "Inverter",
    "fluidoRefrigerante": "Confirmar etiqueta do modelo",
    "specs": null,
    "referenciaId": "ref-midea-liva",
    "manualUrl": "https://img.mideadobrasil.com.br/downloads_docs/794f8-IOM-SHW-Midea-Liva-Inverter-A-03-15--print-.pdf",
    "edicaoManual": "Rev. A — 03/2015",
    "paginaReferencia": "Seção Instalação e Especificações",
    "dataConsulta": "2026-12-28",
    "statusRevisao": "Pendente de revisão técnica"
  },
  {
    "id": "inst-midea-xtremesave-30k",
    "fabricanteId": "midea",
    "fabricanteNome": "Midea",
    "linha": "Xtreme Save",
    "modeloEvaporadora": "Confirmar código interno (30k Q/F)",
    "modeloCondensadora": "Confirmar código externo (30k Q/F)",
    "capacidadeBtu": 30000,
    "tensaoNominal": "Confirmar etiqueta do modelo",
    "tecnologia": "Inverter",
    "fluidoRefrigerante": "Confirmar etiqueta do modelo",
    "specs": null,
    "referenciaId": "ref-midea-xtremesave",
    "manualUrl": "https://conteudo.midea.com.br/manuais/ar-condicionado-split-inverter-30000-btu-xtremesave-quente-e-frio-midea.pdf",
    "edicaoManual": "PDF oficial — revisão integral pendente",
    "paginaReferencia": "Seção Instalação / Dimensões",
    "dataConsulta": "2026-12-28",
    "statusRevisao": "Pendente de revisão técnica"
  },
  {
    "id": "inst-gree-gtop-gclassic",
    "fabricanteId": "gree",
    "fabricanteNome": "Gree",
    "linha": "G-Top / G-Classic",
    "modeloEvaporadora": "Confirmar catálogo Gree 2026",
    "modeloCondensadora": "Confirmar catálogo Gree 2026",
    "capacidadeBtu": null,
    "tensaoNominal": "Confirmar etiqueta do modelo",
    "tecnologia": "Inverter",
    "fluidoRefrigerante": "R-32 / R-410A (conforme versão)",
    "specs": null,
    "referenciaId": "ref-gree-manuais",
    "manualUrl": "https://gree.com.br/manuais/",
    "edicaoManual": "Catálogo 2026",
    "paginaReferencia": "Manual técnico da linha",
    "dataConsulta": "2026-12-28",
    "statusRevisao": "Fonte documental identificada"
  },
  {
    "id": "inst-daikin-fths-atxn",
    "fabricanteId": "daikin",
    "fabricanteNome": "Daikin",
    "linha": "Exclusive / ATXN-L",
    "modeloEvaporadora": "Série FTHS / ATXN-L / FTXC-C",
    "modeloCondensadora": "Série correspondente (confirmar etiqueta)",
    "capacidadeBtu": null,
    "tensaoNominal": "Confirmar etiqueta do modelo",
    "tecnologia": "Inverter",
    "fluidoRefrigerante": "R-410A / R-32 (conforme série)",
    "specs": null,
    "referenciaId": "ref-daikin-downloads",
    "manualUrl": "https://www.daikin.com.br/profissionais/downloads",
    "edicaoManual": "Downloads Profissionais",
    "paginaReferencia": "Manual de Instalação específico",
    "dataConsulta": "2026-12-28",
    "statusRevisao": "Fonte documental identificada"
  },
  {
    "id": "inst-elgin-eco-inverter-3",
    "fabricanteId": "elgin",
    "fabricanteNome": "Elgin",
    "linha": "Eco Inverter III",
    "modeloEvaporadora": "HW Eco Inverter III (confirmar sufixo)",
    "modeloCondensadora": "HW Eco Inverter III (confirmar sufixo)",
    "capacidadeBtu": null,
    "tensaoNominal": "Confirmar etiqueta do modelo",
    "tecnologia": "Inverter",
    "fluidoRefrigerante": "Confirmar etiqueta do modelo",
    "specs": null,
    "referenciaId": "ref-elgin-eco3",
    "manualUrl": "https://www.leverosintegra.com.br/download/manuais/elgin/manual-de-instalacao-hw-eco-inverter-III-final-H-elgin.pdf",
    "edicaoManual": "Rev. H",
    "paginaReferencia": "Seção Instalação e Elétrica",
    "dataConsulta": "2026-12-28",
    "statusRevisao": "Pendente de revisão técnica"
  },
  {
    "id": "inst-elgin-eco-inverter-2-30k",
    "fabricanteId": "elgin",
    "fabricanteNome": "Elgin",
    "linha": "Eco Inverter II Wi-Fi",
    "modeloEvaporadora": "Eco Inverter II 30k Q/F Wi-Fi",
    "modeloCondensadora": "Confirmar etiqueta externa",
    "capacidadeBtu": 30000,
    "tensaoNominal": "220V (confirmar etiqueta)",
    "tecnologia": "Inverter",
    "fluidoRefrigerante": "Confirmar etiqueta do modelo",
    "specs": null,
    "referenciaId": "ref-elgin-eco2-wifi",
    "manualUrl": "https://cdn.leroymerlin.com.br/medias/document-3024383819-installation-guide-ar-condicionado-split-inverter-quente-e-frio-30000-btus-com-wi-fi-220v-eco-inverter-ii-wi-fi-elgin.pdf",
    "edicaoManual": "Eco Inverter II",
    "paginaReferencia": "Guia de instalação específico",
    "dataConsulta": "2026-12-28",
    "statusRevisao": "Pendente de revisão técnica"
  }
];

export function getAllPendingCatalogItems(): PendingCatalogItem[] {
  const cards: PendingCatalogItem[] = PENDING_DIAGNOSTIC_CARDS.map((c) => ({
    entityType: 'card',
    entityId: String(c.id),
    titulo: String(c.titulo),
    fabricante: String(c.fabricanteId),
    linhaModelo: String(c.linhasModelos),
    statusInicial: 'Pendente de revisão',
    fonteReferencia: String(c.secaoReferencia),
    versaoDoc: String(c.versaoDoc),
    dataConsulta: String(c.dataConsulta),
    risco: String(c.risco),
    bloqueadoOperacional: Boolean(c.bloqueadoOperacional),
    dadosOriginais: c as unknown as Record<string, unknown>,
  }));

  const codes: PendingCatalogItem[] = PENDING_ERROR_CODES.map((e) => ({
    entityType: 'error_code',
    entityId: String(e.id),
    titulo: String(e.marca) + ' ' + String(e.codigo) + ' — ' + String(e.descricaoCurta),
    fabricante: String(e.fabricanteId),
    linhaModelo: String(e.linhaModeloAplicavel),
    statusInicial: 'Pendente de revisão',
    fonteReferencia: String(e.secaoReferencia),
    versaoDoc: String(e.versaoDoc),
    dataConsulta: String(e.dataConsulta),
    risco: String(e.risco),
    dadosOriginais: e as unknown as Record<string, unknown>,
  }));

  const installs: PendingCatalogItem[] = PENDING_INSTALLATION_RECORDS.map((r) => ({
    entityType: 'installation',
    entityId: String(r.id),
    titulo: String(r.fabricanteNome) + ' — ' + String(r.linha),
    fabricante: String(r.fabricanteId),
    linhaModelo: String(r.modeloEvaporadora) + ' / ' + String(r.modeloCondensadora),
    statusInicial:
      r.statusRevisao === 'Fonte documental identificada'
        ? 'Fonte documental identificada'
        : 'Pendente de revisão',
    fonteReferencia: String(r.paginaReferencia),
    versaoDoc: String(r.edicaoManual),
    dataConsulta: String(r.dataConsulta),
    dadosOriginais: r as unknown as Record<string, unknown>,
  }));

  return [...installs, ...cards, ...codes];
}
