import { LogOut, RefreshCw, Settings, ShieldCheck, UserCheck } from 'lucide-react';
import { useAuthAccess } from '../context/AuthAccessContext';
import type { AppRoute } from '../types/knowledge';

interface ProfilePageProps {
  onNavigate: (route: AppRoute) => void;
}

export function ProfilePage({ onNavigate }: ProfilePageProps) {
  const { email, role, accessState, configured, refreshServerAccess, signOut } = useAuthAccess();
  const isStaff = role === 'admin' || role === 'specialist_reviewer' || role === 'content_editor';

  return (
    <div className="animate-view space-y-4">
      <div>
        <h1 className="text-xl font-extrabold text-primary-theme">Perfil e Conta</h1>
        <p className="mt-0.5 text-xs text-muted-theme">
          Sessão verificada, plano ativo, preferências e segurança.
        </p>
      </div>

      <section className="app-card rounded-2xl p-5 space-y-3">
        <div className="flex items-center gap-3">
          <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-[#0EA5E9]/15 border border-[#0EA5E9]/35">
            <UserCheck className="h-6 w-6 text-[#0EA5E9]" />
          </div>
          <div className="min-w-0">
            <p className="truncate text-sm font-bold text-primary-theme">
              {email ?? 'Conta não conectada'}
            </p>
            <p className="text-xs text-secondary-theme">
              Perfil: <span className="font-mono font-semibold">{role}</span> · Status:{' '}
              <span className="font-semibold text-[#22C55E]">{accessState}</span>
            </p>
          </div>
        </div>

        <div className="flex flex-wrap gap-2 pt-2">
          <button
            type="button"
            onClick={() => void refreshServerAccess()}
            className="inline-flex h-9 items-center gap-1.5 rounded-xl border border-theme px-3 text-xs font-semibold text-[#38BDF8]"
          >
            <RefreshCw className="h-3.5 w-3.5" /> Revalidar licença
          </button>
          {configured && (
            <button
              type="button"
              onClick={() => void signOut()}
              className="inline-flex h-9 items-center gap-1.5 rounded-xl border border-[#DC2626]/40 bg-[#DC2626]/10 px-3 text-xs font-semibold text-red-300"
            >
              <LogOut className="h-3.5 w-3.5" /> Sair e limpar cache privado
            </button>
          )}
        </div>
      </section>

      <div className="grid gap-3 sm:grid-cols-2">
        <button
          type="button"
          onClick={() => onNavigate('configuracoes')}
          className="app-card app-card-interactive flex items-center gap-3 rounded-2xl p-4 text-left"
        >
          <Settings className="h-5 w-5 text-[#0EA5E9]" />
          <div>
            <p className="text-sm font-bold text-primary-theme">Preferências & Backup</p>
            <p className="text-[11px] text-muted-theme">Tema, fonte, instalação PWA e JSON</p>
          </div>
        </button>

        {isStaff && (
          <button
            type="button"
            onClick={() => onNavigate('admin')}
            className="app-card app-card-interactive flex items-center gap-3 rounded-2xl border border-[#F97316]/40 p-4 text-left"
          >
            <ShieldCheck className="h-5 w-5 text-[#F97316]" />
            <div>
              <p className="text-sm font-bold text-primary-theme">Painel Administrativo</p>
              <p className="text-[11px] text-muted-theme">Compradores Kiwify e revisão técnica</p>
            </div>
          </button>
        )}
      </div>
    </div>
  );
}
