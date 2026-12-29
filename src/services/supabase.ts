/**
 * Adaptador Supabase fail-closed (sem dependências pesadas nem chaves privadas).
 * Quando VITE_SUPABASE_URL e VITE_SUPABASE_ANON_KEY não estão configuradas,
 * o aplicativo não simula autenticação nem aprovações de servidor.
 */

export type UserRole =
  | 'admin'
  | 'specialist_reviewer'
  | 'content_editor'
  | 'customer'
  | 'visitor';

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
  // Quando as credenciais forem fornecidas no ambiente, o fluxo real de
  // Supabase Auth deve popular esta sessão validada pelo servidor.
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
