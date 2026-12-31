export type ReviewStatus =
  | 'RASCUNHO'
  | 'DOCUMENTADO'
  | 'PENDENTE DE REVISÃO TÉCNICA'
  | 'EM REVISÃO'
  | 'CORREÇÃO SOLICITADA'
  | 'REVISADO'
  | 'APROVADO PARA PUBLICAÇÃO'
  | 'ARQUIVADO';

export type RiskLevel = 'Baixo' | 'Médio' | 'Alto';

export type EquipmentTechnology = 'On/Off' | 'Inverter' | 'Ambos';

export type ManufacturerId =
  | 'lg'
  | 'samsung'
  | 'midea'
  | 'gree'
  | 'daikin'
  | 'elgin'
  | 'multimarcas';

export type IllustrationId =
  | 'split-geral'
  | 'evaporadora'
  | 'condensadora'
  | 'fluxo-ar'
  | 'drenagem'
  | 'sensores'
  | 'identificacao'
  | 'seguranca-nr';

export interface ChangeLogEntry {
  data: string;
  autor: string;
  descricao: string;
}

export interface OfficialReference {
  id: string;
  fabricanteId: ManufacturerId | 'norma';
  orgao: string;
  titulo: string;
  url: string;
  versao: string;
  dataConsulta: string;
  tipo: 'Manual' | 'Help Library' | 'Portal Oficial' | 'Norma Regulamentadora' | 'Espelho Técnico';
  observacao?: string;
}

export interface ManufacturerInfo {
  id: Exclude<ManufacturerId, 'multimarcas'>;
  nome: string;
  linhasPrincipais: string[];
  tecnologias: EquipmentTechnology[];
  portalManuaisUrl: string;
  observacaoEscopo: string;
}

export interface EquipmentModel {
  id: string;
  fabricanteId: Exclude<ManufacturerId, 'multimarcas'>;
  linha: string;
  modeloReferencia: string;
  tecnologia: EquipmentTechnology;
  fluidoTipico: string;
  referenciaId: string;
}

export interface ChecklistItemTemplate {
  id: string;
  etapa: string;
  texto: string;
}

export interface KnowledgeCard {
  id: string;
  titulo: string;
  categoriaId: string;
  fabricanteId: ManufacturerId;
  linhasModelos: string;
  tecnologia: EquipmentTechnology;
  sintomaObservado: string;
  descricao: string;
  ilustracaoId: IllustrationId;
  causasFundamentadas: string[];
  limitacoes: string;
  observacoesCampo: string[];
  pontosInvestigacao: ChecklistItemTemplate[];
  referenciasIds: string[];
  secaoReferencia: string;
  versaoDoc: string;
  dataConsulta: string;
  risco: RiskLevel;
  /** Quando true, mantém orientações invasivas bloqueadas na área pública até revisão real. */
  bloqueadoOperacional: boolean;
  statusRevisao: ReviewStatus;
  palavrasChave: string[];
  historicoAlteracoes: ChangeLogEntry[];
}

export interface ErrorCodeRecord {
  id: string;
  fabricanteId: Exclude<ManufacturerId, 'multimarcas'>;
  marca: string;
  codigo: string;
  linhaModeloAplicavel: string;
  tecnologia: EquipmentTechnology;
  descricaoCurta: string;
  causaDocumentada: string;
  acaoSeguraRecomendada: string;
  limitacao: string;
  referenciasIds: string[];
  secaoReferencia: string;
  versaoDoc: string;
  dataConsulta: string;
  risco: RiskLevel;
  statusRevisao: ReviewStatus;
}

export interface GlossaryTerm {
  id: string;
  termo: string;
  sigla?: string;
  definicao: string;
  categoria: string;
  referenciaId?: string;
}

export interface ServiceRecord {
  id: string;
  data: string;
  cliente: string;
  fabricante: string;
  modelo: string;
  codigoExibido: string;
  sintoma: string;
  observacoes: string;
  status: 'Em análise' | 'Aguardando peça' | 'Encaminhado' | 'Concluído';
}

export interface CategoryConfig {
  id: string;
  nome: string;
  descricaoCurta: string;
  icone: string;
}

export type AppRoute =
  | 'inicio'
  | 'consultas'
  | 'diagnosticos'
  | 'ficha'
  | 'instalacao'
  | 'codigos'
  | 'checklists'
  | 'biblioteca'
  | 'salvos'
  | 'calcular'
  | 'materiais'
  | 'precificacao'
  | 'ferramentas'
  | 'servicos'
  | 'orcamentos'
  | 'atendimentos'
  | 'volta-programada'
  | 'perfil'
  | 'configuracoes'
  | 'admin'
  | 'order-bump';

export type ThemeMode = 'dark' | 'light';
export type FontScale = 'normal' | 'large';
