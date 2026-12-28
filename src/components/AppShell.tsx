import type { ReactNode } from 'react';
import {
  Bookmark,
  BookOpen,
  Calculator,
  Home,
  Moon,
  SearchCode,
  Settings,
  Snowflake,
  Stethoscope,
  Sun,
} from 'lucide-react';
import { APP_CONFIG } from '../config/app.config';
import type { AppRoute, ThemeMode } from '../types/knowledge';

interface AppShellProps {
  activeRoute: AppRoute;
  onNavigate: (route: AppRoute) => void;
  favoritesCount: number;
  theme: ThemeMode;
  onToggleTheme: () => void;
  children: ReactNode;
}

const ICON_MAP: Record<string, typeof Home> = {
  home: Home,
  stethoscope: Stethoscope,
  'search-code': SearchCode,
  'book-open': BookOpen,
  calculator: Calculator,
  bookmark: Bookmark,
  settings: Settings,
};

export function AppShell({
  activeRoute,
  onNavigate,
  favoritesCount,
  theme,
  onToggleTheme,
  children,
}: AppShellProps) {
  const effectiveRoute = activeRoute === 'ficha' ? 'diagnosticos' : activeRoute;
  const mobileNav = APP_CONFIG.navegacao.filter((item) => item.showInMobileBottom);

  return (
    <div className="min-h-screen app-surface flex">
      {/* Sidebar fixa no desktop */}
      <aside className="hidden lg:flex lg:w-64 lg:flex-col lg:fixed lg:inset-y-0 lg:left-0 border-r border-theme app-elevated z-30">
        <div className="flex items-center gap-3 px-5 py-5 border-b border-theme">
          <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-[#0EA5E9]/15 border border-[#0EA5E9]/35">
            <Snowflake className="h-5 w-5 text-[#0EA5E9]" strokeWidth={2.2} />
          </div>
          <div className="min-w-0">
            <p className="truncate text-sm font-extrabold tracking-tight text-primary-theme">
              {APP_CONFIG.nome}
            </p>
            <p className="truncate text-[11px] font-medium text-muted-theme">
              v{APP_CONFIG.versaoApp}
            </p>
          </div>
        </div>

        <nav className="flex-1 space-y-1 overflow-y-auto px-3 py-4" aria-label="Menu principal">
          {APP_CONFIG.navegacao.map((item) => {
            const Icon = ICON_MAP[item.icon] ?? Home;
            const isActive = effectiveRoute === item.id;
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => onNavigate(item.id)}
                className={`flex w-full items-center justify-between rounded-xl px-3.5 py-2.5 text-sm font-semibold transition ${
                  isActive
                    ? 'bg-[#0EA5E9]/15 text-[#0EA5E9]'
                    : 'text-secondary-theme hover:bg-[#0EA5E9]/10 hover:text-primary-theme'
                }`}
              >
                <span className="flex items-center gap-3">
                  <Icon className="h-4.5 w-4.5" strokeWidth={isActive ? 2.4 : 2} />
                  {item.label}
                </span>
                {item.id === 'salvos' && favoritesCount > 0 && (
                  <span className="rounded-full bg-[#22C55E] px-2 py-0.5 text-[11px] font-bold text-[#091D30]">
                    {favoritesCount}
                  </span>
                )}
              </button>
            );
          })}
        </nav>

        <div className="border-t border-theme p-4 space-y-2">
          <button
            type="button"
            onClick={onToggleTheme}
            className="flex w-full items-center justify-center gap-2 rounded-xl border border-theme px-3 py-2 text-xs font-semibold text-secondary-theme hover:border-[#0EA5E9] hover:text-[#0EA5E9] transition"
          >
            {theme === 'dark' ? <Sun className="h-4 w-4" /> : <Moon className="h-4 w-4" />}
            {theme === 'dark' ? 'Tema claro' : 'Tema escuro'}
          </button>
          <p className="text-center text-[10px] text-muted-theme">
            Base {APP_CONFIG.versaoBase}
          </p>
        </div>
      </aside>

      {/* Área principal */}
      <div className="flex min-h-screen min-w-0 flex-1 flex-col overflow-x-hidden lg:pl-64">
        {/* Topo mobile/tablet */}
        <header className="sticky top-0 z-20 flex items-center justify-between gap-2 border-b border-theme app-elevated px-4 py-3 lg:hidden pt-safe backdrop-blur-md">
          <button
            type="button"
            onClick={() => onNavigate('inicio')}
            className="flex flex-1 items-center gap-2.5 min-w-0 text-left"
          >
            <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-[#0EA5E9]/15 border border-[#0EA5E9]/30">
              <Snowflake className="h-5 w-5 text-[#0EA5E9]" strokeWidth={2.2} />
            </div>
            <div className="min-w-0">
              <p className="truncate text-sm font-extrabold tracking-tight text-primary-theme leading-tight">
                {APP_CONFIG.nome}
              </p>
              <p className="truncate text-[11px] text-muted-theme leading-tight">
                {APP_CONFIG.slogan}
              </p>
            </div>
          </button>

          <div className="flex items-center gap-1.5">
            <button
              type="button"
              onClick={onToggleTheme}
              aria-label="Alternar tema claro/escuro"
              className="flex h-9 w-9 items-center justify-center rounded-xl border border-theme text-secondary-theme hover:border-[#0EA5E9] hover:text-[#0EA5E9]"
            >
              {theme === 'dark' ? <Sun className="h-4 w-4" /> : <Moon className="h-4 w-4" />}
            </button>
            <button
              type="button"
              onClick={() => onNavigate('configuracoes')}
              aria-label="Abrir configurações"
              className={`flex h-9 w-9 items-center justify-center rounded-xl border transition ${
                activeRoute === 'configuracoes'
                  ? 'border-[#0EA5E9] bg-[#0EA5E9]/15 text-[#0EA5E9]'
                  : 'border-theme text-secondary-theme hover:border-[#0EA5E9]'
              }`}
            >
              <Settings className="h-4 w-4" />
            </button>
          </div>
        </header>

        <main className="mx-auto w-full max-w-4xl flex-1 px-4 pb-24 pt-4 lg:px-8 lg:pb-10 lg:pt-6">
          {children}
        </main>

        {/* Navegação inferior fixa no mobile */}
        <nav
          aria-label="Navegação inferior"
          className="fixed bottom-0 inset-x-0 z-30 border-t border-theme app-elevated backdrop-blur-md lg:hidden pb-safe"
        >
          <div className="grid grid-cols-5 gap-0.5 px-1.5 pt-1.5">
            {mobileNav.map((item) => {
              const Icon = ICON_MAP[item.icon] ?? Home;
              const isActive = effectiveRoute === item.id;
              return (
                <button
                  key={item.id}
                  id={`mobile-nav-${item.id}`}
                  type="button"
                  onClick={() => onNavigate(item.id)}
                  className={`relative flex min-h-[54px] flex-col items-center justify-center gap-1 rounded-xl px-1 py-1 text-[10px] font-semibold transition active:scale-95 ${
                    isActive
                      ? 'bg-[#0EA5E9]/15 text-[#0EA5E9]'
                      : 'text-muted-theme hover:text-primary-theme'
                  }`}
                >
                  <div className="relative">
                    <Icon className="h-5 w-5" strokeWidth={isActive ? 2.4 : 2} />
                    {item.id === 'salvos' && favoritesCount > 0 && (
                      <span className="absolute -right-2.5 -top-1.5 flex h-4 min-w-[16px] items-center justify-center rounded-full bg-[#22C55E] px-1 text-[9px] font-bold text-[#091D30]">
                        {favoritesCount}
                      </span>
                    )}
                  </div>
                  <span className="truncate max-w-full leading-none">{item.shortLabel}</span>
                </button>
              );
            })}
          </div>
        </nav>
      </div>
    </div>
  );
}
