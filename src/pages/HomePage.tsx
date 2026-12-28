import {
  ArrowRight,
  Bookmark,
  BookOpen,
  Calculator,
  Clock,
  Search,
  SearchCode,
  ShieldAlert,
  Stethoscope,
} from 'lucide-react';
import { APP_CONFIG } from '../config/app.config';
import { KNOWLEDGE_CARDS } from '../data/diagnostics';
import { ERROR_CODES } from '../data/error-codes';
import type { AppRoute, KnowledgeCard } from '../types/knowledge';
import { ReviewStatusBadge } from '../components/StatusBadges';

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
  const recentCards = recentIds
    .map((id) => KNOWLEDGE_CARDS.find((c) => c.id === id))
    .filter((c): c is KnowledgeCard => Boolean(c))
    .slice(0, 3);

  const documentedCount = KNOWLEDGE_CARDS.filter((c) => c.statusRevisao === 'DOCUMENTADO').length;
  const pendingCount = KNOWLEDGE_CARDS.filter(
    (c) => c.statusRevisao === 'PENDENTE DE REVISÃO TÉCNICA'
  ).length;

  return (
    <div className="animate-view space-y-6">
      {/* Hero compacto */}
      <section className="app-card rounded-2xl p-5 sm:p-6 space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <span className="inline-flex items-center rounded-full bg-[#0EA5E9]/15 border border-[#0EA5E9]/35 px-3 py-1 text-[11px] font-bold text-[#38BDF8]">
            {APP_CONFIG.nome} · v{APP_CONFIG.versaoApp}
          </span>
          <span className="inline-flex items-center gap-1.5 text-[11px] font-semibold text-amber-300">
            <ShieldAlert className="h-3.5 w-3.5" />
            Em validação técnica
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
            placeholder="Buscar sintoma, código, marca ou peça..."
            className="app-input h-12 w-full rounded-xl pl-11 pr-24 text-sm font-medium"
          />
          <button
            type="submit"
            className="absolute right-1.5 top-1/2 -translate-y-1/2 rounded-lg bg-[#0EA5E9] px-3.5 py-2 text-xs font-bold text-[#091D30] transition active:scale-95 hover:bg-[#38BDF8]"
          >
            Buscar
          </button>
        </form>

        {/* Contagem real e transparente da base */}
        <div className="grid grid-cols-3 gap-2 pt-1 text-center">
          <div className="rounded-xl border border-theme px-2 py-2.5">
            <p className="font-mono text-lg font-extrabold text-[#38BDF8]">
              {KNOWLEDGE_CARDS.length}
            </p>
            <p className="text-[11px] font-medium text-muted-theme">Fichas reais</p>
          </div>
          <div className="rounded-xl border border-theme px-2 py-2.5">
            <p className="font-mono text-lg font-extrabold text-[#22C55E]">
              {documentedCount}
            </p>
            <p className="text-[11px] font-medium text-muted-theme">Documentadas</p>
          </div>
          <div className="rounded-xl border border-theme px-2 py-2.5">
            <p className="font-mono text-lg font-extrabold text-[#F59E0B]">
              {pendingCount}
            </p>
            <p className="text-[11px] font-medium text-muted-theme">Em revisão</p>
          </div>
        </div>
      </section>

      {/* Atalhos rápidos */}
      <section className="grid grid-cols-2 sm:grid-cols-4 gap-3">
        <button
          type="button"
          onClick={() => onNavigate('diagnosticos')}
          className="app-card app-card-interactive rounded-2xl p-4 text-left transition active:scale-[0.98]"
        >
          <Stethoscope className="h-5 w-5 text-[#0EA5E9]" />
          <p className="mt-2.5 text-sm font-bold text-primary-theme">Diagnósticos</p>
          <p className="text-[11px] text-muted-theme">{KNOWLEDGE_CARDS.length} fichas</p>
        </button>
        <button
          type="button"
          onClick={() => onNavigate('codigos')}
          className="app-card app-card-interactive rounded-2xl p-4 text-left transition active:scale-[0.98]"
        >
          <SearchCode className="h-5 w-5 text-[#38BDF8]" />
          <p className="mt-2.5 text-sm font-bold text-primary-theme">Códigos</p>
          <p className="text-[11px] text-muted-theme">{ERROR_CODES.length} auditados</p>
        </button>
        <button
          type="button"
          onClick={() => onNavigate('biblioteca')}
          className="app-card app-card-interactive rounded-2xl p-4 text-left transition active:scale-[0.98]"
        >
          <BookOpen className="h-5 w-5 text-[#22C55E]" />
          <p className="mt-2.5 text-sm font-bold text-primary-theme">Biblioteca</p>
          <p className="text-[11px] text-muted-theme">Fontes e glossário</p>
        </button>
        <button
          type="button"
          onClick={() => onNavigate('ferramentas')}
          className="app-card app-card-interactive rounded-2xl p-4 text-left transition active:scale-[0.98]"
        >
          <Calculator className="h-5 w-5 text-[#F59E0B]" />
          <p className="mt-2.5 text-sm font-bold text-primary-theme">Ferramentas</p>
          <p className="text-[11px] text-muted-theme">BTUs e registro</p>
        </button>
      </section>

      {/* Categorias de sintomas */}
      <section className="space-y-3">
        <div className="flex items-center justify-between">
          <h2 className="text-base font-bold text-primary-theme">Categorias de consulta</h2>
          <button
            type="button"
            onClick={() => onNavigate('diagnosticos')}
            className="inline-flex items-center gap-1 text-xs font-semibold text-[#0EA5E9]"
          >
            Ver todas <ArrowRight className="h-3.5 w-3.5" />
          </button>
        </div>

        <div className="grid grid-cols-2 sm:grid-cols-3 gap-2.5">
          {APP_CONFIG.categorias.slice(0, 9).map((cat) => {
            const count = KNOWLEDGE_CARDS.filter((c) => c.categoriaId === cat.id).length;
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
              Acessos recentes
            </h2>
            <button
              type="button"
              onClick={() => onNavigate('salvos')}
              className="inline-flex items-center gap-1 text-xs font-semibold text-[#0EA5E9]"
            >
              <Bookmark className="h-3.5 w-3.5" />
              Salvos ({favorites.length})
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
                    <ReviewStatusBadge status={card.statusRevisao} />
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
