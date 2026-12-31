export type MaterialCategory =
  | 'Tubulações'
  | 'Isolamento'
  | 'Drenagem'
  | 'Cabos'
  | 'Suportes'
  | 'Fixadores'
  | 'Acabamento'
  | 'Consumíveis'
  | 'Outros materiais';

export const MATERIAL_CATEGORIES: MaterialCategory[] = [
  'Tubulações',
  'Isolamento',
  'Drenagem',
  'Cabos',
  'Suportes',
  'Fixadores',
  'Acabamento',
  'Consumíveis',
  'Outros materiais',
];

export interface MaterialItem {
  id: string;
  categoria: MaterialCategory;
  descricao: string;
  unidade: string;
  quantidade: number;
  precoUnitario: number;
  jaDisponivel: boolean;
  adquirido: boolean;
  origemSpecAprovada?: boolean;
}

export interface MaterialListRecord {
  id: string;
  titulo: string;
  clienteOuServico: string;
  serviceJobId?: string;
  fabricante: string;
  modelo: string;
  capacidadeBtu: string;
  comprimentoEstimadoM: number;
  itens: MaterialItem[];
  atualizadoEm: string;
}
