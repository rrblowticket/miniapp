import type { AppRoute, CategoryConfig } from '../types/knowledge';

export interface NavItemConfig {
  id: Exclude<AppRoute, 'ficha'>;
  label: string;
  shortLabel: string;
  icon: string;
  showInMobileBottom: boolean;
}

/**
 * Configuração central do E-book App.
 * Para reutilizar este template em outro nicho da fábrica de E-book Apps,
 * substitua este arquivo e os módulos em src/data/.
 */
export const APP_CONFIG = {
  id: 'diagnostico-split-pro',
  nome: 'Diagnóstico Split Pro',
  nomeCurto: 'Split Pro',
  versaoApp: '2.0.0-alpha',
  versaoBase: '2026.12.28-rev1',
  slogan: 'Guia técnico de consulta e registro em campo',
  headline: 'Organize suas verificações técnicas antes de decidir pela troca de uma peça.',
  subheadline:
    'Consulte sintomas, referências por fabricante, fichas visuais e checklists diretamente pelo celular.',
  nicho: 'Climatização e Refrigeração — Split e Inverter',
  comercial: {
    status: 'Em preparação — não publicado para venda',
    planoBasicoSugerido: 'R$ 19,90 (hipótese sujeita à aprovação)',
    planoCompletoSugerido: 'R$ 37,90 (hipótese sujeita à aprovação)',
  },
  paleta: {
    navy: '#091D30',
    cardDark: '#163249',
    accent: '#0EA5E9',
    accentLight: '#38BDF8',
    lightBg: '#F3F6FA',
    lightText: '#0F172A',
    success: '#22C55E',
    warning: '#F59E0B',
    danger: '#DC2626',
  },
  tipografia: {
    sans: 'Inter',
    mono: 'JetBrains Mono',
  },
  modulos: {
    diagnosticos: true,
    codigosErro: true,
    biblioteca: true,
    ferramentas: true,
    historico: true,
    exportacao: true,
  },
  navegacao: [
    { id: 'inicio', label: 'Início', shortLabel: 'Início', icon: 'home', showInMobileBottom: true },
    { id: 'diagnosticos', label: 'Diagnósticos', shortLabel: 'Fichas', icon: 'stethoscope', showInMobileBottom: true },
    { id: 'codigos', label: 'Códigos de Falhas', shortLabel: 'Códigos', icon: 'search-code', showInMobileBottom: true },
    { id: 'biblioteca', label: 'Biblioteca', shortLabel: 'Biblioteca', icon: 'book-open', showInMobileBottom: false },
    { id: 'ferramentas', label: 'Ferramentas', shortLabel: 'Ferram.', icon: 'calculator', showInMobileBottom: true },
    { id: 'salvos', label: 'Favoritos e Histórico', shortLabel: 'Salvos', icon: 'bookmark', showInMobileBottom: true },
    { id: 'configuracoes', label: 'Configurações', shortLabel: 'Config.', icon: 'settings', showInMobileBottom: false },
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
