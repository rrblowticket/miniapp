import { Bookmark, ChevronRight, Search, X } from 'lucide-react';
import { useMemo, useState } from 'react';
import { RiskBadge } from '../components/StatusBadges';
import { APP_CONFIG } from '../config/app.config';
import { KNOWLEDGE_CARDS } from '../data/diagnostics';
import type { EquipmentTechnology, KnowledgeCard } from '../types/knowledge';
import { matchesSearchTerms } from '../utils/calculations';

interface DiagnosticsPageProps {
  initialQuery: string;
  initialCategory: string;
  favorites: string[];
  checklists: Record<string, string[]>;
  onSelectCard: (card: KnowledgeCard) => void;
  onToggleFavorite: (id: string) => void;
}

export function DiagnosticsPage({
  initialQuery,
  initialCategory,
  favorites,
  checklists,
  onSelectCard,
  onToggleFavorite,
}: DiagnosticsPageProps) {
  const [query, setQuery] = useState(initialQuery);
  const [categoryId, setCategoryId] = useState(initialCategory || 'todos');
  const [technology, setTechnology] = useState<'Todas' | EquipmentTechnology>('Todas');

  const filtered = useMemo(() => {
    const q = query.trim();
    return KNOWLEDGE_CARDS.filter((card) => {
      if (categoryId !== 'todos' && card.categoriaId !== categoryId) return false;
      if (technology !== 'Todas' && card.tecnologia !== 'Ambos' && card.tecnologia !== technology) {
        return false;
      }
      if (!q) return true;
      const hay = [
        card.titulo,
        card.descricao,
        card.sintomaObservado,
        card.linhasModelos,
        ...card.palavrasChave,
        ...card.causasFundamentadas,
      ].join(' ');
      return matchesSearchTerms(hay, q);
    });
  }, [query, categoryId, technology]);

  const activeCategoryIds = new Set(KNOWLEDGE_CARDS.map((c) => c.categoriaId));
  const visibleCategories = APP_CONFIG.categorias.filter((cat) => activeCategoryIds.has(cat.id));

  return (
    <div className="animate-view space-y-4">
      <div>
        <h1 className="text-xl font-extrabold text-primary-theme">Guias de Diagnóstico</h1>
        <p className="text-xs text-muted-theme mt-0.5">
          Pesquise por sintoma, equipamento ou termo popular (ex.: pingando, barulho, não gela).
        </p>
      </div>

      {/* Busca */}
      <div className="relative">
        <Search className="pointer-events-none absolute left-3.5 top-1/2 h-5 w-5 -translate-y-1/2 text-muted-theme" />
        <input
          id="diagnostics-search-input"
          type="search"
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          placeholder="Buscar sintoma, peça ou modelo..."
          className="app-input h-12 w-full rounded-xl pl-11 pr-10 text-sm"
        />
        {query && (
          <button
            type="button"
            onClick={() => setQuery('')}
            aria-label="Limpar busca"
            className="absolute right-2.5 top-1/2 flex h-7 w-7 -translate-y-1/2 items-center justify-center rounded-full bg-slate-700/40 text-secondary-theme"
          >
            <X className="h-4 w-4" />
          </button>
        )}
      </div>

      {/* Chips de categoria */}
      <div className="no-scrollbar -mx-4 flex gap-2 overflow-x-auto px-4 pb-1 lg:mx-0 lg:flex-wrap lg:px-0">
        <button
          type="button"
          onClick={() => setCategoryId('todos')}
          className={`min-h-[38px] shrink-0 rounded-full border px-3.5 py-1.5 text-xs font-semibold transition ${
            categoryId === 'todos'
              ? 'border-[#0EA5E9] bg-[#0EA5E9] text-[#091D30]'
              : 'border-theme app-elevated text-secondary-theme'
          }`}
        >
          Todas ({KNOWLEDGE_CARDS.length})
        </button>
        {visibleCategories.map((cat) => (
          <button
            key={cat.id}
            type="button"
            onClick={() => setCategoryId(cat.id)}
            className={`min-h-[38px] shrink-0 rounded-full border px-3.5 py-1.5 text-xs font-semibold transition ${
              categoryId === cat.id
                ? 'border-[#0EA5E9] bg-[#0EA5E9] text-[#091D30]'
                : 'border-theme app-elevated text-secondary-theme'
            }`}
          >
            {cat.nome}
          </button>
        ))}
      </div>

      {/* Filtro de tecnologia */}
      <div className="flex flex-wrap items-center justify-between gap-2 text-xs">
        <div className="flex items-center gap-1.5">
          {(['Todas', 'On/Off', 'Inverter'] as const).map((tech) => (
            <button
              key={tech}
              type="button"
              onClick={() => setTechnology(tech)}
              className={`rounded-lg border px-2.5 py-1 font-semibold transition ${
                technology === tech
                  ? 'border-[#38BDF8] bg-[#0EA5E9]/15 text-[#38BDF8]'
                  : 'border-theme text-muted-theme'
              }`}
            >
              {tech}
            </button>
          ))}
        </div>

        <span className="text-muted-theme">
          {filtered.length} {filtered.length === 1 ? 'guia' : 'guias'}
        </span>
      </div>

      {/* Lista de guias */}
      {filtered.length === 0 ? (
        <div className="app-card rounded-2xl p-8 text-center">
          <p className="text-sm font-bold text-primary-theme">Nenhum guia encontrado</p>
          <p className="mt-1 text-xs text-muted-theme">
            Tente buscar por outro termo ou limpe os filtros acima.
          </p>
        </div>
      ) : (
        <div className="grid gap-3 md:grid-cols-2">
          {filtered.map((card) => {
            const isFav = favorites.includes(card.id);
            const done = checklists[card.id]?.length ?? 0;
            const total = card.pontosInvestigacao.length;
            const cleanTitle = card.titulo.replace(/\s*\(área restrita\)/i, '');
            return (
              <article
                key={card.id}
                className="app-card app-card-interactive rounded-2xl p-4 flex flex-col justify-between gap-3 transition"
              >
                <div className="flex items-start justify-between gap-2">
                  <button
                    type="button"
                    onClick={() => onSelectCard(card)}
                    className="min-w-0 flex-1 text-left"
                  >
                    <div className="flex flex-wrap items-center gap-1.5">
                      <RiskBadge level={card.risco} />
                      <span className="rounded-lg border border-theme px-2 py-0.5 text-[11px] font-medium text-muted-theme">
                        {card.tecnologia}
                      </span>
                    </div>

                    <h2 className="mt-2.5 text-[15px] font-bold leading-snug text-primary-theme">
                      {cleanTitle}
                    </h2>
                    <p className="mt-1 text-xs leading-relaxed text-secondary-theme line-clamp-2">
                      {card.sintomaObservado}
                    </p>
                  </button>

                  <button
                    type="button"
                    onClick={() => onToggleFavorite(card.id)}
                    aria-label={isFav ? 'Remover dos favoritos' : 'Favoritar guia'}
                    className={`flex h-9 w-9 shrink-0 items-center justify-center rounded-xl border transition ${
                      isFav
                        ? 'border-[#22C55E]/50 bg-[#22C55E]/15 text-[#22C55E]'
                        : 'border-theme text-muted-theme hover:text-primary-theme'
                    }`}
                  >
                    <Bookmark className="h-4 w-4" fill={isFav ? 'currentColor' : 'none'} />
                  </button>
                </div>

                <button
                  type="button"
                  onClick={() => onSelectCard(card)}
                  className="flex items-center justify-between border-t border-theme pt-2.5 text-xs font-semibold text-[#0EA5E9]"
                >
                  <span>
                    Abrir guia · Checklist {done}/{total}
                  </span>
                  <ChevronRight className="h-4 w-4" />
                </button>
              </article>
            );
          })}
        </div>
      )}
    </div>
  );
}
