import { createClient, type SupabaseClient } from '@supabase/supabase-js';

/**
 * Adaptador Supabase Auth no frontend (usa SOMENTE chaves públicas VITE_*).
 * Nunca expõe service_role_key nem tokens Kiwify no navegador.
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

export function isSupabaseConfigured(): boolean {
  const url = import.meta.env?.VITE_SUPABASE_URL;
  const anonKey = import.meta.env?.VITE_SUPABASE_ANON_KEY;
  return Boolean(url && anonKey && url.startsWith('https://'));
}

let cachedClient: SupabaseClient | null = null;

export function getSupabaseBrowserClient(): SupabaseClient | null {
  if (!isSupabaseConfigured()) return null;
  if (!cachedClient) {
    cachedClient = createClient(
      String(import.meta.env.VITE_SUPABASE_URL),
      String(import.meta.env.VITE_SUPABASE_ANON_KEY),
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
