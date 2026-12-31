import type { AppRoute } from '../types/knowledge';

export interface SubNavTab {
  route: AppRoute;
  label: string;
  matchRoutes?: AppRoute[];
}

interface SectionSubNavProps {
  activeRoute: AppRoute;
  tabs: SubNavTab[];
  onNavigate: (route: AppRoute) => void;
}

export function SectionSubNav({ activeRoute, tabs, onNavigate }: SectionSubNavProps) {
  return (
    <div className="no-scrollbar -mx-4 mb-4 flex gap-2 overflow-x-auto px-4 pb-1 lg:mx-0 lg:flex-wrap lg:px-0">
      {tabs.map((tab) => {
        const isActive =
          activeRoute === tab.route || Boolean(tab.matchRoutes?.includes(activeRoute));
        return (
          <button
            key={tab.route}
            type="button"
            onClick={() => onNavigate(tab.route)}
            className={`min-h-[38px] shrink-0 rounded-full border px-3.5 py-1.5 text-xs font-semibold transition active:scale-95 ${
              isActive
                ? 'border-[#0EA5E9] bg-[#0EA5E9] text-[#091D30]'
                : 'border-theme app-elevated text-secondary-theme hover:border-[#0EA5E9]/50 hover:text-primary-theme'
            }`}
          >
            {tab.label}
          </button>
        );
      })}
    </div>
  );
}
