export type ServiceJobStatus =
  | 'Atendimento agendado'
  | 'Em andamento'
  | 'Concluído'
  | 'Aguardando aprovação'
  | 'Cancelado';

export const SERVICE_JOB_STATUSES: ServiceJobStatus[] = [
  'Atendimento agendado',
  'Em andamento',
  'Concluído',
  'Aguardando aprovação',
  'Cancelado',
];

export interface CustomerRecord {
  id: string;
  nome: string;
  telefone: string;
  endereco: string;
  criadoEm: string;
}

export interface CustomerEquipmentRecord {
  id: string;
  customerId: string;
  fabricante: string;
  modelo: string;
  capacidadeBtu: string;
  ambiente: string;
  ultimaManutencaoIso?: string;
}

export interface ServiceJobRecord {
  id: string;
  customerId?: string;
  clienteNome: string;
  clienteTelefone?: string;
  equipmentId?: string;
  equipamentoResumo: string;
  tipoServico: string;
  dataAgendadaIso: string;
  status: ServiceJobStatus;
  quotationId?: string;
  materialListId?: string;
  checklistResumo?: string;
  anotacoes: string;
  historico: Array<{ dataIso: string; evento: string }>;
  criadoEm: string;
  atualizadoEm: string;
}

export interface MaintenanceReminderRecord {
  id: string;
  equipmentId: string;
  clienteNome: string;
  clienteTelefone?: string;
  equipamentoResumo: string;
  ultimaManutencaoIso: string;
  proximaDataIso: string;
  mensagemAcompanhamento: string;
  criadoEm: string;
  concluidoEm?: string;
}
