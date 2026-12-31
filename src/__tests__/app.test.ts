import { describe, expect, it } from 'vitest';
import { FEATURE_FLAGS, isCommercialActionAllowed } from '../config/featureFlags';
import { KNOWLEDGE_CARDS } from '../data/diagnostics';
import { ERROR_CODES } from '../data/error-codes';
import { GLOSSARY_TERMS } from '../data/glossary';
import { OFFICIAL_REFERENCES } from '../data/references';
import { captureUtmParams, getCheckoutUrlPlaceholder } from '../services/commercial';
import { validateBackupPayload } from '../services/storage';
import {
  canAccessAdminPanel,
  canApproveForPublication,
  getSafeSessionSummary,
  isValidSupabasePublishableKey,
} from '../services/supabase';
import {
  calculateBudgetTotal,
  calculatePreliminaryBtu,
  getAuthorizedCommercialCards,
  getGlobalSearchMatches,
  matchesSearchTerms,
  normalizeSearchText,
} from '../utils/calculations';

describe('Central Split Pro 3.0 — Cálculos e Regras de Negócio', () => {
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

describe('Central Split Pro 3.0 — Busca com Acentos e Sinônimos', () => {
  it('normaliza acentos corretamente', () => {
    expect(normalizeSearchText('Refrigeração Insuficiente')).toBe('refrigeracao insuficiente');
  });

  it('encontra fichas usando sinônimos populares (pingando -> vazando/dreno)', () => {
    expect(matchesSearchTerms('Evaporadora com vazamento de água no dreno', 'pingando')).toBe(true);
    expect(matchesSearchTerms('Ruído anormal na unidade interna', 'barulho')).toBe(true);
  });

  it('busca global encontra fichas, códigos e glossário apenas no conteúdo seguro liberado', () => {
    const ch05Matches = getGlobalSearchMatches('CH05', KNOWLEDGE_CARDS, ERROR_CODES, GLOSSARY_TERMS);
    expect(ch05Matches.errorCodes.some((e) => e.codigo === 'CH05')).toBe(true);
    // Card restrito de comunicação foi isolado fisicamente no servidor
    expect(ch05Matches.cards.length).toBe(0);

    const drenoMatches = getGlobalSearchMatches('dreno', KNOWLEDGE_CARDS, ERROR_CODES, GLOSSARY_TERMS);
    expect(drenoMatches.cards.length).toBeGreaterThan(0);
  });
});

describe('Central Split Pro 3.0 — Segurança, RBAC, Flags e Integridade', () => {
  it('mantém comercialização e checkout desativados por padrão', () => {
    expect(FEATURE_FLAGS.COMMERCIAL_ENABLED).toBe(false);
    expect(FEATURE_FLAGS.CHECKOUT_ENABLED).toBe(false);
    expect(FEATURE_FLAGS.TECHNICAL_APPROVAL_REQUIRED).toBe(true);
    expect(isCommercialActionAllowed()).toBe(false);
    expect(getCheckoutUrlPlaceholder('completo').allowed).toBe(false);
  });

  it('captura parâmetros UTM sem disparar eventos externos', () => {
    const utm = captureUtmParams('?utm_source=meta&utm_campaign=teste');
    expect(utm).toEqual({ utm_source: 'meta', utm_campaign: 'teste' });
  });

  it('bloqueia acesso administrativo e aprovação sem autenticação real de servidor', () => {
    const session = getSafeSessionSummary();
    expect(session.authenticated).toBe(false);
    expect(canAccessAdminPanel('admin', false)).toBe(false);
    expect(canApproveForPublication('specialist_reviewer', false)).toBe(false);
    expect(canApproveForPublication('customer', true)).toBe(false);
    expect(canApproveForPublication('specialist_reviewer', true)).toBe(true);
  });

  it('não possui nenhuma aprovação técnica fictícia nem registro pendente no bundle frontend', () => {
    expect(KNOWLEDGE_CARDS.length).toBe(14);
    expect(KNOWLEDGE_CARDS.every((c) => !c.bloqueadoOperacional)).toBe(true);
    expect(KNOWLEDGE_CARDS.every((c) => c.statusRevisao === 'DOCUMENTADO')).toBe(true);
    expect(ERROR_CODES.length).toBe(8);
    expect(ERROR_CODES.every((e) => e.statusRevisao === 'DOCUMENTADO')).toBe(true);
  });

  it('todas as referências em fichas e códigos públicos existem no registro oficial', () => {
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

  it('garante que todas as fichas retornadas pelo filtro comercial estão autorizadas', () => {
    const authorized = getAuthorizedCommercialCards(KNOWLEDGE_CARDS);
    expect(authorized.length).toBe(KNOWLEDGE_CARDS.length);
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

  it('aceita somente chaves sb_publishable_ no frontend e rejeita sb_secret_ ou JWT legado', () => {
    expect(isValidSupabasePublishableKey('sb_publishable_testkey1234567890')).toBe(true);
    expect(isValidSupabasePublishableKey('  sb_publishable_testkey1234567890  ')).toBe(true);
    expect(isValidSupabasePublishableKey('sb_secret_testkey1234567890')).toBe(false);
    expect(isValidSupabasePublishableKey('eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.abc.def')).toBe(false);
    expect(isValidSupabasePublishableKey('sb_publishable_')).toBe(false);
    expect(isValidSupabasePublishableKey('')).toBe(false);
    expect(isValidSupabasePublishableKey(undefined)).toBe(false);
  });
});
