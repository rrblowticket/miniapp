import { Clock, LogOut, RefreshCw } from 'lucide-react';
import { useAuthAccess } from '../../context/AuthAccessContext';

export function AccessPendingScreen({ basicPlanOnly }: { basicPlanOnly?: boolean }) {
  const { email, reason, refreshServerAccess, signOut } = useAuthAccess();

  return (
    <div className="min-h-screen app-surface flex items-center justify-center p-4">
      <div className="app-card w-full max-w-md rounded-3xl p-6 sm:p-8 text-center space-y-4">
        <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-2xl bg-[#F97316]/15 border border-[#F97316]/40">
          <Clock className="h-7 w-7 text-[#F97316]" />
        </div>
        <h1 className="text-xl font-extrabold text-primary-theme">
          {basicPlanOnly ? 'Seu plano é o Plano Básico (PDF)' : 'Acesso pendente de liberação'}
        </h1>
        <p className="text-xs text-secondary-theme leading-relaxed">
          {basicPlanOnly
            ? 'Identificamos sua licença do Plano Básico — Instala Split Pro (PDF). Este plano não inclui Diagnóstico 5.0 nem acesso aos módulos exclusivos do aplicativo Central Split Pro (disponíveis no Plano Completo).'
            : reason ??
              'O simples cadastro de um e-mail não libera as funcionalidades pagas. Aguardamos a confirmação de uma licença ativa vinculada ao seu e-mail.'}
        </p>
        {email && (
          <p className="rounded-xl border border-theme px-3 py-2 text-xs font-mono text-primary-theme">
            {email}
          </p>
        )}
        <div className="space-y-2 pt-2">
          <button
            type="button"
            onClick={() => void refreshServerAccess()}
            className="flex h-11 w-full items-center justify-center gap-2 rounded-xl bg-[#0EA5E9] text-sm font-bold text-[#091D30]"
          >
            <RefreshCw className="h-4 w-4" /> Verificar novamente
          </button>
          <button
            type="button"
            onClick={() => void signOut()}
            className="flex h-10 w-full items-center justify-center gap-2 rounded-xl border border-theme text-xs font-semibold text-secondary-theme"
          >
            <LogOut className="h-4 w-4" /> Sair da conta
          </button>
        </div>
      </div>
    </div>
  );
}
