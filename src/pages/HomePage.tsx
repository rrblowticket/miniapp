import {
  ArrowRight,
  Bookmark,
  BookOpen,
  Briefcase,
  Calculator,
  CalendarClock,
  ClipboardCheck,
  Clock,
  FileText,
  Gauge,
  PackageCheck,
  Search,
  SearchCode,
  Snowflake,
  Stethoscope,
  Wrench,
} from 'lucide-react';
import { useMemo } from 'react';
import { RiskBadge } from '../components/StatusBadges';
import { APP_CONFIG, type ModuleCardConfig } from '../config/app.config';
import { KNOWLEDGE_CARDS } from '../data/diagnostics';
import { ERROR_CODES } from '../data/error-codes';
import type { AppRoute, KnowledgeCard } from '../types/knowledge';
import {
  getAuthorizedCommercialCards,
  getAuthorizedCommercialErrorCodes,
} from '../utils/calculations';

interface HomePageProps {
  globalQuery: string;
  onGlobalQueryChange: (q: string) => void;
  onSubmitSearch: () => void;
  onSelectCategory: (categoryId: string) => void;
  onSelectCard: (card: KnowledgeCard) => void;
  onNavigate: (route: AppRoute) => void;
  recentIds: string[];
  favorites: string[];
}

const MODULE_ICONS: Record<string, typeof Stethoscope> = {
  stethoscope: Stethoscope,
  wrench: Wrench,
  'package-check': PackageCheck,
  calculator: Calculator,
  'file-text': FileText,
  'clipboard-check': ClipboardCheck,
  briefcase: Briefcase,
  'calendar-clock': CalendarClock,
};

const ACCENT_STYLES: Record<ModuleCardConfig['accent'], { bg: string; text: string; border: string }> = {
  cyan: {
    bg: 'bg-[#0EA5E9]/15',
    text: 'text-[#38BDF8]',
    border: 'border-[#0EA5E9]/30',
  },
  blue: {
    bg: 'bg-sky-500/15',
    text: 'text-sky-300',
    border: 'border-sky-400/30',
  },
  green: {
    bg: 'bg-[#22C55E]/15',
    text: 'text-[#22C55E]',
    border: 'border-[#22C55E]/30',
  },
  orange: {
    bg: 'bg-[#F97316]/15',
    text: 'text-[#FB923C]',
    border: 'border-[#F97316]/30',
  },
};

