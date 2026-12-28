import {
  AlertTriangle,
  ArrowLeft,
  Bookmark,
  Check,
  Clock,
  RotateCcw,
  Wrench,
} from 'lucide-react';
import type { DiagnosticItem } from '../types';
import { UrgencyBadge } from './UrgencyBadge';

interface DiagnosticDetailProps {
  item: DiagnosticItem;
  checkedIndices: number[];
  isSaved: boolean;
  onBack: () => void;
  onToggleCheck: (index: number) => void;
  onClearChecks: () => void;
  onToggleSave: () => void;
}

export function DiagnosticDetail({
  item,
  checkedIndices,
  isSaved,
  onBack,
  onToggleCheck,
  onClearChecks,
  onToggleSave,
}: DiagnosticDetailProps) {
  const total = item.checklist.length;
  const completed = checkedIndices.length;
  const progress = total > 0 ? Math.round((completed / total) * 100) : 0;
  const allDone = completed === total && total > 0;

  return (
    <div className="animate-fade-slide pb-28">
      {/* Barra superior da tela de detalhe */}
      <div className="sticky top-0 z-30 flex items-center justify-between gap-2 border-b border-slate-800/90 bg-[#0B1220]/95 px-3 py-3 backdrop-blur-md pt-safe">
        <button
          id="detail-back-button"
          type="button"
          onClick={onBack}
          className="inline-flex min-h-[44px] items-center gap-2 rounded-xl bg-[#131C31] px-3.5 py-2 text-sm font-semibold text-slate-100 border border-slate-700/80 transition active:scale-95 hover:bg-[#1A2540]"
        >
          <ArrowLeft className="h-4 w-4 text-[#0EA5E9]" />
          Voltar
        </button>

        <button
          id="detail-favorite-button"
          type="button"
          onClick={onToggleSave}
          aria-pressed={isSaved}
          className={`inline-flex min-h-[44px] items-center gap-2 rounded-xl border px-3.5 py-2 text-sm font-semibold transition active:scale-95 ${
            isSaved
              ? 'border-[#10B981]/50 bg-[#10B981]/15 text-[#10B981]'
              : 'border-slate-700/80 bg-[#131C31] text-slate-200 hover:bg-[#1A2540]'
          }`}
        >
          <Bookmark className="h-4 w-4" fill={isSaved ? 'currentColor' : 'none'} />
          <span>{isSaved ? 'Salvo' : 'Favoritar'}</span>
        </button>
      </div>

      <div className="space-y-4 px-4 pt-4">
        {/* Cabeçalho do sintoma */}
        <section className="rounded-2xl border border-slate-800 bg-[#131C31] p-4">
          <div className="flex flex-wrap items-center gap-2">
            <span className="inline-flex items-center rounded-lg bg-[#0EA5E9]/15 border border-[#0EA5E9]/30 px-2 py-0.5 text-[11px] font-semibold text-[#38BDF8]">
              {item.categoria}
            </span>
            <UrgencyBadge level={item.urgencia} />
            <span className="inline-flex items-center gap-1 rounded-lg bg-slate-800/80 px-2 py-0.5 text-[11px] font-medium text-slate-300">
              <Clock className="h-3 w-3 text-slate-400" />
              {item.tempoEstimado}
            </span>
          </div>

          <h2 className="mt-3 text-lg font-bold leading-snug text-white">
            {item.titulo}
          </h2>
          <p className="mt-1.5 text-sm leading-relaxed text-slate-300">
            {item.resumo}
          </p>

          <div className="mt-3.5 flex flex-wrap items-center gap-1.5 border-t border-slate-800 pt-3">
            <span className="inline-flex items-center gap-1 text-[11px] font-semibold uppercase tracking-wider text-slate-400 mr-1">
              <Wrench className="h-3.5 w-3.5 text-[#0EA5E9]" />
              Ferramentas:
            </span>
            {item.ferramentas.map((ferramenta) => (
              <span
                key={ferramenta}
                className="rounded-md bg-[#0B1220] px-2 py-1 text-[11px] font-medium text-slate-200 border border-slate-800"
              >
                {ferramenta}
              </span>
            ))}
          </div>
        </section>

        {/* Checklist interativo */}
        <section className="rounded-2xl border border-slate-800 bg-[#131C31] p-4">
          <div className="flex items-start justify-between gap-3">
            <div>
              <h3 className="text-sm font-bold text-white">
                Antes de trocar qualquer peça, verifique:
              </h3>
              <p className="mt-0.5 text-xs text-slate-400">
                Siga na ordem abaixo ({completed} de {total} concluídos)
              </p>
            </div>
            <button
              id="detail-clear-checklist"
              type="button"
              onClick={onClearChecks}
              disabled={completed === 0}
              className="inline-flex min-h-[38px] shrink-0 items-center gap-1.5 rounded-xl border border-slate-700 bg-[#0B1220] px-3 py-1.5 text-xs font-semibold text-slate-200 transition active:scale-95 disabled:opacity-40 disabled:cursor-not-allowed hover:border-slate-500"
            >
              <RotateCcw className="h-3.5 w-3.5" />
              Limpar
            </button>
          </div>

          {/* Barra de progresso */}
          <div className="mt-3">
            <div className="flex items-center justify-between text-xs font-semibold mb-1.5">
              <span className={allDone ? 'text-[#10B981]' : 'text-[#0EA5E9]'}>
                {allDone ? 'Checklist finalizado!' : 'Progresso da verificação'}
              </span>
              <span className="font-mono text-slate-200">{progress}%</span>
            </div>
            <div className="h-2.5 w-full overflow-hidden rounded-full bg-[#0B1220] border border-slate-800">
              <div
                className={`h-full rounded-full transition-all duration-300 ${
                  allDone ? 'bg-[#10B981]' : 'bg-[#0EA5E9]'
                }`}
                style={{ width: `${progress}%` }}
              />
            </div>
          </div>

          {/* Itens clicáveis com área de toque ampla */}
          <ul className="mt-4 space-y-2.5">
            {item.checklist.map((step, index) => {
              const isChecked = checkedIndices.includes(index);
              return (
                <li key={step}>
                  <button
                    type="button"
                    role="checkbox"
                    aria-checked={isChecked}
                    onClick={() => onToggleCheck(index)}
                    className={`flex w-full items-start gap-3 rounded-xl border p-3.5 text-left transition active:scale-[0.99] ${
                      isChecked
                        ? 'border-[#10B981]/50 bg-[#10B981]/10'
                        : 'border-slate-800 bg-[#0B1220]/70 hover:border-slate-700'
                    }`}
                  >
                    <span
                      className={`mt-0.5 flex h-6 w-6 shrink-0 items-center justify-center rounded-lg border-2 transition ${
                        isChecked
                          ? 'border-[#10B981] bg-[#10B981] text-[#0B1220]'
                          : 'border-slate-600 bg-transparent text-transparent'
                      }`}
                    >
                      <Check className="h-4 w-4" strokeWidth={3} />
                    </span>
                    <div className="min-w-0 flex-1">
                      <span className="text-[11px] font-mono font-semibold uppercase tracking-wide text-slate-400">
                        Passo {index + 1}
                      </span>
                      <p
                        className={`mt-0.5 text-sm leading-snug ${
                          isChecked ? 'text-slate-300 line-through decoration-[#10B981]/60' : 'text-slate-100'
                        }`}
                      >
                        {step}
                      </p>
                    </div>
                  </button>
                </li>
              );
            })}
          </ul>
        </section>

        {/* Alerta de diagnóstico */}
        <section className="rounded-2xl border border-amber-500/40 bg-amber-500/10 p-4">
          <div className="flex items-start gap-3">
            <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-amber-500/20 text-amber-400">
              <AlertTriangle className="h-5 w-5" />
            </div>
            <div>
              <h3 className="text-sm font-bold text-amber-300">
                Alerta de diagnóstico
              </h3>
              <p className="mt-1 text-sm leading-relaxed text-amber-100/90">
                {item.alertaDiagnostico}
              </p>
            </div>
          </div>
        </section>

        {/* Peças frequentemente envolvidas */}
        <section className="rounded-2xl border border-slate-800 bg-[#131C31] p-4">
          <h3 className="text-xs font-bold uppercase tracking-wider text-slate-400">
            Pontos / peças mais associados
          </h3>
          <div className="mt-2.5 flex flex-wrap gap-2">
            {item.pecasFrequentes.map((peca) => (
              <span
                key={peca}
                className="rounded-lg border border-slate-700/80 bg-[#0B1220] px-3 py-1.5 text-xs font-medium text-slate-200"
              >
                {peca}
              </span>
            ))}
          </div>
        </section>
      </div>
    </div>
  );
}
