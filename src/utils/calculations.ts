import type { KnowledgeCard } from '../types/knowledge';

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

export function getGlobalSearchMatches(
  query: string,
  cards: KnowledgeCard[],
  errorCodes: Array<{ id: string; marca: string; codigo: string; descricaoCurta: string; linhaModeloAplicavel: string }>,
  glossary: Array<{ id: string; termo: string; sigla?: string; definicao: string }>
) {
  const q = query.trim().toLowerCase();
  if (!q) {
    return { cards: [], errorCodes: [], glossary: [] };
  }

  return {
    cards: cards.filter((c) =>
      [c.titulo, c.descricao, c.sintomaObservado, c.linhasModelos, ...c.palavrasChave]
        .join(' ')
        .toLowerCase()
        .includes(q)
    ),
    errorCodes: errorCodes.filter((e) =>
      [e.codigo, e.marca, e.descricaoCurta, e.linhaModeloAplicavel]
        .join(' ')
        .toLowerCase()
        .includes(q)
    ),
    glossary: glossary.filter((g) =>
      [g.termo, g.sigla ?? '', g.definicao].join(' ').toLowerCase().includes(q)
    ),
  };
}
