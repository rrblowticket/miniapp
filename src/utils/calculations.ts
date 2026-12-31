import type { ErrorCodeRecord, KnowledgeCard } from '../types/knowledge';

export interface BtuCalculationInput {
  areaM2: number;
  sunExposure: 'manha' | 'tarde';
  people: number;
  electronics: number;
}

export interface BtuCalculationResult {
  factor: number;
  baseBtus: number;
  extraPeopleBtus: number;
  extraElectronicsBtus: number;
  totalBtus: number;
  suggestedCommercialBtu: number | null;
  methodologyNote: string;
}

export const COMMERCIAL_BTU_TIERS = [9000, 12000, 18000, 24000, 30000] as const;

/**
 * Cálculo preliminar simplificado de carga térmica (600/800 BTU/m²).
 * Não substitui projeto profissional conforme ABNT NBR 16401.
 */
export function calculatePreliminaryBtu(input: BtuCalculationInput): BtuCalculationResult {
  const safeArea = Math.max(1, Number.isFinite(input.areaM2) ? input.areaM2 : 1);
  const safePeople = Math.max(1, Math.floor(Number.isFinite(input.people) ? input.people : 1));
  const safeElectronics = Math.max(
    0,
    Math.floor(Number.isFinite(input.electronics) ? input.electronics : 0)
  );
  const factor = input.sunExposure === 'tarde' ? 800 : 600;
  const baseBtus = Math.round(safeArea * factor);
  const extraPeopleBtus = Math.max(0, safePeople - 1) * factor;
  const extraElectronicsBtus = safeElectronics * factor;
  const totalBtus = baseBtus + extraPeopleBtus + extraElectronicsBtus;
  const suggestedCommercialBtu =
    COMMERCIAL_BTU_TIERS.find((tier) => totalBtus <= tier) ?? null;

  return {
    factor,
    baseBtus,
    extraPeopleBtus,
    extraElectronicsBtus,
    totalBtus,
    suggestedCommercialBtu,
    methodologyNote:
      'Estimativa inicial simplificada (600 BTU/m² sol da manhã ou 800 BTU/m² sol da tarde + adicional por pessoa extra e equipamento eletrônico). Não considera pé-direito, vidros, isolamento ou clima regional.',
  };
}

export interface BudgetEstimateInput {
  laborBase: number;
  displacement: number;
  materials: number;
  additionalServices: number;
}

export function calculateBudgetTotal(input: BudgetEstimateInput): number {
  const safe = (v: number) => (Number.isFinite(v) && v >= 0 ? v : 0);
  return (
    Math.round(
      (safe(input.laborBase) +
        safe(input.displacement) +
        safe(input.materials) +
        safe(input.additionalServices)) *
        100
    ) / 100
  );
}

/**
 * Garante que apenas fichas não restritas (ou sem bloqueio operacional)
 * tenham conteúdo operacional exposto em views/caches públicos.
 */
export function filterPublicCards(cards: KnowledgeCard[]): KnowledgeCard[] {
  return cards.filter((card) => !card.bloqueadoOperacional);
}

/**
 * Governança comercial 3.0: retorna exclusivamente fichas sem bloqueio operacional
 * e com status autorizado ('DOCUMENTADO' ou 'APROVADO PARA PUBLICAÇÃO').
 */
export function getAuthorizedCommercialCards(cards: KnowledgeCard[]): KnowledgeCard[] {
  return cards.filter(
    (card) =>
      !card.bloqueadoOperacional &&
      (card.statusRevisao === 'DOCUMENTADO' || card.statusRevisao === 'APROVADO PARA PUBLICAÇÃO')
  );
}

/**
 * Governança comercial 3.0: retorna exclusivamente códigos de erro documentados
 * ou formalmente aprovados por especialista.
 */
export function getAuthorizedCommercialErrorCodes(codes: ErrorCodeRecord[]): ErrorCodeRecord[] {
  return codes.filter(
    (code) =>
      code.statusRevisao === 'DOCUMENTADO' || code.statusRevisao === 'APROVADO PARA PUBLICAÇÃO'
  );
}

export function normalizeSearchText(text: string): string {
  return text
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .toLowerCase()
    .trim();
}

const SEARCH_SYNONYMS: Record<string, string[]> = {
  pingando: ['vazando', 'agua', 'dreno', 'gotejando'],
  vazando: ['pingando', 'agua', 'dreno', 'fuga'],
  barulho: ['ruido', 'vibracao', 'estalo', 'zumbido'],
  ruido: ['barulho', 'vibracao', 'estalo'],
  gelo: ['congelando', 'congelamento', 'serpentina'],
  congelando: ['gelo', 'congelamento'],
  'nao gela': ['nao refrigera', 'vento morno', 'insuficiente'],
  desarmando: ['disjuntor', 'desligando', 'desligamento', 'queda'],
  placa: ['ipm', 'inverter', 'comunicacao'],
};

export function expandSearchTerms(query: string): string[] {
  const normalized = normalizeSearchText(query);
  if (!normalized) return [];
  const terms = new Set<string>([normalized]);
  for (const [key, extras] of Object.entries(SEARCH_SYNONYMS)) {
    if (normalized.includes(key)) {
      extras.forEach((e) => terms.add(e));
    }
  }
  return [...terms];
}

export function matchesSearchTerms(haystack: string, query: string): boolean {
  const terms = expandSearchTerms(query);
  if (terms.length === 0) return true;
  const normHay = normalizeSearchText(haystack);
  return terms.some((term) => normHay.includes(term));
}

export function getGlobalSearchMatches(
  query: string,
  cards: KnowledgeCard[],
  errorCodes: Array<{ id: string; marca: string; codigo: string; descricaoCurta: string; linhaModeloAplicavel: string }>,
  glossary: Array<{ id: string; termo: string; sigla?: string; definicao: string }>
) {
  if (!normalizeSearchText(query)) {
    return { cards: [], errorCodes: [], glossary: [] };
  }

  return {
    cards: cards.filter((c) =>
      matchesSearchTerms(
        [c.titulo, c.descricao, c.sintomaObservado, c.linhasModelos, ...c.palavrasChave].join(' '),
        query
      )
    ),
    errorCodes: errorCodes.filter((e) =>
      matchesSearchTerms(
        [e.codigo, e.marca, e.descricaoCurta, e.linhaModeloAplicavel].join(' '),
        query
      )
    ),
    glossary: glossary.filter((g) =>
      matchesSearchTerms([g.termo, g.sigla ?? '', g.definicao].join(' '), query)
    ),
  };
}
