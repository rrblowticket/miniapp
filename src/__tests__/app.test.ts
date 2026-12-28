import { describe, expect, it } from 'vitest';
import { KNOWLEDGE_CARDS } from '../data/diagnostics';
import { ERROR_CODES } from '../data/error-codes';
import { GLOSSARY_TERMS } from '../data/glossary';
import { OFFICIAL_REFERENCES } from '../data/references';
import { validateBackupPayload } from '../services/storage';
import {
  calculateBudgetTotal,
  calculatePreliminaryBtu,
  filterPublicCards,
  getGlobalSearchMatches,
} from '../utils/calculations';

describe('Split Pro 2.0 — Cálculos e Regras de Negócio', () => {
  it('calcula BTUs preliminares corretamente (sol da manhã)', () => {
    const res = calculatePreliminaryBtu({
      areaM2: 15,
      sunExposure: 'manha',
      people: 2,
      electronics: 1,
    });
    expect(res.totalBtus).toBe(10200);
    expect(res.suggestedCommercialBtu).toBe(12000);
  });

  it('calcula BTUs preliminares corretamente (sol da tarde)', () => {
    const res = calculatePreliminaryBtu({
      areaM2: 25,
      sunExposure: 'tarde',
      people: 3,
      electronics: 2,
    });
    expect(res.totalBtus).toBe(23200);
    expect(res.suggestedCommercialBtu).toBe(24000);
  });

  it('retorna null quando ultrapassa 30.000 BTUs comerciais', () => {
    const res = calculatePreliminaryBtu({
      areaM2: 45,
      sunExposure: 'tarde',
      people: 4,
      electronics: 2,
    });
    expect(res.suggestedCommercialBtu).toBeNull();
  });

  it('calcula orçamento corretamente ignorando valores negativos/inválidos', () => {
    expect(
      calculateBudgetTotal({
        laborBase: 180,
        displacement: 40,
        materials: 25.5,
        additionalServices: -10,
      })
    ).toBe(245.5);
  });
});

describe('Split Pro 2.0 — Segurança e Integridade da Base', () => {
  it('não possui nenhuma aprovação técnica fictícia', () => {
    expect(KNOWLEDGE_CARDS.every((c) => c.statusRevisao !== 'APROVADO PARA PUBLICAÇÃO')).toBe(true);
    expect(ERROR_CODES.every((e) => e.statusRevisao !== 'APROVADO PARA PUBLICAÇÃO')).toBe(true);
  });

  it('todas as referências em fichas e códigos existem no registro oficial', () => {
    const refIds = new Set(OFFICIAL_REFERENCES.map((r) => r.id));
    for (const card of KNOWLEDGE_CARDS) {
      expect(card.referenciasIds.length).toBeGreaterThan(0);
      for (const id of card.referenciasIds) {
        expect(refIds.has(id)).toBe(true);
      }
    }
    for (const code of ERROR_CODES) {
      expect(code.referenciasIds.length).toBeGreaterThan(0);
      for (const id of code.referenciasIds) {
        expect(refIds.has(id)).toBe(true);
      }
    }
  });

  it('filtra fichas de alto risco bloqueadas para views públicas', () => {
    const publicCards = filterPublicCards(KNOWLEDGE_CARDS);
    expect(publicCards.every((c) => !c.bloqueadoOperacional)).toBe(true);
    expect(publicCards.length).toBeLessThan(KNOWLEDGE_CARDS.length);
  });

  it('busca global encontra fichas, códigos e glossário', () => {
    const matches = getGlobalSearchMatches('CH05', KNOWLEDGE_CARDS, ERROR_CODES, GLOSSARY_TERMS);
    expect(matches.errorCodes.some((e) => e.codigo === 'CH05')).toBe(true);
    expect(matches.cards.length).toBeGreaterThan(0);
  });

  it('valida restauração de backup JSON válido e rejeita payload inválido', () => {
    expect(validateBackupPayload('not json')).toBeNull();
    expect(validateBackupPayload('{"foo":"bar"}')).toBeNull();
    const ok = validateBackupPayload(
      JSON.stringify({ favorites: ['diag-nao-gela-triagem'], theme: 'light' })
    );
    expect(ok).not.toBeNull();
    expect(ok?.favorites).toEqual(['diag-nao-gela-triagem']);
    expect(ok?.theme).toBe('light');
  });
});
