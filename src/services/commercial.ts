import { isCommercialActionAllowed } from '../config/featureFlags';

export interface UtmParams {
  utm_source?: string;
  utm_medium?: string;
  utm_campaign?: string;
  utm_content?: string;
  utm_term?: string;
}

/**
 * Pontos de integração futura com Hotmart, webhooks e UTM.
 * Permanece rigorosamente BLOQUEADO enquanto COMMERCIAL_ENABLED ou CHECKOUT_ENABLED forem false.
 * Nenhum evento real de compra ou Pixel é disparado neste estágio.
 */
export function captureUtmParams(search: string): UtmParams {
  const params = new URLSearchParams(search);
  const utm: UtmParams = {};
  for (const key of ['utm_source', 'utm_medium', 'utm_campaign', 'utm_content', 'utm_term'] as const) {
    const val = params.get(key);
    if (val) utm[key] = val;
  }
  return utm;
}

export function getCheckoutUrlPlaceholder(_planId: 'basico' | 'completo'): {
  allowed: boolean;
  url: string | null;
  reason: string;
} {
  if (!isCommercialActionAllowed()) {
    return {
      allowed: false,
      url: null,
      reason: 'Comercialização e checkout desativados (COMMERCIAL_ENABLED=false / CHECKOUT_ENABLED=false).',
    };
  }
  return {
    allowed: false,
    url: null,
    reason: 'Links oficiais Hotmart ainda não configurados.',
  };
}
