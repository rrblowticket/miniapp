import { Info, Search, Wrench, X } from 'lucide-react';
import { useMemo, useState } from 'react';
import { CODIGOS_ERRO, ERROR_BRANDS } from '../data/codigosErro';
import type { ErrorBrand } from '../types';
import { UrgencyBadge } from './UrgencyBadge';

export function ErrorCodesTab() {
  const [selectedBrand, setSelectedBrand] = useState<'Todas' | ErrorBrand>('Todas');
  const [codeQuery, setCodeQuery] = useState('');

  const filteredCodes = useMemo(() => {
    const q = codeQuery.trim().toLowerCase();
    return CODIGOS_ERRO.filter((item) => {
      const matchBrand = selectedBrand === 'Todas' || item.marca === selectedBrand;
      if (!matchBrand) return false;
      if (!q) return true;
      return (
        item.codigo.toLowerCase().includes(q) ||
        item.marca.toLowerCase().includes(q) ||
        item.descricaoCurta.toLowerCase().includes(q) ||
        item.causaProvavel.toLowerCase().includes(q)
      );
    });
  }, [selectedBrand, codeQuery]);

  return (
    <div className="animate-fade-slide space-y-4 px-4 pb-28 pt-4">
      {/* Busca por código */}
      <div className="relative">
        <Search className="pointer-events-none absolute left-3.5 top-1/2 h-5 w-5 -translate-y-1/2 text-slate-400" />
        <input
          id="error-code-search"
          type="search"
          value={codeQuery}
          onChange={(e) => setCodeQuery(e.target.value)}
          placeholder="Buscar código (CH05, E101, EC, U4)..."
          className="h-12 w-full rounded-2xl border border-slate-700/80 bg-[#131C31] pl-11 pr-10 text-sm text-white placeholder:text-slate-400 focus:border-[#0EA5E9] focus:outline-none focus:ring-2 focus:ring-[#0EA5E9]/25"
        />
        {codeQuery && (
          <button
            type="button"
            onClick={() => setCodeQuery('')}
            aria-label="Limpar busca de código"
            className="absolute right-2.5 top-1/2 flex h-7 w-7 -translate-y-1/2 items-center justify-center rounded-full bg-slate-800 text-slate-300 hover:text-white"
          >
            <X className="h-4 w-4" />
          </button>
        )}
      </div>

      {/* Filtro por marca */}
      <div
        role="tablist"
        aria-label="Filtrar códigos por marca"
        className="no-scrollbar -mx-4 flex gap-2 overflow-x-auto px-4 pb-1"
      >
        {(['Todas', ...ERROR_BRANDS] as const).map((brand) => {
          const isActive = selectedBrand === brand;
          return (
            <button
              key={brand}
              type="button"
              role="tab"
              aria-selected={isActive}
              onClick={() => setSelectedBrand(brand)}
              className={`min-h-[40px] shrink-0 rounded-full border px-4 py-1.5 text-xs font-semibold transition active:scale-95 ${
                isActive
                  ? 'border-[#0EA5E9] bg-[#0EA5E9] text-[#0B1220]'
                  : 'border-slate-700/80 bg-[#131C31] text-slate-300 hover:border-slate-500'
              }`}
            >
              {brand}
            </button>
          );
        })}
      </div>

      {/* Aviso orientativo */}
      <div className="flex items-start gap-2.5 rounded-xl border border-slate-800 bg-[#131C31]/70 px-3.5 py-2.5 text-[11px] leading-relaxed text-slate-400">
        <Info className="mt-0.5 h-3.5 w-3.5 shrink-0 text-[#0EA5E9]" />
        <span>
          Referência rápida de campo ({filteredCodes.length}{' '}
          {filteredCodes.length === 1 ? 'código' : 'códigos'}). Alguns códigos variam conforme a linha/ano — confirme no manual do modelo.
        </span>
      </div>

      {/* Lista de códigos */}
      {filteredCodes.length === 0 ? (
        <div className="rounded-2xl border border-slate-800 bg-[#131C31] p-8 text-center">
          <p className="text-sm font-semibold text-white">
            Nenhum código encontrado
          </p>
          <p className="mt-1 text-xs text-slate-400">
            Verifique a marca selecionada ou busque apenas o número do erro.
          </p>
        </div>
      ) : (
        <div className="space-y-3">
          {filteredCodes.map((entry) => (
            <article
              key={entry.id}
              className="rounded-2xl border border-slate-800 bg-[#131C31] p-4 space-y-3"
            >
              <div className="flex items-start justify-between gap-3">
                <div className="flex items-center gap-2.5 min-w-0">
                  <span className="inline-flex shrink-0 items-center justify-center rounded-xl border border-[#0EA5E9]/40 bg-[#0EA5E9]/15 px-3 py-1.5 font-mono text-base font-bold tracking-wider text-[#38BDF8]">
                    {entry.codigo}
                  </span>
                  <div className="min-w-0">
                    <span className="text-[11px] font-bold uppercase tracking-wider text-slate-400">
                      {entry.marca}
                    </span>
                    <h2 className="text-sm font-bold leading-snug text-white">
                      {entry.descricaoCurta}
                    </h2>
                  </div>
                </div>
                <UrgencyBadge level={entry.gravidade} prefix="" />
              </div>

              <div className="space-y-2 rounded-xl border border-slate-800/80 bg-[#0B1220]/70 p-3 text-xs leading-relaxed">
                <div>
                  <span className="font-semibold text-slate-300">Causa provável: </span>
                  <span className="text-slate-400">{entry.causaProvavel}</span>
                </div>
                <div className="flex items-start gap-2 border-t border-slate-800/80 pt-2">
                  <Wrench className="mt-0.5 h-3.5 w-3.5 shrink-0 text-[#10B981]" />
                  <div>
                    <span className="font-semibold text-[#10B981]">Primeiro teste: </span>
                    <span className="text-slate-200">{entry.primeiroTeste}</span>
                  </div>
                </div>
              </div>
            </article>
          ))}
        </div>
      )}
    </div>
  );
}
