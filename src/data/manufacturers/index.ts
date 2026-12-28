import type { ManufacturerInfo } from '../../types/knowledge';

export const MANUFACTURERS: ManufacturerInfo[] = [
  {
    id: 'lg',
    nome: 'LG',
    linhasPrincipais: ['Dual Inverter', 'Dual Inverter Voice', 'Artcool', 'Comercial Multi V'],
    tecnologias: ['Inverter'],
    portalManuaisUrl: 'https://www.lg.com/br/suporte/suporte-ao-producto/manuais/',
    observacaoEscopo: 'Códigos CH variam entre gerações residenciais e linhas comerciais.',
  },
  {
    id: 'samsung',
    nome: 'Samsung',
    linhasPrincipais: ['WindFree', 'Digital Inverter Ultra', 'WindFree Connect'],
    tecnologias: ['Inverter'],
    portalManuaisUrl: 'https://www.samsung.com/br/support/home-appliances/codigos-de-erro-no-seu-ar-condicionado-samsung/',
    observacaoEscopo: 'Códigos podem aparecer no visor ou por sequência de LEDs conforme o modelo.',
  },
  {
    id: 'midea',
    nome: 'Midea',
    linhasPrincipais: ['Xtreme Save', 'AI Ecomaster', 'AirVolution', 'Liva Inverter'],
    tecnologias: ['On/Off', 'Inverter'],
    portalManuaisUrl: 'https://www.midea.com.br/centro-de-suporte',
    observacaoEscopo: 'Série e geração alteram o significado de códigos P0/P4 e E-series.',
  },
  {
    id: 'gree',
    nome: 'Gree',
    linhasPrincipais: ['G-Top', 'G-Diamond', 'G-Classic', 'G-Prime', 'G-Max'],
    tecnologias: ['On/Off', 'Inverter'],
    portalManuaisUrl: 'https://gree.com.br/manuais/',
    observacaoEscopo: 'Consultar sempre o manual da revisão (R-410A vs. R-32).',
  },
  {
    id: 'daikin',
    nome: 'Daikin',
    linhasPrincipais: ['Full Inverter', 'Advance', 'Exclusive (FTHS)', 'Multi Split'],
    tecnologias: ['Inverter'],
    portalManuaisUrl: 'https://www.daikin.com.br/profissionais/downloads',
    observacaoEscopo: 'Tabela SM-TS3 serve como referência; validar com o manual específico da unidade BR.',
  },
  {
    id: 'elgin',
    nome: 'Elgin',
    linhasPrincipais: ['Eco Inverter II', 'Eco Inverter III', 'Eco Life Inverter', 'Eco Pro'],
    tecnologias: ['On/Off', 'Inverter'],
    portalManuaisUrl: 'https://www.elgin.com.br/download-center',
    observacaoEscopo: 'ATENÇÃO: E1 diverge entre Eco Inverter III (sensor ambiente) e Eco Life (comunicação).',
  },
];
