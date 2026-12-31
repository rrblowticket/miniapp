import type { InstallationRecord, InstallationTechnicalSpecs } from '../../types/installation';

export const UNAVAILABLE_SPEC_MESSAGE =
  'Especificação não disponível. Consulte o manual oficial do modelo.';

/**
 * Registros documentais de instalação dos 6 fabricantes prioritários.
 * Todos permanecem com `specs: null` até revisão e aprovação formal por especialista
 * autenticado, evitando valores universais ou inventados de bitola, torque, disjuntor ou pressão.
 */
export const INSTALLATION_RECORDS: InstallationRecord[] = [
  {
    id: 'inst-lg-dual-inverter',
    fabricanteId: 'lg',
    fabricanteNome: 'LG',
    linha: 'Dual Inverter',
    modeloEvaporadora: 'Confirmar etiqueta (série S4)',
    modeloCondensadora: 'Confirmar etiqueta (série S4)',
    capacidadeBtu: 12000,
    tensaoNominal: 'Confirmar etiqueta (127V / 220V)',
    tecnologia: 'Inverter',
    fluidoRefrigerante: 'R-410A / R-32 (conforme ano)',
    specs: null,
    referenciaId: 'ref-lg-manuais-sistema',
    manualUrl: 'https://www.lg.com/br/suporte/manuais-sistema/',
    edicaoManual: 'Portal ativo — confirmar revisão do modelo',
    paginaReferencia: 'Seção Instalação / Tubulação',
    dataConsulta: '2026-12-28',
    statusRevisao: 'Fonte documental identificada',
  },
  {
    id: 'inst-samsung-windfree',
    fabricanteId: 'samsung',
    fabricanteNome: 'Samsung',
    linha: 'WindFree / Digital Inverter',
    modeloEvaporadora: 'Confirmar código AR completo',
    modeloCondensadora: 'Confirmar código AR completo',
    capacidadeBtu: 12000,
    tensaoNominal: 'Confirmar etiqueta do modelo',
    tecnologia: 'Inverter',
    fluidoRefrigerante: 'R-410A / R-32 (conforme ano)',
    specs: null,
    referenciaId: 'ref-samsung-manuais',
    manualUrl: 'https://www.samsung.com/br/support/user-manuals-and-guide/',
    edicaoManual: 'Portal ativo — confirmar revisão do modelo',
    paginaReferencia: 'Manual de Instalação específico',
    dataConsulta: '2026-12-28',
    statusRevisao: 'Fonte documental identificada',
  },
  {
    id: 'inst-midea-liva-12k',
    fabricanteId: 'midea',
    fabricanteNome: 'Midea',
    linha: 'Liva Inverter',
    modeloEvaporadora: '42VFCA12M5',
    modeloCondensadora: '38VFCA12M5',
    capacidadeBtu: 12000,
    tensaoNominal: 'Confirmar etiqueta do modelo',
    tecnologia: 'Inverter',
    fluidoRefrigerante: 'Confirmar etiqueta do modelo',
    specs: null,
    referenciaId: 'ref-midea-liva',
    manualUrl:
      'https://img.mideadobrasil.com.br/downloads_docs/794f8-IOM-SHW-Midea-Liva-Inverter-A-03-15--print-.pdf',
    edicaoManual: 'Rev. A — 03/2015',
    paginaReferencia: 'Seção Instalação e Especificações',
    dataConsulta: '2026-12-28',
    statusRevisao: 'Pendente de revisão técnica',
  },
  {
    id: 'inst-midea-xtremesave-30k',
    fabricanteId: 'midea',
    fabricanteNome: 'Midea',
    linha: 'Xtreme Save',
    modeloEvaporadora: 'Confirmar código interno (30k Q/F)',
    modeloCondensadora: 'Confirmar código externo (30k Q/F)',
    capacidadeBtu: 30000,
    tensaoNominal: 'Confirmar etiqueta do modelo',
    tecnologia: 'Inverter',
    fluidoRefrigerante: 'Confirmar etiqueta do modelo',
    specs: null,
    referenciaId: 'ref-midea-xtremesave',
    manualUrl:
      'https://conteudo.midea.com.br/manuais/ar-condicionado-split-inverter-30000-btu-xtremesave-quente-e-frio-midea.pdf',
    edicaoManual: 'PDF oficial — revisão integral pendente',
    paginaReferencia: 'Seção Instalação / Dimensões',
    dataConsulta: '2026-12-28',
    statusRevisao: 'Pendente de revisão técnica',
  },
  {
    id: 'inst-gree-gtop-gclassic',
    fabricanteId: 'gree',
    fabricanteNome: 'Gree',
    linha: 'G-Top / G-Classic',
    modeloEvaporadora: 'Confirmar catálogo Gree 2026',
    modeloCondensadora: 'Confirmar catálogo Gree 2026',
    capacidadeBtu: null,
    tensaoNominal: 'Confirmar etiqueta do modelo',
    tecnologia: 'Inverter',
    fluidoRefrigerante: 'R-32 / R-410A (conforme versão)',
    specs: null,
    referenciaId: 'ref-gree-manuais',
    manualUrl: 'https://gree.com.br/manuais/',
    edicaoManual: 'Catálogo 2026',
    paginaReferencia: 'Manual técnico da linha',
    dataConsulta: '2026-12-28',
    statusRevisao: 'Fonte documental identificada',
  },
  {
    id: 'inst-daikin-fths-atxn',
    fabricanteId: 'daikin',
    fabricanteNome: 'Daikin',
    linha: 'Exclusive / ATXN-L',
    modeloEvaporadora: 'Série FTHS / ATXN-L / FTXC-C',
    modeloCondensadora: 'Série correspondente (confirmar etiqueta)',
    capacidadeBtu: null,
    tensaoNominal: 'Confirmar etiqueta do modelo',
    tecnologia: 'Inverter',
    fluidoRefrigerante: 'R-410A / R-32 (conforme série)',
    specs: null,
    referenciaId: 'ref-daikin-downloads',
    manualUrl: 'https://www.daikin.com.br/profissionais/downloads',
    edicaoManual: 'Downloads Profissionais',
    paginaReferencia: 'Manual de Instalação específico',
    dataConsulta: '2026-12-28',
    statusRevisao: 'Fonte documental identificada',
  },
  {
    id: 'inst-elgin-eco-inverter-3',
    fabricanteId: 'elgin',
    fabricanteNome: 'Elgin',
    linha: 'Eco Inverter III',
    modeloEvaporadora: 'HW Eco Inverter III (confirmar sufixo)',
    modeloCondensadora: 'HW Eco Inverter III (confirmar sufixo)',
    capacidadeBtu: null,
    tensaoNominal: 'Confirmar etiqueta do modelo',
    tecnologia: 'Inverter',
    fluidoRefrigerante: 'Confirmar etiqueta do modelo',
    specs: null,
    referenciaId: 'ref-elgin-eco3',
    manualUrl:
      'https://www.leverosintegra.com.br/download/manuais/elgin/manual-de-instalacao-hw-eco-inverter-III-final-H-elgin.pdf',
    edicaoManual: 'Rev. H',
    paginaReferencia: 'Seção Instalação e Elétrica',
    dataConsulta: '2026-12-28',
    statusRevisao: 'Pendente de revisão técnica',
  },
  {
    id: 'inst-elgin-eco-inverter-2-30k',
    fabricanteId: 'elgin',
    fabricanteNome: 'Elgin',
    linha: 'Eco Inverter II Wi-Fi',
    modeloEvaporadora: 'Eco Inverter II 30k Q/F Wi-Fi',
    modeloCondensadora: 'Confirmar etiqueta externa',
    capacidadeBtu: 30000,
    tensaoNominal: '220V (confirmar etiqueta)',
    tecnologia: 'Inverter',
    fluidoRefrigerante: 'Confirmar etiqueta do modelo',
    specs: null,
    referenciaId: 'ref-elgin-eco2-wifi',
    manualUrl:
      'https://cdn.leroymerlin.com.br/medias/document-3024383819-installation-guide-ar-condicionado-split-inverter-quente-e-frio-30000-btus-com-wi-fi-220v-eco-inverter-ii-wi-fi-elgin.pdf',
    edicaoManual: 'Eco Inverter II',
    paginaReferencia: 'Guia de instalação específico',
    dataConsulta: '2026-12-28',
    statusRevisao: 'Pendente de revisão técnica',
  },
];

/**
 * Retorna especificações técnicas SOMENTE quando o registro foi formalmente
 * aprovado por especialista e possui dados preenchidos.
 */
export function getApprovedInstallationSpecs(
  record: InstallationRecord
): InstallationTechnicalSpecs | null {
  if (record.statusRevisao !== 'Aprovado por especialista' || !record.specs) {
    return null;
  }
  return record.specs;
}
