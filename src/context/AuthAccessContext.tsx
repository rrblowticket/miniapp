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
    accessState: 'active' | 'order_bump_only' | 'basic_plan_only' | 'pending_purchase' | 'revoked';
    hasAppAccess: boolean;
    hasOrderBumpAccess: boolean;
    hasBasicPdfAccess: boolean;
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
  hasOrderBumpAccess: boolean;
  hasBasicPdfAccess: boolean;
  passwordRecoveryMode: boolean;
  reason: string | null;
  isOnline: boolean;
  signInWithPassword: (email: string, password: string) => Promise<{ ok: boolean; error?: string }>;
  requestEmailOtp: (email: string) => Promise<{ ok: boolean; error?: string }>;
  verifyEmailOtp: (email: string, token: string) => Promise<{ ok: boolean; error?: string }>;
  requestPasswordReset: (email: string) => Promise<{ ok: boolean; error?: string }>;
  updatePassword: (newPassword: string) => Promise<{ ok: boolean; error?: string }>;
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
  const [hasOrderBumpAccess, setHasOrderBumpAccess] = useState(false);
  const [hasBasicPdfAccess, setHasBasicPdfAccess] = useState(false);
  const [passwordRecoveryMode, setPasswordRecoveryMode] = useState(false);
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

  const verifyWithServer = useCallback(
    async (jwt: string | null, hadSessionBefore = false) => {
      if (!configured) {
        setAccessState('backend_unconfigured');
        return;
      }
      if (!jwt) {
        setRole('visitor');
        setHasOrderBumpAccess(false);
        setHasBasicPdfAccess(false);
        setReason(hadSessionBefore ? 'Sua sessão expirou. Faça login novamente.' : null);
        setAccessState(hadSessionBefore ? 'session_expired' : 'unauthenticated');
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
          await purgePrivateLocalSessionData(userId);
          setRole('visitor');
          setHasOrderBumpAccess(false);
          setHasBasicPdfAccess(false);
          setReason('Sua sessão expirou ou foi invalidada pelo servidor. Faça login novamente.');
          setAccessState('session_expired');
          return;
        }
        const data = (await res.json()) as AccessApiPayload;
        if (!res.ok || !data.ok || !data.access) {
          setAccessState('offline_unverified');
          setReason(data.error ?? 'Não foi possível validar sua licença no servidor.');
          return;
        }

        setRole(data.access.role);
        setHasOrderBumpAccess(Boolean(data.access.hasOrderBumpAccess));
        setHasBasicPdfAccess(Boolean(data.access.hasBasicPdfAccess));
        setReason(data.access.reason ?? null);
        setAccessState(data.access.accessState);

        if (data.access.accessState === 'revoked') {
          await purgePrivateLocalSessionData(data.access.userId);
        }
      } catch {
        setAccessState('offline_unverified');
        setReason('Sem resposta do servidor de validação de acesso.');
      }
    },
    [configured, userId]
  );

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
      void verifyWithServer(session?.access_token ?? null, false);
    });

    const { data: listener } = supabase.auth.onAuthStateChange((event, session) => {
      if (!mounted) return;
      if (event === 'PASSWORD_RECOVERY') {
        setPasswordRecoveryMode(true);
      }
      setUserId(session?.user.id ?? null);
      setEmail(session?.user.email ?? null);
      setAccessToken(session?.access_token ?? null);
      void verifyWithServer(session?.access_token ?? null, event === 'TOKEN_REFRESHED' && !session);
    });

    return () => {
      mounted = false;
      listener.subscription.unsubscribe();
    };
  }, [configured, verifyWithServer]);

  const signInWithPassword = useCallback(async (rawEmail: string, password: string) => {
    const supabase = getSupabaseBrowserClient();
    if (!supabase) {
      return { ok: false, error: 'Autenticação Supabase ainda não configurada neste ambiente.' };
    }
    const { error } = await supabase.auth.signInWithPassword({
      email: rawEmail.trim().toLowerCase(),
      password,
    });
    if (error) return { ok: false, error: error.message };
    return { ok: true };
  }, []);

  const requestEmailOtp = useCallback(async (rawEmail: string) => {
    const supabase = getSupabaseBrowserClient();
    if (!supabase) {
      return { ok: false, error: 'Autenticação Supabase ainda não configurada neste ambiente.' };
    }
    const { error } = await supabase.auth.signInWithOtp({
      email: rawEmail.trim().toLowerCase(),
      options: { emailRedirectTo: window.location.origin },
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

  const updatePassword = useCallback(async (newPassword: string) => {
    const supabase = getSupabaseBrowserClient();
    if (!supabase) {
      return { ok: false, error: 'Autenticação Supabase ainda não configurada.' };
    }
    if (newPassword.length < 8) {
      return { ok: false, error: 'A senha deve ter pelo menos 8 caracteres.' };
    }
    const { error } = await supabase.auth.updateUser({ password: newPassword });
    if (error) return { ok: false, error: error.message };
    setPasswordRecoveryMode(false);
    return { ok: true };
  }, []);

  const refreshServerAccess = useCallback(async () => {
    await verifyWithServer(accessToken, Boolean(userId));
  }, [accessToken, userId, verifyWithServer]);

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
    setHasOrderBumpAccess(false);
    setHasBasicPdfAccess(false);
    setPasswordRecoveryMode(false);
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
        hasOrderBumpAccess,
        hasBasicPdfAccess,
        passwordRecoveryMode,
        reason,
        isOnline,
        signInWithPassword,
        requestEmailOtp,
        verifyEmailOtp,
        requestPasswordReset,
        updatePassword,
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
