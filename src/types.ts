export type DiagnosticCategory =
  | 'Todos'
  | 'Não Gela'
  | 'Não Liga'
  | 'Pingando/Gelo'
  | 'Desarmando'
  | 'Inverter';

export type UrgencyLevel = 'Alta' | 'Média' | 'Baixa';

export interface DiagnosticItem {
  id: string;
  titulo: string;
  categoria: Exclude<DiagnosticCategory, 'Todos'>;
  urgencia: UrgencyLevel;
  resumo: string;
  tempoEstimado: string;
  ferramentas: string[];
  palavrasChave: string[];
  checklist: string[];
  alertaDiagnostico: string;
  pecasFrequentes: string[];
}

export type ErrorBrand =
  | 'LG'
  | 'Samsung'
  | 'Midea'
  | 'Gree'
  | 'Daikin'
  | 'Elgin';

export interface ErrorCodeItem {
  id: string;
  marca: ErrorBrand;
  codigo: string;
  descricaoCurta: string;
  causaProvavel: string;
  primeiroTeste: string;
  gravidade: UrgencyLevel;
}

export type AppTab = 'diagnosticos' | 'codigos' | 'calculadoras' | 'salvos';
