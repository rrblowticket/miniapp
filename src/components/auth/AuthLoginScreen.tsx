import { KeyRound, Mail, RefreshCw, ShieldAlert, Snowflake } from 'lucide-react';
import { useState } from 'react';
import { APP_CONFIG } from '../../config/app.config';
import { useAuthAccess } from '../../context/AuthAccessContext';

export function AuthLoginScreen({ mode }: { mode: 'login' | 'backend_unconfigured' | 'offline' }) {
  const { requestEmailOtp, verifyEmailOtp, requestPasswordReset, refreshServerAccess, reason } =
    useAuthAccess();
  const [emailInput, setEmailInput] = useState('');
  const [otpInput, setOtpInput] = useState('');
  const [step, setStep] = useState<'email' | 'code'>('email');
  const [busy, setBusy] = useState(false);
  const [msg, setMsg] = useState<{ type: 'ok' | 'err'; text: string } | null>(null);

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
    setStep('code');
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

  const handleRecovery = async () => {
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

  return (
    <div className="min-h-screen app-surface flex items-center justify-center p-4">
      <div className="app-card w-full max-w-md rounded-3xl p-6 sm:p-8 space-y-5">
        <div className="text-center space-y-2">
          <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-2xl bg-[#0EA5E9]/15 border border-[#0EA5E9]/35">
            <Snowflake className="h-7 w-7 text-[#0EA5E9]" />
          </div>
          <h1 className="text-xl font-extrabold text-primary-theme">{APP_CONFIG.nome}</h1>
          <p className="text-xs text-muted-theme">
            v{APP_CONFIG.versaoApp} · Acesso protegido para assinantes do Plano Completo
          </p>
        </div>

        {mode === 'backend_unconfigured' && (
          <div className="rounded-2xl border border-[#F97316]/45 bg-[#F97316]/10 p-4 text-xs leading-relaxed space-y-2">
            <p className="flex items-center gap-1.5 font-bold text-[#FB923C]">
              <ShieldAlert className="h-4 w-4 shrink-0" />
              Ambiente aguardando configuração Supabase
            </p>
            <p className="text-primary-theme/90">
              Por segurança (fail-closed), o acesso pago não é liberado sem autenticação real no
              servidor. Configure <code>VITE_SUPABASE_URL</code>,{' '}
              <code>VITE_SUPABASE_ANON_KEY</code> e as variáveis de servidor descritas em{' '}
              <code>CONFIGURACAO_SUPABASE.md</code>.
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

        {mode === 'login' && (
          <>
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

            {step === 'email' ? (
              <form onSubmit={handleSendLink} className="space-y-3">
                <label className="block space-y-1">
                  <span className="text-xs font-semibold text-secondary-theme">
                    E-mail utilizado na compra (Kiwify)
                  </span>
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
                </label>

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
                <label className="block space-y-1">
                  <span className="text-xs font-semibold text-secondary-theme">
                    Código de acesso enviado para {emailInput}
                  </span>
                  <div className="relative">
                    <KeyRound className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-theme" />
                    <input
                      type="text"
                      required
                      value={otpInput}
                      onChange={(e) => setOtpInput(e.target.value)}
                      placeholder="Digite o código de 6 dígitos"
                      className="app-input h-11 w-full rounded-xl pl-10 pr-3 font-mono text-sm tracking-widest"
                    />
                  </div>
                </label>
                <button
                  type="submit"
                  disabled={busy}
                  className="flex h-11 w-full items-center justify-center gap-2 rounded-xl bg-[#22C55E] text-sm font-bold text-[#091D30] disabled:opacity-50"
                >
                  {busy ? 'Verificando...' : 'Confirmar e entrar'}
                </button>
                <button
                  type="button"
                  onClick={() => setStep('email')}
                  className="w-full text-xs font-semibold text-[#38BDF8]"
                >
                  Alterar e-mail ou reenviar
                </button>
              </form>
            )}

            <div className="flex items-center justify-between pt-2 text-[11px] text-muted-theme">
              <button
                type="button"
                onClick={() => void handleRecovery()}
                className="font-semibold text-[#38BDF8] hover:underline"
              >
                Recuperar acesso
              </button>
              <span>Somente compras aprovadas</span>
            </div>
          </>
        )}
      </div>
    </div>
  );
}
