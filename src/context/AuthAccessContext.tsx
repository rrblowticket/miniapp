import { createContext, useCallback, useContext, useEffect, useState, type ReactNode } from 'react';
import {
  getSupabaseBrowserClient,
  isSupabaseConfigured,
  type ClientAccessState,
  type UserRole,
} from '../services/supabase';
import { purgePrivateLocalSessionData } from '../services/storage';

interface AccessApiPayload {
  ok: boolean;
  configured?: boolean;
  access?: {
    userId: string;
    email: string;
    emailVerified: boolean;
    role: UserRole;
    accessState: 'active' | 'basic_plan_only' | 'pending_purchase' | 'revoked';
    hasAppAccess: boolean;
    activeEntitlements: string[];
    purchasesCount: number;
    reason?: string;
  };
  error?: string;
}

interface AuthAccessContextValue {
  configured: boolean;
  accessState: ClientAccessState;
  userId: string | null;
  email: string | null;
  role: UserRole;
  accessToken: string | null;
  hasAppAccess: boolean;
  reason: string | null;
  isOnline: boolean;
  requestEmailOtp: (email: string) => Promise<{ ok: boolean; error?: string }>;
  verifyEmailOtp: (email: string, token: string) => Promise<{ ok: boolean; error?: string }>;
  requestPasswordReset: (email: string) => Promise<{ ok: boolean; error?: string }>;
  refreshServerAccess: () => Promise<void>;
  signOut: () => Promise<void>;
}

const AuthAccessContext = createContext<AuthAccessContextValue | null>(null);

export function AuthAccessProvider({ children }: { children: ReactNode }) {
  const configured = isSupabaseConfigured();
  const [accessState, setAccessState] = useState<ClientAccessState>(
    configured ? 'checking' : 'backend_unconfigured'
  );
  const [userId, setUserId] = useState<string | null>(null);
  const [email, setEmail] = useState<string | null>(null);
  const [role, setRole] = useState<UserRole>('visitor');
  const [accessToken, setAccessToken] = useState<string | null>(null);
  const [reason, setReason] = useState<string | null>(null);
  const [isOnline, setIsOnline] = useState<boolean>(
    typeof navigator === 'undefined' ? true : navigator.onLine
  );

  useEffect(() => {
    const onOnline = () => setIsOnline(true);
    const onOffline = () => setIsOnline(false);
    window.addEventListener('online', onOnline);
    window.addEventListener('offline', onOffline);
    return () => {
      window.removeEventListener('online', onOnline);
      window.removeEventListener('offline', onOffline);
    };
  }, []);

  const verifyWithServer = useCallback(async (jwt: string | null) => {
    if (!configured) {
      setAccessState('backend_unconfigured');
      return;
    }
    if (!jwt) {
      setAccessState('unauthenticated');
      setRole('visitor');
      setReason(null);
      return;
    }
    if (typeof navigator !== 'undefined' && !navigator.onLine) {
      setAccessState('offline_unverified');
      setReason('Conexão necessária para validar sua autorização de acesso.');
      return;
    }

    setAccessState('checking');
    try {
      const res = await fetch('/api/me/access', {
        method: 'GET',
        headers: { Authorization: `Bearer ${jwt}` },
        cache: 'no-store',
      });
      if (res.status === 401) {
        setAccessState('unauthenticated');
        setRole('visitor');
        return;
      }
      const data = (await res.json()) as AccessApiPayload;
      if (!res.ok || !data.ok || !data.access) {
        setAccessState('offline_unverified');
        setReason(data.error ?? 'Não foi possível validar sua licença no servidor.');
        return;
      }

      setRole(data.access.role);
      setReason(data.access.reason ?? null);
      setAccessState(data.access.accessState);

      if (data.access.accessState === 'revoked') {
        await purgePrivateLocalSessionData(data.access.userId);
      }
    } catch {
      setAccessState('offline_unverified');
      setReason('Sem resposta do servidor de validação de acesso.');
    }
  }, [configured]);

  useEffect(() => {
    if (!configured) return;
    const supabase = getSupabaseBrowserClient();
    if (!supabase) return;

    let mounted = true;
    void supabase.auth.getSession().then(({ data }) => {
      if (!mounted) return;
      const session = data.session;
      setUserId(session?.user.id ?? null);
      setEmail(session?.user.email ?? null);
      setAccessToken(session?.access_token ?? null);
      void verifyWithServer(session?.access_token ?? null);
    });

    const { data: listener } = supabase.auth.onAuthStateChange((_event, session) => {
      if (!mounted) return;
      setUserId(session?.user.id ?? null);
      setEmail(session?.user.email ?? null);
      setAccessToken(session?.access_token ?? null);
      void verifyWithServer(session?.access_token ?? null);
    });

    return () => {
      mounted = false;
      listener.subscription.unsubscribe();
    };
  }, [configured, verifyWithServer]);

  const requestEmailOtp = useCallback(async (rawEmail: string) => {
    const supabase = getSupabaseBrowserClient();
    if (!supabase) {
      return { ok: false, error: 'Autenticação Supabase ainda não configurada neste ambiente.' };
    }
    const cleanEmail = rawEmail.trim().toLowerCase();
    const { error } = await supabase.auth.signInWithOtp({
      email: cleanEmail,
      options: {
        emailRedirectTo: window.location.origin,
      },
    });
    if (error) return { ok: false, error: error.message };
    return { ok: true };
  }, []);

  const verifyEmailOtp = useCallback(async (rawEmail: string, token: string) => {
    const supabase = getSupabaseBrowserClient();
    if (!supabase) {
      return { ok: false, error: 'Autenticação Supabase ainda não configurada.' };
    }
    const { error } = await supabase.auth.verifyOtp({
      email: rawEmail.trim().toLowerCase(),
      token: token.trim(),
      type: 'email',
    });
    if (error) return { ok: false, error: error.message };
    return { ok: true };
  }, []);

  const requestPasswordReset = useCallback(async (rawEmail: string) => {
    const supabase = getSupabaseBrowserClient();
    if (!supabase) {
      return { ok: false, error: 'Autenticação Supabase ainda não configurada.' };
    }
    const { error } = await supabase.auth.resetPasswordForEmail(rawEmail.trim().toLowerCase(), {
      redirectTo: window.location.origin,
    });
    if (error) return { ok: false, error: error.message };
    return { ok: true };
  }, []);

  const refreshServerAccess = useCallback(async () => {
    await verifyWithServer(accessToken);
  }, [accessToken, verifyWithServer]);

  const signOut = useCallback(async () => {
    const prevId = userId;
    const supabase = getSupabaseBrowserClient();
    if (supabase) {
      await supabase.auth.signOut();
    }
    await purgePrivateLocalSessionData(prevId);
    setUserId(null);
    setEmail(null);
    setRole('visitor');
    setAccessToken(null);
    setReason(null);
    setAccessState(configured ? 'unauthenticated' : 'backend_unconfigured');
  }, [configured, userId]);

  const hasAppAccess = accessState === 'active';

  return (
    <AuthAccessContext.Provider
      value={{
        configured,
        accessState,
        userId,
        email,
        role,
        accessToken,
        hasAppAccess,
        reason,
        isOnline,
        requestEmailOtp,
        verifyEmailOtp,
        requestPasswordReset,
        refreshServerAccess,
        signOut,
      }}
    >
      {children}
    </AuthAccessContext.Provider>
  );
}

export function useAuthAccess() {
  const ctx = useContext(AuthAccessContext);
  if (!ctx) throw new Error('useAuthAccess deve ser usado dentro de AuthAccessProvider.');
  return ctx;
}
