import type {
  InstallationManufacturerId,
  InstallationRecord,
  InstallationTechnicalSpecs,
} from '../../types/installation';

export const UNAVAILABLE_SPEC_MESSAGE =
  'Especificação não disponível. Consulte o manual oficial do modelo.';

export interface InstallationBrandPortal {
  fabricanteId: InstallationManufacturerId;
  fabricanteNome: string;
  portalUrl: string;
  linhasPrincipais: string[];
  observacaoEscopo: string;
}

export const INSTALLATION_BRAND_PORTALS: InstallationBrandPortal[] = [
  {
    fabricanteId: 'lg',
    fabricanteNome: 'LG',
    portalUrl: 'https://www.lg.com/br/suporte/manuais-sistema/',
    linhasPrincipais: ['Dual Inverter', 'Artcool', 'Compact'],
    observacaoEscopo: 'Confirme o código completo na etiqueta lateral (ex.: série S4).',
  },
  {
    fabricanteId: 'samsung',
    fabricanteNome: 'Samsung',
    portalUrl: 'https://www.samsung.com/br/support/user-manuals-and-guide/',
    linhasPrincipais: ['WindFree', 'Digital Inverter Ultra'],
    observacaoEscopo: 'Confirme o código AR completo antes de consultar o manual.',
  },
  {
    fabricanteId: 'midea',
    fabricanteNome: 'Midea',
    portalUrl: 'https://www.midea.com.br/centro-de-suporte',
    linhasPrincipais: ['Xtreme Save', 'Liva Inverter', 'AirVolution'],
    observacaoEscopo: 'Revisão por modelo específico; não extrapolar entre séries.',
  },
  {
    fabricanteId: 'gree',
    fabricanteNome: 'Gree',
    portalUrl: 'https://gree.com.br/manuais/',
    linhasPrincipais: ['G-Top', 'G-Diamond', 'G-Classic', 'G-Prime'],
    observacaoEscopo: 'Confirme se a linha utiliza R-32 ou R-410A na etiqueta.',
  },
  {
    fabricanteId: 'daikin',
    fabricanteNome: 'Daikin',
    portalUrl: 'https://www.daikin.com.br/profissionais/downloads',
    linhasPrincipais: ['Exclusive FTHS', 'EcoSwing', 'ATXN-L / FTXC-C'],
    observacaoEscopo: 'Consulte a edição exata do manual no portal profissional.',
  },
  {
    fabricanteId: 'elgin',
    fabricanteNome: 'Elgin',
    portalUrl: 'https://www.elgin.com.br/download-center',
    linhasPrincipais: ['Eco Inverter III', 'Eco Inverter II Wi-Fi', 'Eco Life'],
    observacaoEscopo: 'Códigos e especificações divergem entre linhas da própria marca.',
  },
];

/**
 * Nenhum registro de instalação é empacotado no bundle público enquanto
 * não houver aprovação humana formal do Especialista Revisor.
 * Registros aprovados são servidos exclusivamente por GET /api/content/approved.
 */
export const APPROVED_INSTALLATION_RECORDS: InstallationRecord[] = [];

/**
 * Retorna especificações técnicas SOMENTE quando o registro foi formalmente
 * aprovado por especialista e possui dados preenchidos.
 */
export function getApprovedInstallationSpecs(
  record: InstallationRecord
): InstallationTechnicalSpecs | null {
  if (
    (record.statusRevisao !== 'Aprovado' &&
      record.statusRevisao !== 'Aprovado por especialista') ||
    !record.specs
  ) {
    return null;
  }
  return record.specs;
}
