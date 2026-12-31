export type QuotationStatus =
  | 'Rascunho'
  | 'Enviado'
  | 'Aceito'
  | 'Recusado'
  | 'Concluído';

export const QUOTATION_STATUSES: QuotationStatus[] = [
  'Rascunho',
  'Enviado',
  'Aceito',
  'Recusado',
  'Concluído',
];

export interface QuotationItem {
  id: string;
  descricao: string;
  tipo: 'material' | 'mao_de_obra' | 'adicional';
  valor: number;
}

export interface QuotationRecord {
  id: string;
  numero: string;
  criadoEm: string;
  atualizadoEm: string;
  status: QuotationStatus;
  tecnicoNome: string;
  contato: string;
  logotipoDataUrl?: string;
  clienteNome: string;
  clienteTelefone?: string;
  equipamentoIdentificacao: string;
  descricaoServico: string;
  materiaisIncluidos: string;
  valorMateriais: number;
  valorMaoDeObra: number;
  valorServicosAdicionais: number;
  desconto: number;
  valorTotal: number;
  prazoEstimado: string;
  validadeProposta: string;
  condicoesPagamento: string;
  observacoes: string;
  itensNaoIncluidos: string;
  /** Registro manual pelo técnico — não possui validade de assinatura eletrônica certificada. */
  aceiteManualRegistradoEm?: string;
  itens: QuotationItem[];
}
