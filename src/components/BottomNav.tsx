import { Bookmark, Calculator, SearchCode, Stethoscope } from 'lucide-react';
import type { AppTab } from '../types';

interface BottomNavProps {
  activeTab: AppTab;
  onChangeTab: (tab: AppTab) => void;
  savedCount: number;
}

const NAV_ITEMS: Array<{
  id: AppTab;
  label: string;
  icon: typeof Stethoscope;
}> = [
  { id: 'diagnosticos', label: 'Diagnósticos', icon: Stethoscope },
  { id: 'codigos', label: 'Códigos', icon: SearchCode },
  { id: 'calculadoras', label: 'Calculadoras', icon: Calculator },
  { id: 'salvos', label: 'Salvos', icon: Bookmark },
];

export function BottomNav({ activeTab, onChangeTab, savedCount }: BottomNavProps) {
  return (
    <nav
      aria-label="Navegação principal"
      className="fixed bottom-0 left-1/2 z-40 w-full max-w-md -translate-x-1/2 border-t border-slate-800/90 bg-[#0B1220]/95 backdrop-blur-md pb-safe"
    >
      <div className="grid grid-cols-4 gap-1 px-2 pt-2">
        {NAV_ITEMS.map(({ id, label, icon: Icon }) => {
          const isActive = activeTab === id;
          return (
            <button
              key={id}
              id={`nav-tab-${id}`}
              type="button"
              onClick={() => onChangeTab(id)}
              aria-current={isActive ? 'page' : undefined}
              className={`relative flex min-h-[56px] flex-col items-center justify-center gap-1 rounded-xl px-1 py-1.5 text-[11px] font-semibold transition-all active:scale-95 ${
                isActive
                  ? 'bg-[#0EA5E9]/15 text-[#0EA5E9]'
                  : 'text-slate-400 hover:bg-[#131C31] hover:text-slate-200'
              }`}
            >
              <div className="relative">
                <Icon className="h-5 w-5" strokeWidth={isActive ? 2.4 : 2} />
                {id === 'salvos' && savedCount > 0 && (
                  <span className="absolute -right-2.5 -top-1.5 flex h-4 min-w-[16px] items-center justify-center rounded-full bg-[#10B981] px-1 text-[10px] font-bold text-[#0B1220]">
                    {savedCount}
                  </span>
                )}
              </div>
              <span className="truncate max-w-full leading-none">{label}</span>
              {isActive && (
                <span className="absolute bottom-1 h-0.5 w-6 rounded-full bg-[#0EA5E9]" />
              )}
            </button>
          );
        })}
      </div>
    </nav>
  );
}
