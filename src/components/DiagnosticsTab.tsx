import { Bookmark, ChevronRight, Search, X } from 'lucide-react';
import { useMemo, useState } from 'react';
import { DIAGNOSTIC_CATEGORIES, DIAGNOSTICOS } from '../data/diagnosticos';
import type { DiagnosticCategory, DiagnosticItem } from '../types';
import { UrgencyBadge } from './UrgencyBadge';

interface DiagnosticsTabProps {
  savedIds: string[];
  checkProgress: Record<string, number[]>;
  onSelectDiagnostic: (item: DiagnosticItem) => void;
  onToggleSave: (id: string) => void;
}

export function DiagnosticsTab({
  savedIds,
  checkProgress,
  onSelectDiagnostic,
  onToggleSave,
}: DiagnosticsTabProps) {
  const [query, setQuery] = useState('');
  const [category, setCategory] = useState<DiagnosticCategory>('Todos');

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    return DIAGNOSTICOS.filter((item) => {
      const matchCat = category === 'Todos' || item.categoria === category;
      if (!matchCat) return false;
      if (!q) return true;
      const haystack = [
        item.titulo,
        item.resumo,
        item.categoria,
        ...item.palavrasChave,
        ...item.pecasFrequentes,
      ]
        .join(' ')
        .toLowerCase();
      return haystack.includes(q);
    });
  }, [query, category]);

  return (
    <div className="animate-fade-slide space-y-4 px-4 pb-28 pt-4">
      {/* Busca instantânea */}
      <div className="relative">
        <Search className="pointer-events-none absolute left-3.5 top-1/2 h-5 w-5 -translate-y-1/2 text-slate-400" />
        <input
          id="diagnostic-search-input"
          type="search"
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          placeholder="Buscar sintoma, peça ou defeito..."
          className="h-12 w-full rounded-2xl border border-slate-700/80 bg-[#131C31] pl-11 pr-10 text-sm text-white placeholder:text-slate-400 focus:border-[#0EA5E9] focus:outline-none focus:ring-2 focus:ring-[#0EA5E9]/25"
        />
        {query && (
          <button
            type="button"
            onClick={() => setQuery('')}
            aria-label="Limpar busca"
            className="absolute right-2.5 top-1/2 flex h-7 w-7 -translate-y-1/2 items-center justify-center rounded-full bg-slate-800 text-slate-300 hover:text-white"
          >
            <X className="h-4 w-4" />
          </button>
        )}
      </div>

      {/* Chips de categoria */}
      <div
        role="tablist"
        aria-label="Filtrar diagnósticos por categoria"
        className="no-scrollbar -mx-4 flex gap-2 overflow-x-auto px-4 pb-1"
      >
        {DIAGNOSTIC_CATEGORIES.map((cat) => {
          const isActive = category === cat;
          return (
            <button
              key={cat}
              type="button"
              role="tab"
              aria-selected={isActive}
              onClick={() => setCategory(cat)}
              className={`min-h-[40px] shrink-0 rounded-full border px-4 py-1.5 text-xs font-semibold transition active:scale-95 ${
                isActive
                  ? 'border-[#0EA5E9] bg-[#0EA5E9] text-[#0B1220]'
                  : 'border-slate-700/80 bg-[#131C31] text-slate-300 hover:border-slate-500'
              }`}
            >
              {cat}
            </button>
          );
        })}
      </div>

      {/* Contagem */}
      <div className="flex items-center justify-between px-0.5 text-xs text-slate-400">
        <span>
          {filtered.length}{' '}
          {filtered.length === 1 ? 'diagnóstico encontrado' : 'diagnósticos encontrados'}
        </span>
        {(category !== 'Todos' || query) && (
          <button
            type="button"
            onClick={() => {
              setCategory('Todos');
              setQuery('');
            }}
            className="font-semibold text-[#0EA5E9] hover:underline"
          >
            Limpar filtros
          </button>
        )}
      </div>

      {/* Lista de cards */}
      {filtered.length === 0 ? (
        <div className="rounded-2xl border border-slate-800 bg-[#131C31] p-8 text-center">
          <p className="text-sm font-semibold text-white">
            Nenhum diagnóstico encontrado
          </p>
          <p className="mt-1 text-xs text-slate-400">
            Tente buscar por "capacitor", "gelo", "dreno", "IPM" ou "sensor".
          </p>
        </div>
      ) : (
        <div className="space-y-3">
          {filtered.map((item) => {
            const isSaved = savedIds.includes(item.id);
            const doneCount = checkProgress[item.id]?.length ?? 0;
            const totalCount = item.checklist.length;
            return (
              <article
                key={item.id}
                className="group relative rounded-2xl border border-slate-800 bg-[#131C31] p-4 transition hover:border-slate-600/90"
              >
                <div className="flex items-start justify-between gap-2">
                  <button
                    type="button"
                    onClick={() => onSelectDiagnostic(item)}
                    className="min-w-0 flex-1 text-left focus:outline-none"
                  >
                    <div className="flex flex-wrap items-center gap-1.5">
                      <span className="inline-flex items-center rounded-lg bg-[#0EA5E9]/15 px-2 py-0.5 text-[11px] font-semibold text-[#38BDF8]">
                        {item.categoria}
                      </span>
                      <UrgencyBadge level={item.urgencia} prefix="" />
                      {doneCount > 0 && (
                        <span
                          className={`inline-flex items-center rounded-lg px-2 py-0.5 text-[11px] font-mono font-semibold ${
                            doneCount === totalCount
                              ? 'bg-[#10B981]/15 text-[#10B981]'
                              : 'bg-slate-800 text-slate-300'
                          }`}
                        >
                          {doneCount}/{totalCount}
                        </span>
                      )}
                    </div>

                    <h2 className="mt-2.5 text-[15px] font-bold leading-snug text-white group-hover:text-[#38BDF8] transition-colors">
                      {item.titulo}
                    </h2>
                    <p className="mt-1 text-xs leading-relaxed text-slate-400 line-clamp-2">
                      {item.resumo}
                    </p>

                    <div className="mt-3 flex items-center gap-1 text-xs font-semibold text-[#0EA5E9]">
                      <span>Abrir checklist ({totalCount} passos)</span>
                      <ChevronRight className="h-4 w-4 transition-transform group-hover:translate-x-0.5" />
                    </div>
                  </button>

                  <button
                    type="button"
                    onClick={() => onToggleSave(item.id)}
                    aria-label={isSaved ? 'Remover dos salvos' : 'Salvar diagnóstico'}
                    className={`flex h-10 w-10 shrink-0 items-center justify-center rounded-xl border transition active:scale-95 ${
                      isSaved
                        ? 'border-[#10B981]/40 bg-[#10B981]/15 text-[#10B981]'
                        : 'border-slate-700/70 bg-[#0B1220] text-slate-400 hover:text-white'
                    }`}
                  >
                    <Bookmark className="h-4 w-4" fill={isSaved ? 'currentColor' : 'none'} />
                  </button>
                </div>
              </article>
            );
          })}
        </div>
      )}
    </div>
  );
}
