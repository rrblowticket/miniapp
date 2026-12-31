import { Ban, LogOut } from 'lucide-react';
import { useAuthAccess } from '../../context/AuthAccessContext';

export function AccessRevokedScreen() {
  const { email, reason, signOut } = useAuthAccess();

  return (
    <div className="min-h-screen app-surface flex items-center justify-center p-4">
      <div className="app-card w-full max-w-md rounded-3xl p-6 sm:p-8 text-center space-y-4">
        <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-2xl bg-[#DC2626]/15 border border-[#DC2626]/40">
          <Ban className="h-7 w-7 text-red-400" />
        </div>
        <h1 className="text-xl font-extrabold text-primary-theme">Acesso revogado</h1>
        <p className="text-xs text-secondary-theme leading-relaxed">
          {reason ??
            'O acesso vinculado a esta conta foi revogado em decorrência de reembolso, chargeback ou ação administrativa.'}
        </p>
        {email && (
          <p className="rounded-xl border border-theme px-3 py-2 text-xs font-mono text-primary-theme">
            {email}
          </p>
        )}
        <p className="text-[11px] text-muted-theme">
          Se acredita que houve um engano, entre em contato com o suporte informando o e-mail da
          compra.
        </p>
        <button
          type="button"
          onClick={() => void signOut()}
          className="flex h-11 w-full items-center justify-center gap-2 rounded-xl border border-theme text-sm font-semibold text-primary-theme"
        >
          <LogOut className="h-4 w-4" /> Sair da conta
        </button>
      </div>
    </div>
  );
}