export function HomePage({
  globalQuery,
  onGlobalQueryChange,
  onSubmitSearch,
  onSelectCategory,
  onSelectCard,
  onNavigate,
  recentIds,
  favorites,
}: HomePageProps) {
  const authorizedCards = useMemo(() => getAuthorizedCommercialCards(KNOWLEDGE_CARDS), []);
  const authorizedCodes = useMemo(() => getAuthorizedCommercialErrorCodes(ERROR_CODES), []);

  const recentCards = recentIds
    .map((id) => authorizedCards.find((c) => c.id === id))
    .filter((c): c is KnowledgeCard => Boolean(c))
    .slice(0, 3);

  return (
    <div className="animate-view space-y-6">
      {/* Hero Central Split Pro 3.0 */}
      <section className="app-card rounded-2xl p-5 sm:p-6 space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <span className="inline-flex items-center gap-1.5 rounded-full bg-[#0EA5E9]/15 border border-[#0EA5E9]/35 px-3 py-1 text-[11px] font-bold text-[#38BDF8]">
            <Snowflake className="h-3.5 w-3.5" />
            {APP_CONFIG.nome}
          </span>
          <span className="rounded-full border border-theme px-2.5 py-0.5 text-[11px] font-semibold text-[#22C55E]">
            v{APP_CONFIG.versaoApp}
          </span>
        </div>

        <div>
          <h1 className="text-xl sm:text-2xl font-extrabold tracking-tight text-primary-theme leading-tight">
            {APP_CONFIG.headline}
          </h1>
          <p className="mt-2 text-sm text-secondary-theme leading-relaxed">
            {APP_CONFIG.subheadline}
          </p>
        </div>

        {/* Busca global */}
        <form
          onSubmit={(e) => {
            e.preventDefault();
            onSubmitSearch();
          }}
          className="relative"
        >
          <Search className="pointer-events-none absolute left-3.5 top-1/2 h-5 w-5 -translate-y-1/2 text-muted-theme" />
          <input
            id="global-search-input"
            type="search"
            value={globalQuery}
            onChange={(e) => onGlobalQueryChange(e.target.value)}
            placeholder="Buscar sintoma, código, marca ou modelo..."
            className="app-input h-12 w-full rounded-xl pl-11 pr-24 text-sm font-medium"
          />
          <button
            type="submit"
            className="absolute right-1.5 top-1/2 -translate-y-1/2 rounded-lg bg-[#0EA5E9] px-3.5 py-2 text-xs font-bold text-[#091D30] transition active:scale-95 hover:bg-[#38BDF8]"
          >
            Buscar
          </button>
        </form>

        {/* Indicadores de conteúdo autorizado */}
        <div className="grid grid-cols-3 gap-2 pt-1 text-center">
          <div className="rounded-xl border border-theme px-2 py-2.5">
            <p className="font-mono text-lg font-extrabold text-[#38BDF8]">
              {authorizedCards.length}
            </p>
            <p className="text-[11px] font-medium text-muted-theme">Fichas liberadas</p>
          </div>
          <div className="rounded-xl border border-theme px-2 py-2.5">
            <p className="font-mono text-lg font-extrabold text-[#22C55E]">
              {authorizedCodes.length}
            </p>
            <p className="text-[11px] font-medium text-muted-theme">Códigos seguros</p>
          </div>
          <div className="rounded-xl border border-theme px-2 py-2.5">
            <p className="font-mono text-lg font-extrabold text-[#F97316]">8</p>
            <p className="text-[11px] font-medium text-muted-theme">Módulos ativos</p>
          </div>
        </div>
      </section>

      {/* Dashboard principal: 8 módulos obrigatórios */}
      <section className="space-y-3">
        <div className="flex items-center justify-between">
          <h2 className="text-base font-bold text-primary-theme">Central de ferramentas</h2>
          <span className="text-[11px] font-medium text-muted-theme">8 módulos</span>
        </div>

        <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
          {APP_CONFIG.modulosDashboard.map((mod) => {
            const Icon = MODULE_ICONS[mod.icon] ?? Stethoscope;
            const accent = ACCENT_STYLES[mod.accent];
            return (
              <button
                key={mod.id}
                id={mod.id}
                type="button"
                onClick={() => onNavigate(mod.route)}
                className="app-card app-card-interactive flex flex-col justify-between rounded-2xl p-4 text-left transition active:scale-[0.98]"
              >
                <div
                  className={`flex h-10 w-10 items-center justify-center rounded-xl border ${accent.bg} ${accent.border}`}
                >
                  <Icon className={`h-5 w-5 ${accent.text}`} strokeWidth={2.2} />
                </div>
                <div className="mt-3">
                  <p className="text-sm font-bold text-primary-theme leading-tight">{mod.title}</p>
                  <p className="mt-1 text-[11px] text-muted-theme leading-snug">
                    {mod.description}
                  </p>
                </div>
              </button>
            );
          })}
        </div>
      </section>

      {/* Atalhos rápidos complementares */}
      <section className="grid grid-cols-3 gap-2.5">
        <button
          type="button"
          onClick={() => onNavigate('codigos')}
          className="app-card app-card-interactive flex flex-col items-start rounded-xl p-3.5 text-left transition"
        >
          <SearchCode className="h-4.5 w-4.5 text-[#38BDF8]" />
          <span className="mt-2 text-xs font-bold text-primary-theme">Códigos</span>
          <span className="text-[10px] text-muted-theme">{authorizedCodes.length} liberados</span>
        </button>
        <button
          type="button"
          onClick={() => onNavigate('ferramentas')}
          className="app-card app-card-interactive flex flex-col items-start rounded-xl p-3.5 text-left transition"
        >
          <Gauge className="h-4.5 w-4.5 text-[#22C55E]" />
          <span className="mt-2 text-xs font-bold text-primary-theme">Carga BTU</span>
          <span className="text-[10px] text-muted-theme">Estimativa inicial</span>
        </button>
        <button
          type="button"
          onClick={() => onNavigate('biblioteca')}
          className="app-card app-card-interactive flex flex-col items-start rounded-xl p-3.5 text-left transition"
        >
          <BookOpen className="h-4.5 w-4.5 text-[#F97316]" />
          <span className="mt-2 text-xs font-bold text-primary-theme">Biblioteca</span>
          <span className="text-[10px] text-muted-theme">Manuais e glossário</span>
        </button>
      </section>

      {/* Categorias de consulta */}
      <section className="space-y-3">
        <div className="flex items-center justify-between">
          <h2 className="text-base font-bold text-primary-theme">Categorias de diagnóstico</h2>
          <button
            type="button"
            onClick={() => onNavigate('diagnosticos')}
            className="inline-flex items-center gap-1 text-xs font-semibold text-[#0EA5E9]"
          >
            Ver todas <ArrowRight className="h-3.5 w-3.5" />
          </button>
        </div>

        <div className="grid grid-cols-2 sm:grid-cols-3 gap-2.5">
          {APP_CONFIG.categorias
            .filter((cat) => authorizedCards.some((c) => c.categoriaId === cat.id))
            .slice(0, 9)
            .map((cat) => {
              const count = authorizedCards.filter((c) => c.categoriaId === cat.id).length;
              return (
                <button
                  key={cat.id}
                  type="button"
                  onClick={() => onSelectCategory(cat.id)}
                  className="app-card app-card-interactive rounded-xl p-3.5 text-left transition active:scale-[0.98]"
                >
                  <div className="flex items-center justify-between gap-2">
                    <p className="text-xs font-bold text-primary-theme leading-snug">{cat.nome}</p>
                    <span className="rounded-md bg-[#0EA5E9]/15 px-1.5 py-0.5 font-mono text-[10px] font-bold text-[#38BDF8]">
                      {count}
                    </span>
                  </div>
                  <p className="mt-1 text-[11px] text-muted-theme line-clamp-2">
                    {cat.descricaoCurta}
                  </p>
                </button>
              );
            })}
        </div>
      </section>

      {/* Acessos recentes e favoritos */}
      {(recentCards.length > 0 || favorites.length > 0) && (
        <section className="space-y-3">
          <div className="flex items-center justify-between">
            <h2 className="inline-flex items-center gap-2 text-base font-bold text-primary-theme">
              <Clock className="h-4 w-4 text-[#0EA5E9]" />
              Últimos acessos
            </h2>
            <button
              type="button"
              onClick={() => onNavigate('salvos')}
              className="inline-flex items-center gap-1 text-xs font-semibold text-[#0EA5E9]"
            >
              <Bookmark className="h-3.5 w-3.5" />
              Favoritos ({favorites.length})
            </button>
          </div>
          <div className="space-y-2.5">
            {recentCards.map((card) => (
              <button
                key={card.id}
                type="button"
                onClick={() => onSelectCard(card)}
                className="app-card app-card-interactive flex w-full items-center justify-between gap-3 rounded-xl p-3.5 text-left transition"
              >
                <div className="min-w-0">
                  <p className="truncate text-sm font-bold text-primary-theme">{card.titulo}</p>
                  <div className="mt-1.5 flex flex-wrap gap-1.5">
                    <RiskBadge level={card.risco} />
                  </div>
                </div>
                <ArrowRight className="h-4 w-4 shrink-0 text-[#0EA5E9]" />
              </button>
            ))}
          </div>
        </section>
      )}
    </div>
  );
}
