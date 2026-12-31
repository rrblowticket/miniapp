import type { AppRoute, CategoryConfig } from '../types/knowledge';

export interface NavItemConfig {
  id: Exclude<AppRoute, 'ficha'>;
  label: string;
  shortLabel: string;
  icon: string;
  showInMobileBottom: boolean;
  matchesRoutes?: AppRoute[];
}

export interface ModuleCardConfig {
  id: string;
  route: AppRoute;
  title: string;
  description: string;
  icon: string;
  accent: 'cyan' | 'green' | 'orange' | 'blue';
}

/**
 * Configuração central da Central Split Pro 3.0.
 * Mantém a camada específica do produto desacoplada do núcleo reutilizável.
 */
export const APP_CONFIG = {
  id: 'central-split-pro',
  nome: 'Central Split Pro',
  nomeCurto: 'Split Pro',
  versaoApp: '3.0.0',
  versaoBase: '2026.12',
  slogan: 'Central de ferramentas de campo para técnicos e instaladores',
  headline: 'Da preparação dos materiais ao orçamento e acompanhamento do atendimento.',
  subheadline:
    'Consulte especificações oficiais, organize materiais, calcule preços com margem real, gere orçamentos e acompanhe manutenções.',
  nicho: 'Climatização e Refrigeração — Split e Inverter',
  comercial: {
    status: 'Aguardando aprovação técnica e configuração Kiwify',
    planoBasicoSugerido: 'Plano Básico — Guia Visual de Instalação e Materiais (PDF na Kiwify)',
    planoCompletoSugerido:
      'Plano Completo — Guias Visuais + Aplicativo Central Split Pro',
    orderBumpsFuturos: [
      'Guia de Ferramentas do Técnico Moderno',
      'Kit de Atendimento Profissional',
    ],
  },
  paleta: {
    navy: '#091D30',
    cardDark: '#163249',
    accent: '#0EA5E9',
    accentLight: '#38BDF8',
    lightBg: '#F3F6FA',
    lightText: '#0F172A',
    success: '#22C55E',
    warning: '#F97316',
    danger: '#DC2626',
  },
  tipografia: {
    sans: 'Inter',
    mono: 'JetBrains Mono',
  },
  modulos: {
    diagnosticos: true,
    instalacao: true,
    materiais: true,
    precificacao: true,
    orcamentos: true,
    checklists: true,
    atendimentos: true,
    voltaProgramada: true,
    codigosErro: true,
    biblioteca: true,
    ferramentas: true,
    historico: true,
    exportacao: true,
  },
  modulosDashboard: [
    {
      id: 'mod-diagnostico',
      route: 'diagnosticos',
      title: 'Diagnóstico',
      description: 'Fichas seguras por sintoma e triagem',
      icon: 'stethoscope',
      accent: 'cyan',
    },
    {
      id: 'mod-instalacao',
      route: 'instalacao',
      title: 'Instalação',
      description: 'Especificações por modelo e manuais',
      icon: 'wrench',
      accent: 'blue',
    },
    {
      id: 'mod-materiais',
      route: 'materiais',
      title: 'Lista de materiais',
      description: 'Compras por categoria, PDF e WhatsApp',
      icon: 'package-check',
      accent: 'cyan',
    },
    {
      id: 'mod-precificacao',
      route: 'precificacao',
      title: 'Precificação',
      description: 'Custo, margem sobre venda e markup',
      icon: 'calculator',
      accent: 'green',
    },
    {
      id: 'mod-orcamentos',
      route: 'orcamentos',
      title: 'Orçamentos',
      description: 'Propostas comerciais em PDF e WhatsApp',
      icon: 'file-text',
      accent: 'green',
    },
    {
      id: 'mod-checklists',
      route: 'checklists',
      title: 'Checklists',
      description: 'Triagem segura e pós-instalação',
      icon: 'clipboard-check',
      accent: 'orange',
    },
    {
      id: 'mod-atendimentos',
      route: 'atendimentos',
      title: 'Meus atendimentos',
      description: 'Clientes, equipamentos e histórico',
      icon: 'briefcase',
      accent: 'blue',
    },
    {
      id: 'mod-volta-programada',
      route: 'volta-programada',
      title: 'Volta Programada',
      description: 'Manutenções futuras e lembretes',
      icon: 'calendar-clock',
      accent: 'orange',
    },
  ] satisfies ModuleCardConfig[],
  navegacao: [
    {
      id: 'inicio',
      label: 'Início',
      shortLabel: 'Início',
      icon: 'home',
      showInMobileBottom: true,
      matchesRoutes: ['inicio'],
    },
    {
      id: 'consultas',
      label: 'Consultas',
      shortLabel: 'Consultas',
      icon: 'stethoscope',
      showInMobileBottom: true,
      matchesRoutes: [
        'consultas',
        'diagnosticos',
        'ficha',
        'instalacao',
        'codigos',
        'checklists',
        'biblioteca',
        'salvos',
      ],
    },
    {
      id: 'calcular',
      label: 'Calcular',
      shortLabel: 'Calcular',
      icon: 'calculator',
      showInMobileBottom: true,
      matchesRoutes: ['calcular', 'materiais', 'precificacao', 'ferramentas', 'order-bump'],
    },
    {
      id: 'servicos',
      label: 'Serviços',
      shortLabel: 'Serviços',
      icon: 'briefcase',
      showInMobileBottom: true,
      matchesRoutes: ['servicos', 'orcamentos', 'atendimentos', 'volta-programada'],
    },
    {
      id: 'perfil',
      label: 'Perfil',
      shortLabel: 'Perfil',
      icon: 'user',
      showInMobileBottom: true,
      matchesRoutes: ['perfil', 'configuracoes', 'admin'],
    },
  ] satisfies NavItemConfig[],
  categorias: [
    { id: 'nao-liga', nome: 'Não liga', descricaoCurta: 'Alimentação, comandos e painel', icone: 'power' },
    { id: 'nao-gela', nome: 'Não refrigera', descricaoCurta: 'Baixa troca térmica ou falha de partida', icone: 'snowflake' },
    { id: 'refrigeracao-insuficiente', nome: 'Refrigeração insuficiente', descricaoCurta: 'Rendimento abaixo do esperado', icone: 'thermometer' },
    { id: 'vazamento-agua', nome: 'Vazamento de água', descricaoCurta: 'Gotejamento interno e dreno', icone: 'droplets' },
    { id: 'congelamento', nome: 'Congelamento', descricaoCurta: 'Gelo em serpentina ou tubulação', icone: 'snowflake' },
    { id: 'ruido-vibracao', nome: 'Ruído e vibração', descricaoCurta: 'Folgas, fixação e pás', icone: 'volume-2' },
    { id: 'desligamento', nome: 'Desligamento inesperado', descricaoCurta: 'Proteções e quedas', icone: 'zap-off' },
    { id: 'comunicacao', nome: 'Comunicação', descricaoCurta: 'Interligação interna/externa', icone: 'cable' },
    { id: 'sensores', nome: 'Sensores', descricaoCurta: 'Termistores e leituras', icone: 'gauge' },
    { id: 'ventiladores', nome: 'Ventiladores', descricaoCurta: 'Turbina interna e hélice externa', icone: 'fan' },
    { id: 'unidades', nome: 'Evaporadora / Condensadora', descricaoCurta: 'Estrutura, folgas e inspeção', icone: 'box' },
    { id: 'compressor-inverter', nome: 'Compressor / Inverter', descricaoCurta: 'Sistemas inverter (restrito)', icone: 'cpu' },
    { id: 'controle-remoto', nome: 'Controle remoto', descricaoCurta: 'Emissor IR e recepção', icone: 'radio' },
    { id: 'drenagem-fluxo', nome: 'Drenagem e fluxo de ar', descricaoCurta: 'Bandeja, filtros e circulação', icone: 'wind' },
    { id: 'preventiva-seguranca', nome: 'Preventiva e segurança', descricaoCurta: 'NR-10, NR-35 e identificação', icone: 'shield-check' },
  ] satisfies CategoryConfig[],
};
