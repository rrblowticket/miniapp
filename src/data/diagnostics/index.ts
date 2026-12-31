import type { KnowledgeCard } from '../../types/knowledge';

/**
 * Fichas de diagnóstico seguras e documentadas para consulta no aplicativo.
 * Registros pendentes de revisão técnica ou bloqueados operacionalmente permanecem
 * isolados exclusivamente no servidor (server/data/pendingCatalog.ts).
 */
export const KNOWLEDGE_CARDS: KnowledgeCard[] = [
  {
    "id": "diag-identificacao-equipamento",
    "titulo": "Identificação completa do equipamento e da etiqueta técnica",
    "categoriaId": "preventiva-seguranca",
    "fabricanteId": "multimarcas",
    "linhasModelos": "Todos os modelos Split Hi Wall (On/Off e Inverter)",
    "tecnologia": "Ambos",
    "sintomaObservado": "Atendimento iniciado sem confirmação do modelo exato, fluido refrigerante ou tensão nominal.",
    "descricao": "Primeiro passo obrigatório antes de qualquer consulta de código ou pedido de peça: registrar fabricante, linha, código completo da evaporadora e da condensadora.",
    "ilustracaoId": "identificacao",
    "causasFundamentadas": [
      "Códigos idênticos podem ter significados diferentes dentro da mesma marca (ex.: Elgin E1).",
      "Peças como sensores, placas e motores variam conforme revisão e ano de fabricação."
    ],
    "limitacoes": "Não substitui o manual oficial do equipamento. Etiquetas apagadas exigem consulta à nota fiscal ou série interna.",
    "observacoesCampo": [
      "Fotografar etiqueta da unidade interna e da unidade externa.",
      "Anotar tipo de fluido indicado na etiqueta (ex.: R-410A, R-32).",
      "Registrar se há código de erro no display ou padrão de LEDs piscando."
    ],
    "pontosInvestigacao": [
      {
        "id": "id-1",
        "etapa": "Identificação",
        "texto": "Registrar fabricante, linha e código exato da unidade interna."
      },
      {
        "id": "id-2",
        "etapa": "Identificação",
        "texto": "Registrar código da unidade externa (quando acessível com segurança)."
      },
      {
        "id": "id-3",
        "etapa": "Documentação",
        "texto": "Localizar o manual oficial correspondente ao modelo exato."
      },
      {
        "id": "id-4",
        "etapa": "Registro",
        "texto": "Anotar fluido refrigerante, tensão nominal e número de série."
      },
      {
        "id": "id-5",
        "etapa": "Conclusão",
        "texto": "Registrar informações pendentes antes de avançar para o diagnóstico."
      }
    ],
    "referenciasIds": [
      "ref-lg-manuais",
      "ref-samsung-erros",
      "ref-elgin-eco2-wifi"
    ],
    "secaoReferencia": "Identificação e CTI",
    "versaoDoc": "2026-12-28",
    "dataConsulta": "2026-12-28",
    "risco": "Baixo",
    "bloqueadoOperacional": false,
    "statusRevisao": "DOCUMENTADO",
    "palavrasChave": [
      "etiqueta",
      "modelo",
      "série",
      "fluido",
      "identificação",
      "cti"
    ],
    "historicoAlteracoes": [
      {
        "data": "2026-12-28",
        "autor": "Equipe Split Pro",
        "descricao": "Criação da ficha original na v2.0."
      }
    ]
  },
  {
    "id": "diag-nao-gela-triagem",
    "titulo": "Equipamento liga e ventila, mas não refrigera",
    "categoriaId": "nao-gela",
    "fabricanteId": "multimarcas",
    "linhasModelos": "Splits Hi Wall On/Off e Inverter",
    "tecnologia": "Ambos",
    "sintomaObservado": "Unidade interna sopra ar em temperatura próxima à do ambiente sem queda perceptível de conforto.",
    "descricao": "Ficha de triagem visual inicial para separar erros de configuração, obstrução de fluxo de ar e falhas externas antes de solicitar medições invasivas.",
    "ilustracaoId": "split-geral",
    "causasFundamentadas": [
      "Modo de operação incorreto (ventilação ou temperatura programada acima da ambiente).",
      "Filtros ou passagem de ar da evaporadora obstruídos por poeira.",
      "Unidade externa obstruída ou sem acionamento aparente."
    ],
    "limitacoes": "Não estabelece valores universais de pressão, corrente ou diferença de temperatura (delta T). Consulte o manual do modelo.",
    "observacoesCampo": [
      "Conferir modo selecionado no controle remoto (Cool / Refrigeração).",
      "Observar se o ar sai com força uniforme ao longo de toda a aleta.",
      "Verificar se a condensadora aparenta estar ligada e com área externa livre."
    ],
    "pontosInvestigacao": [
      {
        "id": "ng-1",
        "etapa": "Equipamento",
        "texto": "Confirmar fabricante, modelo e tecnologia (On/Off ou Inverter)."
      },
      {
        "id": "ng-2",
        "etapa": "Sintoma",
        "texto": "Registrar modo de operação, temperatura ajustada e velocidade do ventilador."
      },
      {
        "id": "ng-3",
        "etapa": "Documentação",
        "texto": "Confirmar condições normais de operação no manual do usuário."
      },
      {
        "id": "ng-4",
        "etapa": "Avaliação visual",
        "texto": "Inspecionar filtros de ar e possíveis obstruções nas entradas/saídas."
      },
      {
        "id": "ng-5",
        "etapa": "Pendências",
        "texto": "Anotar se a condensadora parte e encaminhar medição técnica se persistir."
      },
      {
        "id": "ng-6",
        "etapa": "Conclusão",
        "texto": "Registrar observações profissionais sem condenar peças sem evidência."
      }
    ],
    "referenciasIds": [
      "ref-midea-suporte",
      "ref-daikin-fths",
      "ref-gree-manuais"
    ],
    "secaoReferencia": "Condições de operação e manutenção",
    "versaoDoc": "2026-12-28",
    "dataConsulta": "2026-12-28",
    "risco": "Baixo",
    "bloqueadoOperacional": false,
    "statusRevisao": "DOCUMENTADO",
    "palavrasChave": [
      "não gela",
      "não refrigera",
      "vento morno",
      "filtro",
      "modo cool"
    ],
    "historicoAlteracoes": [
      {
        "data": "2026-12-28",
        "autor": "Equipe Split Pro",
        "descricao": "Refatorada da v1.0 removendo faixa fixa de delta T (8–12 °C)."
      }
    ]
  },
  {
    "id": "diag-refrigeracao-insuficiente",
    "titulo": "Refrigeração insuficiente em horários mais quentes",
    "categoriaId": "refrigeracao-insuficiente",
    "fabricanteId": "multimarcas",
    "linhasModelos": "Splits residenciais e comerciais leves",
    "tecnologia": "Ambos",
    "sintomaObservado": "O aparelho resfria em parte, mas não alcança ou demora muito para atingir o conforto esperado.",
    "descricao": "Ajuda a distinguir limitação de carga térmica/ambiente (portas abertas, insolação intensa, condensadora abafada) de falha do equipamento.",
    "ilustracaoId": "fluxo-ar",
    "causasFundamentadas": [
      "Recirculação de ar quente na unidade externa instalada em local confinado.",
      "Acúmulo de sujeira reduzindo a troca de calor nas unidades interna ou externa.",
      "Capacidade nominal abaixo da carga térmica real do ambiente."
    ],
    "limitacoes": "Cálculo simplificado de BTUs não substitui projeto de carga térmica conforme normas aplicáveis.",
    "observacoesCampo": [
      "Anotar orientação solar, área aproximada e número de pessoas/equipamentos.",
      "Verificar se portas, janelas ou aberturas permanecem abertas durante o uso.",
      "Observar se o sintoma piora apenas no período da tarde."
    ],
    "pontosInvestigacao": [
      {
        "id": "ri-1",
        "etapa": "Equipamento",
        "texto": "Identificar capacidade nominal (BTU/h) na etiqueta do equipamento."
      },
      {
        "id": "ri-2",
        "etapa": "Contexto",
        "texto": "Registrar horário de pico, incidência solar e uso do ambiente."
      },
      {
        "id": "ri-3",
        "etapa": "Fluxo de ar",
        "texto": "Verificar limpeza de filtros e desobstrução das unidades."
      },
      {
        "id": "ri-4",
        "etapa": "Documentação",
        "texto": "Conferir folgas mínimas de instalação indicadas no manual."
      },
      {
        "id": "ri-5",
        "etapa": "Conclusão",
        "texto": "Registrar se há indício de subdimensionamento ou necessidade de visita técnica."
      }
    ],
    "referenciasIds": [
      "ref-midea-cassete",
      "ref-elgin-eco2-wifi"
    ],
    "secaoReferencia": "Local de instalação e ventilação",
    "versaoDoc": "2026-12-28",
    "dataConsulta": "2026-12-28",
    "risco": "Baixo",
    "bloqueadoOperacional": false,
    "statusRevisao": "DOCUMENTADO",
    "palavrasChave": [
      "refrigeração insuficiente",
      "demora gelar",
      "sol da tarde",
      "carga térmica",
      "subdimensionado"
    ],
    "historicoAlteracoes": [
      {
        "data": "2026-12-28",
        "autor": "Equipe Split Pro",
        "descricao": "Criação da ficha original na v2.0."
      }
    ]
  },
  {
    "id": "diag-vazamento-agua",
    "titulo": "Evaporadora pingando água para dentro do ambiente",
    "categoriaId": "vazamento-agua",
    "fabricanteId": "multimarcas",
    "linhasModelos": "Splits Hi Wall (todas as marcas)",
    "tecnologia": "Ambos",
    "sintomaObservado": "Gotejamento frontal, lateral ou escorrimento na parede abaixo da unidade interna.",
    "descricao": "Organiza a verificação visual do percurso do condensado: nivelamento, bandeja, saída de drenagem e possíveis obstruções.",
    "ilustracaoId": "drenagem",
    "causasFundamentadas": [
      "Obstrução parcial ou total na mangueira de dreno ou na saída da bandeja.",
      "Contra-inclinação ou dobra na linha de drenagem.",
      "Unidade instalada fora de nível ou umidade externa condensando na tubulação."
    ],
    "limitacoes": "Quando houver suspeita de congelamento da serpentina provocando transbordo, utilize a ficha específica de congelamento.",
    "observacoesCampo": [
      "Observar o ponto exato onde a água surge (frente, canto ou parede).",
      "Verificar se a ponta externa da mangueira está livre e sem submersão.",
      "Registrar se a pingadeira começa imediatamente ou após longo uso."
    ],
    "pontosInvestigacao": [
      {
        "id": "va-1",
        "etapa": "Equipamento",
        "texto": "Identificar modelo e tempo desde a última higienização."
      },
      {
        "id": "va-2",
        "etapa": "Sintoma",
        "texto": "Registrar localização exata do gotejamento (foto recomendada)."
      },
      {
        "id": "va-3",
        "etapa": "Drenagem",
        "texto": "Conferir visualmente dobras, barrigas ou obstrução na saída do dreno."
      },
      {
        "id": "va-4",
        "etapa": "Instalação",
        "texto": "Conferir nivelamento da evaporadora e inclinação prevista no manual."
      },
      {
        "id": "va-5",
        "etapa": "Conclusão",
        "texto": "Registrar pendências (higienização, ajuste de dreno ou isolamento)."
      }
    ],
    "referenciasIds": [
      "ref-elgin-eco2-wifi",
      "ref-midea-cassete"
    ],
    "secaoReferencia": "Instalação e drenagem de condensado",
    "versaoDoc": "2026-12-28",
    "dataConsulta": "2026-12-28",
    "risco": "Baixo",
    "bloqueadoOperacional": false,
    "statusRevisao": "DOCUMENTADO",
    "palavrasChave": [
      "pingando",
      "vazando água",
      "dreno",
      "bandeja",
      "nível"
    ],
    "historicoAlteracoes": [
      {
        "data": "2026-12-28",
        "autor": "Equipe Split Pro",
        "descricao": "Refatorada da v1.0 com ilustração técnica de drenagem."
      }
    ]
  },
  {
    "id": "diag-drenagem-preventiva",
    "titulo": "Inspeção de bandeja, mangueira e escoamento de dreno",
    "categoriaId": "drenagem-fluxo",
    "fabricanteId": "multimarcas",
    "linhasModelos": "Splits Hi Wall e Cassete",
    "tecnologia": "Ambos",
    "sintomaObservado": "Cheiro desagradável, escoamento lento ou histórico recorrente de retorno de água.",
    "descricao": "Checklist preventivo focado no trajeto completo da água condensada e na inspeção de pontos que acumulam biofilme/lodo.",
    "ilustracaoId": "drenagem",
    "causasFundamentadas": [
      "Acúmulo de sujeira e biofilme na bandeja coletora.",
      "Trecho horizontal longo ou sem queda contínua na tubulação de dreno.",
      "Bomba de condensado (em modelos equipados) com falha ou alarme."
    ],
    "limitacoes": "Modelos com bomba de condensado possuem recomendações próprias de instalação e manutenção.",
    "observacoesCampo": [
      "Confirmar se o escoamento é por gravidade ou por bomba de condensado.",
      "Checar se a extremidade externa do dreno recebe retorno de vento ou sujeira."
    ],
    "pontosInvestigacao": [
      {
        "id": "dr-1",
        "etapa": "Identificação",
        "texto": "Confirmar tipo de drenagem (gravidade ou bomba)."
      },
      {
        "id": "dr-2",
        "etapa": "Inspeção visual",
        "texto": "Avaliar estado geral da saída de drenagem externa."
      },
      {
        "id": "dr-3",
        "etapa": "Documentação",
        "texto": "Conferir no manual recomendações de limpeza e inclinação."
      },
      {
        "id": "dr-4",
        "etapa": "Registro",
        "texto": "Anotar necessidade de higienização completa da bandeja."
      }
    ],
    "referenciasIds": [
      "ref-midea-cassete",
      "ref-elgin-eco2-wifi"
    ],
    "secaoReferencia": "Linha hidráulica de drenagem",
    "versaoDoc": "2026-12-28",
    "dataConsulta": "2026-12-28",
    "risco": "Baixo",
    "bloqueadoOperacional": false,
    "statusRevisao": "DOCUMENTADO",
    "palavrasChave": [
      "dreno",
      "lodo",
      "bandeja",
      "odor",
      "bomba de condensado"
    ],
    "historicoAlteracoes": [
      {
        "data": "2026-12-28",
        "autor": "Equipe Split Pro",
        "descricao": "Criação da ficha original na v2.0."
      }
    ]
  },
  {
    "id": "diag-congelamento-evap",
    "titulo": "Formação de gelo na serpentina da evaporadora",
    "categoriaId": "congelamento",
    "fabricanteId": "multimarcas",
    "linhasModelos": "Splits Hi Wall (On/Off e Inverter)",
    "tecnologia": "Ambos",
    "sintomaObservado": "Presença visível de gelo branco na unidade interna e queda drástica na saída de ar.",
    "descricao": "Orientação segura para interromper o ciclo, registrar o padrão de gelo e descartar restrição de fluxo de ar antes de qualquer avaliação invasiva.",
    "ilustracaoId": "evaporadora",
    "causasFundamentadas": [
      "Filtros ou serpentina obstruídos reduzindo a passagem de ar.",
      "Baixa velocidade da ventilação interna.",
      "Anomalia em sensor de temperatura ou baixa carga de fluido (exige análise especializada)."
    ],
    "limitacoes": "Não recomenda medições de pressão ou carga com serpentina congelada. Intervenções no circuito selado exigem profissional qualificado.",
    "observacoesCampo": [
      "Fotografar se o gelo é uniforme ou concentrado apenas em parte da serpentina.",
      "Registrar se o gelo surge após poucos minutos ou horas de funcionamento."
    ],
    "pontosInvestigacao": [
      {
        "id": "cg-1",
        "etapa": "Segurança",
        "texto": "Desligar modo refrigeração e aguardar degelo completo antes de avaliar."
      },
      {
        "id": "cg-2",
        "etapa": "Fluxo de ar",
        "texto": "Inspecionar filtros e obstruções aparentes na entrada/saída de ar."
      },
      {
        "id": "cg-3",
        "etapa": "Registro",
        "texto": "Anotar se a ventilação interna aparenta redução de força ou ruído."
      },
      {
        "id": "cg-4",
        "etapa": "Documentação",
        "texto": "Consultar código de proteção anti-congelamento no manual (ex.: Gree E2)."
      },
      {
        "id": "cg-5",
        "etapa": "Encaminhamento",
        "texto": "Encaminhar para avaliação frigorífica caso persista com fluxo livre."
      }
    ],
    "referenciasIds": [
      "ref-gree-manuais",
      "ref-lg-ch38"
    ],
    "secaoReferencia": "Proteção anti-congelamento / CH38",
    "versaoDoc": "2026-12-28",
    "dataConsulta": "2026-12-28",
    "risco": "Médio",
    "bloqueadoOperacional": false,
    "statusRevisao": "DOCUMENTADO",
    "palavrasChave": [
      "gelo",
      "congelamento",
      "serpentina",
      "evaporadora",
      "degelo"
    ],
    "historicoAlteracoes": [
      {
        "data": "2026-12-28",
        "autor": "Equipe Split Pro",
        "descricao": "Refatorada da v1.0 separando triagem visual de testes invasivos."
      }
    ]
  },
  {
    "id": "diag-controle-remoto",
    "titulo": "Aparelho não responde ao controle remoto",
    "categoriaId": "controle-remoto",
    "fabricanteId": "multimarcas",
    "linhasModelos": "Splits Hi Wall com controle infravermelho",
    "tecnologia": "Ambos",
    "sintomaObservado": "Comandos do controle não geram bip nem alteram estado da unidade interna.",
    "descricao": "Verificação rápida e segura para diferenciar falta de pilha, bloqueio do controle ou obstrução do receptor infravermelho.",
    "ilustracaoId": "evaporadora",
    "causasFundamentadas": [
      "Pilhas fracas, invertidas ou com oxidação nos contatos.",
      "Obstáculos físicos (cortina, móvel) entre o transmissor e o painel.",
      "Interferência luminosa forte ou falha na placa receptora (exige técnico)."
    ],
    "limitacoes": "Não abrir a carenagem para medir placa receptora sem desenergização e capacitação.",
    "observacoesCampo": [
      "Testar o funcionamento das pilhas (trocar ambas simultaneamente).",
      "Verificar se o visor do controle acende claramente e sem ícone de cadeado."
    ],
    "pontosInvestigacao": [
      {
        "id": "cr-1",
        "etapa": "Controle",
        "texto": "Confirmar estado das pilhas e ausência de oxidação no compartimento."
      },
      {
        "id": "cr-2",
        "etapa": "Linha de visada",
        "texto": "Testar comando próximo à unidade e sem obstáculos frontais."
      },
      {
        "id": "cr-3",
        "etapa": "Documentação",
        "texto": "Consultar no manual como executar reset/desbloqueio do controle."
      },
      {
        "id": "cr-4",
        "etapa": "Registro",
        "texto": "Anotar se o botão manual da evaporadora responde normalmente."
      },
      {
        "id": "cr-5",
        "etapa": "Conclusão",
        "texto": "Registrar se a suspeita recai no controle ou no receptor interno."
      }
    ],
    "referenciasIds": [
      "ref-daikin-fths",
      "ref-gree-manuais"
    ],
    "secaoReferencia": "Operação do controle remoto",
    "versaoDoc": "2026-12-28",
    "dataConsulta": "2026-12-28",
    "risco": "Baixo",
    "bloqueadoOperacional": false,
    "statusRevisao": "DOCUMENTADO",
    "palavrasChave": [
      "controle remoto",
      "pilha",
      "infravermelho",
      "não bipa",
      "bloqueio"
    ],
    "historicoAlteracoes": [
      {
        "data": "2026-12-28",
        "autor": "Equipe Split Pro",
        "descricao": "Refatorada da v1.0 removendo instrução de medição interna de 5 V DC."
      }
    ]
  },
  {
    "id": "diag-fluxo-ar-obstrucao",
    "titulo": "Fluxo de ar fraco ou irregular na evaporadora",
    "categoriaId": "drenagem-fluxo",
    "fabricanteId": "multimarcas",
    "linhasModelos": "Splits Hi Wall (todas as marcas)",
    "tecnologia": "Ambos",
    "sintomaObservado": "Saída de ar reduzida, oscilante ou concentrada apenas em um lado da abertura.",
    "descricao": "Auxilia na inspeção de filtros, aletas e posicionamento de móveis que prejudicam a circulação de ar do ambiente.",
    "ilustracaoId": "fluxo-ar",
    "causasFundamentadas": [
      "Filtros saturados de poeira.",
      "Aletas direcionadoras travadas ou móveis bloqueando retorno/descarga.",
      "Acúmulo de sujeira na turbina exigindo higienização."
    ],
    "limitacoes": "Não desmontar a turbina nem tocar em motorização sem desenergização completa.",
    "observacoesCampo": [
      "Observar se há cortinas, estantes ou tetos rebaixados próximos à unidade.",
      "Confirmar velocidade configurada no controle remoto."
    ],
    "pontosInvestigacao": [
      {
        "id": "fa-1",
        "etapa": "Ambiente",
        "texto": "Identificar obstáculos no retorno ou na descarga de ar."
      },
      {
        "id": "fa-2",
        "etapa": "Filtros",
        "texto": "Inspecionar visualmente necessidade de limpeza dos filtros."
      },
      {
        "id": "fa-3",
        "etapa": "Configuração",
        "texto": "Confirmar se não está em modo Silencioso/Sleep/Baixa."
      },
      {
        "id": "fa-4",
        "etapa": "Conclusão",
        "texto": "Registrar se é caso de limpeza preventiva ou avaliação de ventilador."
      }
    ],
    "referenciasIds": [
      "ref-midea-cassete",
      "ref-gree-manuais"
    ],
    "secaoReferencia": "Fluxo de ar e obstáculos",
    "versaoDoc": "2026-12-28",
    "dataConsulta": "2026-12-28",
    "risco": "Baixo",
    "bloqueadoOperacional": false,
    "statusRevisao": "DOCUMENTADO",
    "palavrasChave": [
      "fluxo de ar",
      "vento fraco",
      "filtro",
      "aleta",
      "turbina"
    ],
    "historicoAlteracoes": [
      {
        "data": "2026-12-28",
        "autor": "Equipe Split Pro",
        "descricao": "Criação da ficha original na v2.0."
      }
    ]
  },
  {
    "id": "diag-ruido-anormal",
    "titulo": "Ruído anormal na unidade interna ou externa",
    "categoriaId": "ruido-vibracao",
    "fabricanteId": "multimarcas",
    "linhasModelos": "Splits Hi Wall (todas as marcas)",
    "tecnologia": "Ambos",
    "sintomaObservado": "Zumbidos, atritos, estalos ou assobios diferentes do som normal de operação.",
    "descricao": "Ajuda a classificar e registrar a origem aparente do ruído (aerodinâmico, carenagem, dilatação térmica ou componente mecânico).",
    "ilustracaoId": "split-geral",
    "causasFundamentadas": [
      "Carenagem ou filtro encaixado com folga.",
      "Sujeira desequilibrando o fluxo de ar ou pás da ventilação.",
      "Estalos leves podem ser normais devido à dilatação plástica na variação térmica."
    ],
    "limitacoes": "Não inserir objetos nem abrir grades com o equipamento em funcionamento.",
    "observacoesCampo": [
      "Gravar áudio curto para histórico do atendimento.",
      "Identificar se o som ocorre continuamente ou apenas ao ligar/desligar."
    ],
    "pontosInvestigacao": [
      {
        "id": "ru-1",
        "etapa": "Localização",
        "texto": "Identificar se o ruído vem da evaporadora, condensadora ou tubulação."
      },
      {
        "id": "ru-2",
        "etapa": "Encaixes",
        "texto": "Checar se a tampa frontal e os filtros estão corretamente travados."
      },
      {
        "id": "ru-3",
        "etapa": "Documentação",
        "texto": "Consultar seção de ruídos normais de operação no manual."
      },
      {
        "id": "ru-4",
        "etapa": "Conclusão",
        "texto": "Registrar se exige desmontagem/avaliação técnica específica."
      }
    ],
    "referenciasIds": [
      "ref-midea-suporte",
      "ref-daikin-fths"
    ],
    "secaoReferencia": "Fenômenos normais de operação",
    "versaoDoc": "2026-12-28",
    "dataConsulta": "2026-12-28",
    "risco": "Baixo",
    "bloqueadoOperacional": false,
    "statusRevisao": "DOCUMENTADO",
    "palavrasChave": [
      "ruído",
      "barulho",
      "estalo",
      "zumbido",
      "assobio"
    ],
    "historicoAlteracoes": [
      {
        "data": "2026-12-28",
        "autor": "Equipe Split Pro",
        "descricao": "Criação da ficha original na v2.0."
      }
    ]
  },
  {
    "id": "diag-vibracao-condensadora",
    "titulo": "Vibração excessiva na fixação da condensadora",
    "categoriaId": "ruido-vibracao",
    "fabricanteId": "multimarcas",
    "linhasModelos": "Unidades externas Split",
    "tecnologia": "Ambos",
    "sintomaObservado": "Ressonância transmitida à parede, suporte metálico ou estrutura da laje.",
    "descricao": "Checklist visual de apoio, nivelamento e integridade dos suportes externos sem expor o profissional a risco de queda.",
    "ilustracaoId": "condensadora",
    "causasFundamentadas": [
      "Superfície irregular ou suporte sem rigidez adequada.",
      "Coxins/amortecedores ressecados ou ausentes.",
      "Fixação frouxa ou ressonância de tubulação encostando na alvenaria."
    ],
    "limitacoes": "Qualquer intervenção acima de 2 metros com risco de queda exige cumprimento rigoroso da NR-35.",
    "observacoesCampo": [
      "Avaliar se o acesso é seguro antes de aproximar-se da condensadora.",
      "Observar se há marcas de folga ou corrosão nos suportes metálicos."
    ],
    "pontosInvestigacao": [
      {
        "id": "vb-1",
        "etapa": "Segurança",
        "texto": "Avaliar risco de queda e aplicabilidade da NR-35 antes do acesso."
      },
      {
        "id": "vb-2",
        "etapa": "Apoio",
        "texto": "Verificar visualmente nivelamento da base e estado dos suportes."
      },
      {
        "id": "vb-3",
        "etapa": "Amortecimento",
        "texto": "Registrar presença e integridade aparente dos calços/coxins."
      },
      {
        "id": "vb-4",
        "etapa": "Documentação",
        "texto": "Conferir requisitos de superfície e peso no manual do fabricante."
      }
    ],
    "referenciasIds": [
      "ref-elgin-eco2-wifi",
      "ref-midea-cassete",
      "ref-mte-nr35"
    ],
    "secaoReferencia": "Base de apoio / NR-35",
    "versaoDoc": "2026-12-28",
    "dataConsulta": "2026-12-28",
    "risco": "Médio",
    "bloqueadoOperacional": false,
    "statusRevisao": "DOCUMENTADO",
    "palavrasChave": [
      "vibração",
      "suporte",
      "coxim",
      "parede",
      "condensadora",
      "nr-35"
    ],
    "historicoAlteracoes": [
      {
        "data": "2026-12-28",
        "autor": "Equipe Split Pro",
        "descricao": "Criação da ficha original na v2.0."
      }
    ]
  },
  {
    "id": "diag-condensadora-obstruida",
    "titulo": "Condensadora em nicho fechado ou com troca de ar bloqueada",
    "categoriaId": "unidades",
    "fabricanteId": "multimarcas",
    "linhasModelos": "Unidades externas Split (todas as marcas)",
    "tecnologia": "Ambos",
    "sintomaObservado": "Ambiente externo excessivamente quente, baixo rendimento ou desligamentos por proteção térmica.",
    "descricao": "Avalia visualmente se as distâncias mínimas de ventilação ao redor da unidade externa respeitam o manual do modelo.",
    "ilustracaoId": "condensadora",
    "causasFundamentadas": [
      "Instalação em sacada fechada, poço sem exaustão ou muito próxima à parede.",
      "Acúmulo de folhas, poeira ou gordura na parte traseira do trocador.",
      "Descarga de uma condensadora voltada diretamente para outra."
    ],
    "limitacoes": "As folgas mínimas em centímetros variam por fabricante e capacidade — confira sempre o manual da linha instalada.",
    "observacoesCampo": [
      "Fotografar os quatro lados disponíveis ao redor da condensadora.",
      "Anotar se há incidência de vento contrário ou fonte de calor próxima."
    ],
    "pontosInvestigacao": [
      {
        "id": "co-1",
        "etapa": "Acesso",
        "texto": "Confirmar condições seguras de visualização da unidade externa."
      },
      {
        "id": "co-2",
        "etapa": "Ventilação",
        "texto": "Identificar paredes, grades ou telas bloqueando admissão/descarga."
      },
      {
        "id": "co-3",
        "etapa": "Documentação",
        "texto": "Comparar com as distâncias mínimas ilustradas no manual do modelo."
      },
      {
        "id": "co-4",
        "etapa": "Conclusão",
        "texto": "Documentar necessidade de limpeza ou reposicionamento."
      }
    ],
    "referenciasIds": [
      "ref-midea-cassete",
      "ref-elgin-eco2-wifi"
    ],
    "secaoReferencia": "Distâncias mínimas e circulação de ar",
    "versaoDoc": "2026-12-28",
    "dataConsulta": "2026-12-28",
    "risco": "Baixo",
    "bloqueadoOperacional": false,
    "statusRevisao": "DOCUMENTADO",
    "palavrasChave": [
      "condensadora",
      "nicho",
      "abafada",
      "folga",
      "recirculação"
    ],
    "historicoAlteracoes": [
      {
        "data": "2026-12-28",
        "autor": "Equipe Split Pro",
        "descricao": "Criação da ficha original na v2.0."
      }
    ]
  },
  {
    "id": "diag-ventiladores-triagem",
    "titulo": "Ventilador interno ou externo aparentemente lento/parado",
    "categoriaId": "ventiladores",
    "fabricanteId": "multimarcas",
    "linhasModelos": "Splits On/Off e Inverter",
    "tecnologia": "Ambos",
    "sintomaObservado": "Pouca ou nenhuma movimentação de ar na evaporadora ou hélice externa imóvel durante chamada de refrigeração.",
    "descricao": "Separa verificações visuais seguras (modo selecionado, degelo automático, obstrução externa) de falhas elétricas/motorizadas.",
    "ilustracaoId": "fluxo-ar",
    "causasFundamentadas": [
      "Em ciclo de aquecimento/degelo, o ventilador pode permanecer parado intencionalmente.",
      "Obstrução física por sujeira ou corpo estranho.",
      "Falha em motor, sensor de rotação ou alimentação (requer técnico habilitado)."
    ],
    "limitacoes": "Nunca tentar destravar hélice ou turbina com o equipamento energizado.",
    "observacoesCampo": [
      "Conferir se há código de erro relacionado (ex.: Daikin E7/A6, Gree H6, LG CH10).",
      "Registrar se o modo está em Cool ou Heat/Auto."
    ],
    "pontosInvestigacao": [
      {
        "id": "vt-1",
        "etapa": "Operação",
        "texto": "Confirmar se não está em pré-aquecimento ou degelo automático."
      },
      {
        "id": "vt-2",
        "etapa": "Segurança",
        "texto": "Garantir desligamento total antes de qualquer inspeção próxima às pás."
      },
      {
        "id": "vt-3",
        "etapa": "Registro",
        "texto": "Anotar eventuais códigos exibidos no visor."
      },
      {
        "id": "vt-4",
        "etapa": "Encaminhamento",
        "texto": "Encaminhar testes elétricos de motor/capacitor para profissional habilitado."
      }
    ],
    "referenciasIds": [
      "ref-daikin-arxn",
      "ref-gree-lomo-r32"
    ],
    "secaoReferencia": "Códigos de ventilador e operação",
    "versaoDoc": "2026-12-28",
    "dataConsulta": "2026-12-28",
    "risco": "Médio",
    "bloqueadoOperacional": false,
    "statusRevisao": "DOCUMENTADO",
    "palavrasChave": [
      "ventilador",
      "turbina",
      "hélice",
      "lento",
      "parado"
    ],
    "historicoAlteracoes": [
      {
        "data": "2026-12-28",
        "autor": "Equipe Split Pro",
        "descricao": "Criação da ficha original na v2.0."
      }
    ]
  },
  {
    "id": "diag-manutencao-preventiva",
    "titulo": "Roteiro de inspeção preventiva periódica (triagem)",
    "categoriaId": "preventiva-seguranca",
    "fabricanteId": "multimarcas",
    "linhasModelos": "Splits residenciais e comerciais leves",
    "tecnologia": "Ambos",
    "sintomaObservado": "Atendimento programado de conservação, melhoria de eficiência e prevenção de paradas.",
    "descricao": "Checklist organizado para documentar o estado geral da instalação, limpeza, drenagem e pendências recomendadas ao cliente.",
    "ilustracaoId": "split-geral",
    "causasFundamentadas": [
      "Acúmulo progressivo de sujeira eleva consumo e risco de gotejamento/congelamento.",
      "Inspeção periódica reduz chamados emergenciais em períodos de calor intenso."
    ],
    "limitacoes": "Frequência de limpeza varia conforme o ambiente e uso — siga o manual do fabricante e normas de qualidade do ar aplicáveis.",
    "observacoesCampo": [
      "Registrar data, estado inicial dos filtros e observações de drenagem.",
      "Fotografar antes e depois dos pontos higienizados."
    ],
    "pontosInvestigacao": [
      {
        "id": "mp-1",
        "etapa": "Identificação",
        "texto": "Conferir etiqueta, modelo e histórico de atendimentos anteriores."
      },
      {
        "id": "mp-2",
        "etapa": "Evaporadora",
        "texto": "Avaliar estado dos filtros, carenagem e fluxo de ar."
      },
      {
        "id": "mp-3",
        "etapa": "Drenagem",
        "texto": "Conferir escoamento livre do condensado."
      },
      {
        "id": "mp-4",
        "etapa": "Condensadora",
        "texto": "Registrar condição visual externa e ventilação ao redor."
      },
      {
        "id": "mp-5",
        "etapa": "Entrega",
        "texto": "Gerar ficha de atendimento e orientar data da próxima preventiva."
      }
    ],
    "referenciasIds": [
      "ref-elgin-eco2-wifi",
      "ref-midea-suporte"
    ],
    "secaoReferencia": "Recomendações de manutenção preventiva",
    "versaoDoc": "2026-12-28",
    "dataConsulta": "2026-12-28",
    "risco": "Baixo",
    "bloqueadoOperacional": false,
    "statusRevisao": "DOCUMENTADO",
    "palavrasChave": [
      "preventiva",
      "higienização",
      "limpeza",
      "manutenção",
      "conservação"
    ],
    "historicoAlteracoes": [
      {
        "data": "2026-12-28",
        "autor": "Equipe Split Pro",
        "descricao": "Criação da ficha original na v2.0."
      }
    ]
  },
  {
    "id": "diag-seguranca-nr10-nr35",
    "titulo": "Triagem de segurança antes do atendimento (NR-10 e NR-35)",
    "categoriaId": "preventiva-seguranca",
    "fabricanteId": "multimarcas",
    "linhasModelos": "Todos os atendimentos em climatização",
    "tecnologia": "Ambos",
    "sintomaObservado": "Atendimento envolvendo eletricidade, acesso em altura ou instalação externa.",
    "descricao": "Checklist rápido de segurança para identificar requisitos legais antes de iniciar qualquer atividade de risco.",
    "ilustracaoId": "seguranca-nr",
    "causasFundamentadas": [
      "Serviços em instalações elétricas exigem medidas de controle e autorização previstas na NR-10.",
      "Trabalhos acima de 2 metros com risco de queda exigem atendimento à NR-35."
    ],
    "limitacoes": "Não substitui treinamento formal, APR (Análise Preliminar de Risco) ou permissão de trabalho. Acompanhar entrada em vigor da Portaria MTE nº 737/2026 (01/06/2027).",
    "observacoesCampo": [
      "Avaliar se há risco elétrico, risco de queda ou presença de chuva/vento forte.",
      "Suspender a atividade caso não haja condição segura de execução."
    ],
    "pontosInvestigacao": [
      {
        "id": "sg-1",
        "etapa": "Risco elétrico",
        "texto": "Identificar necessidade de desenergização e requisitos da NR-10."
      },
      {
        "id": "sg-2",
        "etapa": "Altura",
        "texto": "Avaliar se o acesso à condensadora exige medidas da NR-35."
      },
      {
        "id": "sg-3",
        "etapa": "Ambiente",
        "texto": "Confirmar ausência de umidade excessiva, chuva ou área desprotegida."
      },
      {
        "id": "sg-4",
        "etapa": "Decisão",
        "texto": "Prosseguir apenas se as condições de segurança estiverem confirmadas."
      }
    ],
    "referenciasIds": [
      "ref-mte-nr10-2019",
      "ref-mte-nr10-2026",
      "ref-mte-nr35"
    ],
    "secaoReferencia": "NR-10 e NR-35 (MTE / Gov.br)",
    "versaoDoc": "2026-12-28",
    "dataConsulta": "2026-12-28",
    "risco": "Alto",
    "bloqueadoOperacional": false,
    "statusRevisao": "DOCUMENTADO",
    "palavrasChave": [
      "nr-10",
      "nr-35",
      "segurança",
      "altura",
      "eletricidade",
      "apr"
    ],
    "historicoAlteracoes": [
      {
        "data": "2026-12-28",
        "autor": "Equipe Split Pro",
        "descricao": "Criação da ficha de triagem NR-10/NR-35."
      }
    ]
  }
];
