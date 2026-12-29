/**
 * Travas de governança e comercialização.
 * Por padrão, vendas e checkout permanecem DESATIVADOS e aprovação técnica é OBRIGATÓRIA.
 * No backend Supabase, as mesmas travas são reforçadas na tabela public.app_settings.
 */
function envFlag(key: string, defaultValue: boolean): boolean {
  const raw = import.meta.env?.[key];
  if (typeof raw !== 'string' || raw.trim() === '') return defaultValue;
  return raw.toLowerCase() === 'true';
}

export const FEATURE_FLAGS = {
  COMMERCIAL_ENABLED: envFlag('VITE_COMMERCIAL_ENABLED', false),
  CHECKOUT_ENABLED: envFlag('VITE_CHECKOUT_ENABLED', false),
  TECHNICAL_APPROVAL_REQUIRED: envFlag('VITE_TECHNICAL_APPROVAL_REQUIRED', true),
} as const;

export function isCommercialActionAllowed(): boolean {
  return FEATURE_FLAGS.COMMERCIAL_ENABLED && FEATURE_FLAGS.CHECKOUT_ENABLED;
}
