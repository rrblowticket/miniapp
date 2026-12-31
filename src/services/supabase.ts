import { createClient, type SupabaseClient } from '@supabase/supabase-js';

/**
 * Adaptador Supabase Auth no frontend (usa SOMENTE chave pública VITE_SUPABASE_PUBLISHABLE_KEY).
 * Aceita exclusivamente chaves no formato novo `sb_publishable_...` (rejeita `sb_secret_...` e JWTs legados `eyJ...`).
 * Nunca expõe SUPABASE_SECRET_KEY (`sb_secret_...`) nem tokens Kiwify no navegador.
 * Permanece rigorosamente fail-closed quando não configurado.
 */

export type UserRole =
  | 'admin'
  | 'specialist_reviewer'
  | 'content_editor'
  | 'customer'
  | 'visitor';

export type ClientAccessState =
  | 'unauthenticated'
  | 'session_expired'
  | 'checking'
  | 'active'
  | 'order_bump_only'
  | 'basic_plan_only'
  | 'pending_purchase'
  | 'revoked'
  | 'backend_unconfigured'
  | 'offline_unverified';

export interface AuthSessionSummary {
  configured: boolean;
  authenticated: boolean;
  userId: string | null;
  email: string | null;
  role: UserRole;
}

const PUBLISHABLE_KEY_PREFIX = 'sb_publishable_';

export function isValidSupabasePublishableKey(key: string | undefined): boolean {
  if (!key) return false;
  const trimmed = key.trim();
  return trimmed.startsWith(PUBLISHABLE_KEY_PREFIX) && trimmed.length > PUBLISHABLE_KEY_PREFIX.length;
}

export function isSupabaseConfigured(): boolean {
  const url = import.meta.env?.VITE_SUPABASE_URL?.trim();
  const publishableKey = import.meta.env?.VITE_SUPABASE_PUBLISHABLE_KEY;
  return Boolean(url && url.startsWith('https://') && isValidSupabasePublishableKey(publishableKey));
}

let cachedClient: SupabaseClient | null = null;

export function getSupabaseBrowserClient(): SupabaseClient | null {
  if (!isSupabaseConfigured()) return null;
  if (!cachedClient) {
    cachedClient = createClient(
      String(import.meta.env.VITE_SUPABASE_URL).trim(),
      String(import.meta.env.VITE_SUPABASE_PUBLISHABLE_KEY).trim(),
      {
        auth: {
          persistSession: true,
          autoRefreshToken: true,
          detectSessionInUrl: true,
        },
      }
    );
  }
  return cachedClient;
}

export function getSafeSessionSummary(): AuthSessionSummary {
  if (!isSupabaseConfigured()) {
    return {
      configured: false,
      authenticated: false,
      userId: null,
      email: null,
      role: 'visitor',
    };
  }
  return {
    configured: true,
    authenticated: false,
    userId: null,
    email: null,
    role: 'visitor',
  };
}

export function canApproveForPublication(role: UserRole, serverAuthenticated: boolean): boolean {
  if (!serverAuthenticated) return false;
  return role === 'specialist_reviewer' || role === 'admin';
}

export function canAccessAdminPanel(role: UserRole, serverAuthenticated: boolean): boolean {
  if (!serverAuthenticated) return false;
  return role === 'admin' || role === 'specialist_reviewer' || role === 'content_editor';
}
