export type InstallationManufacturerId =
  | 'lg'
  | 'samsung'
  | 'midea'
  | 'gree'
  | 'daikin'
  | 'elgin';

export type InstallationReviewStatus =
  | 'Rascunho'
  | 'Fonte documental identificada'
  | 'Pendente de revisão'
  | 'Pendente de revisão técnica'
  | 'Aprovado'
  | 'Aprovado por especialista'
  | 'Arquivado';

export interface InstallationTechnicalSpecs {
  tubulacaoLiquido: string;
  tubulacaoGas: string;
  espessuraTubulacao: string;
  requisitosFlangeamento: string;
  torqueEspecificado: string;
  limitesComprimentoLinha: string;
  limiteDesnivel: string;
  afastamentosVentilacao: string;
  requisitosInfraEletrica: string;
}

export interface InstallationRecord {
  id: string;
  fabricanteId: InstallationManufacturerId;
  fabricanteNome: string;
  linha: string;
  modeloEvaporadora: string;
  modeloCondensadora: string;
  capacidadeBtu: number | null;
  tensaoNominal: string;
  tecnologia: 'On/Off' | 'Inverter';
  fluidoRefrigerante: string;
  /** Deve permanecer null até que um especialista real aprove os dados extraídos do manual. */
  specs: InstallationTechnicalSpecs | null;
  referenciaId: string;
  manualUrl: string;
  edicaoManual: string;
  paginaReferencia: string;
  dataConsulta: string;
  statusRevisao: InstallationReviewStatus;
  revisadoPor?: string;
  dataAprovacao?: string;
}
