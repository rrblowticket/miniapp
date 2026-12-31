import { KeyRound, Lock, Mail, RefreshCw, ShieldAlert, Snowflake } from 'lucide-react';
import { useState } from 'react';
import { APP_CONFIG } from '../../config/app.config';
import { useAuthAccess } from '../../context/AuthAccessContext';

export function AuthLoginScreen({
  mode,
}: {
  mode: 'login' | 'session_expired' | 'recovery' | 'backend_unconfigured' | 'offline';
}) {
  const {
    signInWithPassword,
    requestEmailOtp,
    verifyEmailOtp,
    requestPasswordReset,
    updatePassword,
    refreshServerAccess,
    reason,
  } = useAuthAccess();

  const [authMethod, setAuthMethod] = useState<'password' | 'otp'>('password');
  const [emailInput, setEmailInput] = useState('');
  const [passwordInput, setPasswordInput] = useState('');
  const [newPasswordInput, setNewPasswordInput] = useState('');
  const [otpInput, setOtpInput] = useState('');
  const [otpSent, setOtpSent] = useState(false);
  const [busy, setBusy] = useState(false);
  const [msg, setMsg] = useState<{ type: 'ok' | 'err'; text: string } | null>(null);

  const handlePasswordLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!emailInput.trim() || !passwordInput) return;
    setBusy(true);
    setMsg(null);
    const res = await signInWithPassword(emailInput, passwordInput);
    setBusy(false);
    if (!res.ok) {
      setMsg({ type: 'err', text: res.error ?? 'E-mail ou senha inválidos.' });
    }
  };

  const handleSendLink = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!emailInput.trim()) return;
    setBusy(true);
    setMsg(null);
    const res = await requestEmailOtp(emailInput);
    setBusy(false);
    if (!res.ok) {
      setMsg({ type: 'err', text: res.error ?? 'Não foi possível enviar o código.' });
      return;
    }
    setOtpSent(true);
    setMsg({
      type: 'ok',
      text: 'Enviamos um link seguro e código de verificação para seu e-mail.',
    });
  };

  const handleVerifyCode = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!otpInput.trim()) return;
    setBusy(true);
    setMsg(null);
    const res = await verifyEmailOtp(emailInput, otpInput);
    setBusy(false);
    if (!res.ok) {
      setMsg({ type: 'err', text: res.error ?? 'Código inválido ou expirado.' });
    }
  };

  const handleRecoveryRequest = async () => {
    if (!emailInput.trim()) {
      setMsg({ type: 'err', text: 'Informe seu e-mail acima para recuperar o acesso.' });
      return;
    }
    setBusy(true);
    const res = await requestPasswordReset(emailInput);
    setBusy(false);
    setMsg(
      res.ok
        ? { type: 'ok', text: 'Instruções de recuperação enviadas para seu e-mail.' }
        : { type: 'err', text: res.error ?? 'Falha ao solicitar recuperação.' }
    );
  };

  const handleUpdatePassword = async (e: React.FormEvent) => {
    e.preventDefault();
    setBusy(true);
    setMsg(null);
    const res = await updatePassword(newPasswordInput);
    setBusy(false);
    setMsg(
      res.ok
        ? { type: 'ok', text: 'Senha redefinida com sucesso!' }
        : { type: 'err', text: res.error ?? 'Não foi possível atualizar a senha.' }
    );
  };

  const showLoginForm = mode === 'login' || mode === 'session_expired';

  return (
    <div className="min-h-screen app-surface flex items-center justify-center p-4">
      <div className="app-card w-full max-w-md rounded-3xl p-6 sm:p-8 space-y-5">
        <div className="text-center space-y-2">
          <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-2xl bg-[#0EA5E9]/15 border border-[#0EA5E9]/35">
            <Snowflake className="h-7 w-7 text-[#0EA5E9]" />
          </div>
          <h1 className="text-xl font-extrabold text-primary-theme">{APP_CONFIG.nome}</h1>
          <p className="text-xs text-muted-theme">
            v{APP_CONFIG.versaoApp} · Acesso protegido e validado no servidor
          </p>
        </div>

        {mode === 'session_expired' && (
          <div className="rounded-2xl border border-[#F97316]/45 bg-[#F97316]/10 p-3.5 text-xs text-[#FB923C]">
            <strong>Sessão expirada:</strong>{' '}
            {reason ?? 'Por segurança, entre novamente para validar sua licença.'}
          </div>
        )}

        {mode === 'backend_unconfigured' && (
          <div className="rounded-2xl border border-[#F97316]/45 bg-[#F97316]/10 p-4 text-xs leading-relaxed space-y-2">
            <p className="flex items-center gap-1.5 font-bold text-[#FB923C]">
              <ShieldAlert className="h-4 w-4 shrink-0" />
              Ambiente aguardando configuração Supabase
            </p>
            <p className="text-primary-theme/90">
              Por segurança (fail-closed), o acesso pago não é liberado sem autenticação real no
              servidor. Projeto exclusivo previsto: <code>qlowgmipqqtanbmddaaw</code>. Configure as
              variáveis descritas em <code>CONFIGURACAO_SUPABASE.md</code>.
            </p>
          </div>
        )}

        {mode === 'offline' && (
          <div className="rounded-2xl border border-[#F97316]/45 bg-[#F97316]/10 p-4 text-xs space-y-3">
            <p className="font-bold text-[#FB923C]">Sem conexão para validar sua licença</p>
            <p className="text-primary-theme/90">
              {reason ??
                'Conecte-se à internet para confirmar que seu acesso permanece ativo no servidor.'}
            </p>
            <button
              type="button"
              onClick={() => void refreshServerAccess()}
              className="inline-flex h-10 w-full items-center justify-center gap-2 rounded-xl bg-[#0EA5E9] text-xs font-bold text-[#091D30]"
            >
              <RefreshCw className="h-4 w-4" /> Tentar validar novamente
            </button>
          </div>
        )}

        {mode === 'recovery' && (
          <form onSubmit={handleUpdatePassword} className="space-y-3">
            <p className="text-xs text-secondary-theme">
              Defina uma nova senha (mínimo de 8 caracteres) para concluir a recuperação do acesso.
            </p>
            {msg && (
              <div
                className={`rounded-xl border p-3 text-xs ${
                  msg.type === 'ok'
                    ? 'border-[#22C55E]/40 bg-[#22C55E]/10 text-[#22C55E]'
                    : 'border-[#DC2626]/40 bg-[#DC2626]/10 text-red-300'
                }`}
              >
                {msg.text}
              </div>
            )}
            <div className="relative">
              <Lock className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-theme" />
              <input
                type="password"
                required
                minLength={8}
                value={newPasswordInput}
                onChange={(e) => setNewPasswordInput(e.target.value)}
                placeholder="Nova senha"
                className="app-input h-11 w-full rounded-xl pl-10 pr-3 text-sm"
              />
            </div>
            <button
              type="submit"
              disabled={busy}
              className="flex h-11 w-full items-center justify-center rounded-xl bg-[#22C55E] text-sm font-bold text-[#091D30]"
            >
              {busy ? 'Salvando...' : 'Atualizar senha'}
            </button>
          </form>
        )}

        {showLoginForm && (
          <>
            <div className="grid grid-cols-2 gap-1.5 rounded-xl border border-theme p-1 text-xs">
              <button
                type="button"
                onClick={() => {
                  setAuthMethod('password');
                  setMsg(null);
                }}
                className={`h-8 rounded-lg font-bold transition ${
                  authMethod === 'password'
                    ? 'bg-[#0EA5E9] text-[#091D30]'
                    : 'text-secondary-theme'
                }`}
              >
                E-mail e senha
              </button>
              <button
                type="button"
                onClick={() => {
                  setAuthMethod('otp');
                  setMsg(null);
                }}
                className={`h-8 rounded-lg font-bold transition ${
                  authMethod === 'otp' ? 'bg-[#0EA5E9] text-[#091D30]' : 'text-secondary-theme'
                }`}
              >
                Link / Código OTP
              </button>
            </div>

            {msg && (
              <div
                className={`rounded-xl border p-3 text-xs ${
                  msg.type === 'ok'
                    ? 'border-[#22C55E]/40 bg-[#22C55E]/10 text-[#22C55E]'
                    : 'border-[#DC2626]/40 bg-[#DC2626]/10 text-red-300'
                }`}
              >
                {msg.text}
              </div>
            )}

            {authMethod === 'password' ? (
              <form onSubmit={handlePasswordLogin} className="space-y-3">
                <div className="relative">
                  <Mail className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-theme" />
                  <input
                    type="email"
                    required
                    value={emailInput}
                    onChange={(e) => setEmailInput(e.target.value)}
                    placeholder="seu@email.com"
                    className="app-input h-11 w-full rounded-xl pl-10 pr-3 text-sm"
                  />
                </div>
                <div className="relative">
                  <Lock className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-theme" />
                  <input
                    type="password"
                    required
                    value={passwordInput}
                    onChange={(e) => setPasswordInput(e.target.value)}
                    placeholder="Sua senha"
                    className="app-input h-11 w-full rounded-xl pl-10 pr-3 text-sm"
                  />
                </div>
                <button
                  type="submit"
                  disabled={busy}
                  className="flex h-11 w-full items-center justify-center gap-2 rounded-xl bg-[#0EA5E9] text-sm font-bold text-[#091D30] disabled:opacity-50"
                >
                  {busy ? 'Entrando...' : 'Entrar'}
                </button>
              </form>
            ) : !otpSent ? (
              <form onSubmit={handleSendLink} className="space-y-3">
                <div className="relative">
                  <Mail className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-theme" />
                  <input
                    type="email"
                    required
                    value={emailInput}
                    onChange={(e) => setEmailInput(e.target.value)}
                    placeholder="E-mail da compra (Kiwify)"
                    className="app-input h-11 w-full rounded-xl pl-10 pr-3 text-sm"
                  />
                </div>
                <button
                  type="submit"
                  disabled={busy}
                  className="flex h-11 w-full items-center justify-center gap-2 rounded-xl bg-[#0EA5E9] text-sm font-bold text-[#091D30] disabled:opacity-50"
                >
                  {busy ? 'Enviando...' : 'Receber código / link seguro'}
                </button>
              </form>
            ) : (
              <form onSubmit={handleVerifyCode} className="space-y-3">
                <div className="relative">
                  <KeyRound className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-theme" />
                  <input
                    type="text"
                    required
                    value={otpInput}
                    onChange={(e) => setOtpInput(e.target.value)}
                    placeholder="Código de 6 dígitos"
                    className="app-input h-11 w-full rounded-xl pl-10 pr-3 font-mono text-sm tracking-widest"
                  />
                </div>
                <button
                  type="submit"
                  disabled={busy}
                  className="flex h-11 w-full items-center justify-center gap-2 rounded-xl bg-[#22C55E] text-sm font-bold text-[#091D30] disabled:opacity-50"
                >
                  {busy ? 'Verificando...' : 'Confirmar e entrar'}
                </button>
                <button
                  type="button"
                  onClick={() => setOtpSent(false)}
                  className="w-full text-xs font-semibold text-[#38BDF8]"
                >
                  Alterar e-mail ou reenviar
                </button>
              </form>
            )}

            <div className="flex items-center justify-between pt-2 text-[11px] text-muted-theme">
              <button
                type="button"
                onClick={() => void handleRecoveryRequest()}
                className="font-semibold text-[#38BDF8] hover:underline"
              >
                Recuperar acesso
              </button>
              <span>Licença validada no servidor</span>
            </div>
          </>
        )}
      </div>
    </div>
  );
}
