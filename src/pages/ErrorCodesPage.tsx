import { AlertTriangle, ExternalLink, Search, X } from 'lucide-react';
import { useMemo, useState } from 'react';
import { ReviewStatusBadge, RiskBadge } from '../components/StatusBadges';
import { ERROR_CODES } from '../data/error-codes';
import { MANUFACTURERS } from '../data/manufacturers';
import { getReferenceById } from '../data/references';
import { getAuthorizedCommercialErrorCodes } from '../utils/calculations';

export function ErrorCodesPage() {
  const [brand, setBrand] = useState<string>('todas');
  const [query, setQuery] = useState('');

  const authorizedCodes = useMemo(() => getAuthorizedCommercialErrorCodes(ERROR_CODES), []);

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    return authorizedCodes.filter((item) => {
      if (brand !== 'todas' && item.fabricanteId !== brand) return false;
      if (!q) return true;
      return (
        item.codigo.toLowerCase().includes(q) ||
        item.marca.toLowerCase().includes(q) ||
        item.linhaModeloAplicavel.toLowerCase().includes(q) ||
        item.descricaoCurta.toLowerCase().includes(q) ||
        item.causaDocumentada.toLowerCase().includes(q)
      );
    });
  }, [authorizedCodes, brand, query]);

  return (
    <div className="animate-view space-y-4">
      <div>
        <h1 className="text-xl font-extrabold text-primary-theme">Códigos de Falhas</h1>
        <p className="text-xs text-muted-theme mt-0.5">
          {authorizedCodes.length} códigos documentados liberados para consulta (registros pendentes permanecem na fila de revisão técnica).
        </p>
      </div>

      {/* Alerta obrigatório */}
      <div className="rounded-xl border border-[#F59E0B]/40 bg-[#F59E0B]/10 p-3 flex items-start gap-2.5 text-xs leading-relaxed">
        <AlertTriangle className="h-4 w-4 shrink-0 text-[#F59E0B] mt-0.5" />
        <p className="text-primary-theme/90">
          <strong>Atenção:</strong> um código exibido não é diagnóstico conclusivo e pode mudar de significado dentro da mesma marca (ex.: <strong>Elgin E1</strong> e <strong>Midea P0/P4</strong>). Nunca extrapole para todos os modelos.
        </p>
      </div>

      <div className="relative">
        <Search className="pointer-events-none absolute left-3.5 top-1/2 h-5 w-5 -translate-y-1/2 text-muted-theme" />
        <input
          id="error-codes-search-input"
          type="search"
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          placeholder="Buscar código, marca ou linha (CH05, E1, U0)..."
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

      <div className="no-scrollbar -mx-4 flex gap-2 overflow-x-auto px-4 pb-1 lg:mx-0 lg:flex-wrap lg:px-0">
        <button
          type="button"
          onClick={() => setBrand('todas')}
          className={`min-h-[38px] shrink-0 rounded-full border px-3.5 py-1.5 text-xs font-semibold ${
            brand === 'todas'
              ? 'border-[#0EA5E9] bg-[#0EA5E9] text-[#091D30]'
              : 'border-theme app-elevated text-secondary-theme'
          }`}
        >
          Todas
        </button>
        {MANUFACTURERS.map((m) => (
          <button
            key={m.id}
            type="button"
            onClick={() => setBrand(m.id)}
            className={`min-h-[38px] shrink-0 rounded-full border px-3.5 py-1.5 text-xs font-semibold ${
              brand === m.id
                ? 'border-[#0EA5E9] bg-[#0EA5E9] text-[#091D30]'
                : 'border-theme app-elevated text-secondary-theme'
            }`}
          >
            {m.nome}
          </button>
        ))}
      </div>

      <p className="text-xs text-muted-theme">
        {filtered.length} {filtered.length === 1 ? 'código exibido' : 'códigos exibidos'}
      </p>

      <div className="grid gap-3 md:grid-cols-2">
        {filtered.map((item) => {
          const firstRef = item.referenciasIds.map(getReferenceById).find(Boolean);
          return (
            <article key={item.id} className="app-card rounded-2xl p-4 space-y-3">
              <div className="flex items-start justify-between gap-2">
                <div className="flex items-center gap-2.5 min-w-0">
                  <span className="inline-flex shrink-0 items-center justify-center rounded-xl border border-[#0EA5E9]/40 bg-[#0EA5E9]/15 px-3 py-1.5 font-mono text-base font-extrabold text-[#38BDF8]">
                    {item.codigo}
                  </span>
                  <div className="min-w-0">
                    <p className="text-[11px] font-bold uppercase tracking-wider text-muted-theme">
                      {item.marca} · {item.tecnologia}
                    </p>
                    <h2 className="text-sm font-bold leading-snug text-primary-theme">
                      {item.descricaoCurta}
                    </h2>
                  </div>
                </div>
              </div>

              <div className="flex flex-wrap gap-1.5">
                <RiskBadge level={item.risco} />
                <ReviewStatusBadge status={item.statusRevisao} />
              </div>

              <div className="space-y-1.5 rounded-xl border border-theme p-3 text-xs leading-relaxed">
                <p className="text-secondary-theme">
                  <strong className="text-primary-theme">Aplicabilidade:</strong>{' '}
                  {item.linhaModeloAplicavel}
                </p>
                <p className="text-secondary-theme">
                  <strong className="text-primary-theme">Referência / Causa:</strong>{' '}
                  {item.causaDocumentada}
                </p>
                <p className="text-secondary-theme">
                  <strong className="text-[#22C55E]">Ação segura:</strong>{' '}
                  {item.acaoSeguraRecomendada}
                </p>
                <p className="text-amber-300/95">
                  <strong>Limitação:</strong> {item.limitacao}
                </p>
              </div>

              {firstRef && (
                <a
                  href={firstRef.url}
                  target="_blank"
                  rel="noreferrer"
                  className="inline-flex items-center gap-1.5 text-[11px] font-semibold text-[#0EA5E9] hover:underline"
                >
                  <span>
                    Fonte: {firstRef.orgao} ({item.secaoReferencia})
                  </span>
                  <ExternalLink className="h-3.5 w-3.5" />
                </a>
              )}
            </article>
          );
        })}
      </div>
    </div>
  );
}
