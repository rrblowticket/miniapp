import {
  Bookmark,
  ChevronRight,
  Download,
  Share,
  Smartphone,
  Trash2,
} from 'lucide-react';
import { DIAGNOSTICOS } from '../data/diagnosticos';
import type { DiagnosticItem } from '../types';
import { UrgencyBadge } from './UrgencyBadge';

interface SavedTabProps {
  savedIds: string[];
  checkProgress: Record<string, number[]>;
  onSelectDiagnostic: (item: DiagnosticItem) => void;
  onToggleSave: (id: string) => void;
  onExploreDiagnostics: () => void;
}

export function SavedTab({
  savedIds,
  checkProgress,
  onSelectDiagnostic,
  onToggleSave,
  onExploreDiagnostics,
}: SavedTabProps) {
  const savedItems = DIAGNOSTICOS.filter((item) => savedIds.includes(item.id));

  return (
    <div className="animate-fade-slide space-y-5 px-4 pb-28 pt-4">
      <section className="space-y-3">
        <div className="flex items-center justify-between">
          <h2 className="text-base font-bold text-white">
            Diagnósticos salvos ({savedItems.length})
          </h2>
        </div>

        {savedItems.length === 0 ? (
          <div className="rounded-2xl border border-dashed border-slate-700 bg-[#131C31]/70 p-7 text-center">
            <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-2xl bg-[#0B1220] text-[#0EA5E9] border border-slate-800">
              <Bookmark className="h-6 w-6" />
            </div>
            <h3 className="mt-3 text-sm font-bold text-white">
              Nenhum diagnóstico favoritado ainda
            </h3>
            <p className="mt-1 text-xs leading-relaxed text-slate-400">
              Toque no ícone de marcador nos diagnósticos que você mais consulta em campo para deixá-los aqui.
            </p>
            <button
              type="button"
              onClick={onExploreDiagnostics}
              className="mt-4 inline-flex min-h-[44px] items-center justify-center rounded-xl bg-[#0EA5E9] px-5 py-2.5 text-xs font-bold text-[#0B1220] transition active:scale-95 hover:bg-[#38BDF8]"
            >
              Ver diagnósticos
            </button>
          </div>
        ) : (
          <div className="space-y-3">
            {savedItems.map((item) => {
              const doneCount = checkProgress[item.id]?.length ?? 0;
              const totalCount = item.checklist.length;
              return (
                <article
                  key={item.id}
                  className="rounded-2xl border border-slate-800 bg-[#131C31] p-4"
                >
                  <div className="flex items-start justify-between gap-2">
                    <button
                      type="button"
                      onClick={() => onSelectDiagnostic(item)}
                      className="min-w-0 flex-1 text-left"
                    >
                      <div className="flex flex-wrap items-center gap-1.5">
                        <span className="inline-flex items-center rounded-lg bg-[#0EA5E9]/15 px-2 py-0.5 text-[11px] font-semibold text-[#38BDF8]">
                          {item.categoria}
                        </span>
                        <UrgencyBadge level={item.urgencia} prefix="" />
                        {doneCount > 0 && (
                          <span className="inline-flex items-center rounded-lg bg-[#10B981]/15 px-2 py-0.5 font-mono text-[11px] font-semibold text-[#10B981]">
                            {doneCount}/{totalCount}
                          </span>
                        )}
                      </div>
                      <h3 className="mt-2 text-[15px] font-bold leading-snug text-white">
                        {item.titulo}
                      </h3>
                      <div className="mt-2 flex items-center gap-1 text-xs font-semibold text-[#0EA5E9]">
                        <span>Abrir checklist</span>
                        <ChevronRight className="h-4 w-4" />
                      </div>
                    </button>

                    <button
                      type="button"
                      onClick={() => onToggleSave(item.id)}
                      aria-label={`Remover ${item.titulo} dos salvos`}
                      className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl border border-slate-700/80 bg-[#0B1220] text-slate-400 transition active:scale-95 hover:border-red-500/40 hover:text-red-400"
                    >
                      <Trash2 className="h-4 w-4" />
                    </button>
                  </div>
                </article>
              );
            })}
          </div>
        )}
      </section>

      {/* Guia curto de instalação PWA */}
      <section className="rounded-2xl border border-[#0EA5E9]/30 bg-[#131C31] p-4 space-y-3">
        <div className="flex items-center gap-2.5">
          <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-[#0EA5E9]/15 text-[#0EA5E9]">
            <Smartphone className="h-5 w-5" />
          </div>
          <div>
            <h2 className="text-sm font-bold text-white">
              Como instalar este app na tela inicial
            </h2>
            <p className="text-[11px] text-slate-400">
              Funciona offline após o primeiro acesso.
            </p>
          </div>
        </div>

        <div className="grid gap-2.5">
          <div className="rounded-xl border border-slate-800 bg-[#0B1220]/80 p-3">
            <div className="flex items-center gap-1.5 text-xs font-bold text-[#10B981]">
              <Download className="h-3.5 w-3.5" />
              <span>Android (Chrome)</span>
            </div>
            <p className="mt-1 text-xs leading-relaxed text-slate-300">
              Toque no menu <strong>⋮</strong> (canto superior direito) e escolha{' '}
              <strong>"Instalar app"</strong> ou{' '}
              <strong>"Adicionar à tela inicial"</strong>.
            </p>
          </div>

          <div className="rounded-xl border border-slate-800 bg-[#0B1220]/80 p-3">
            <div className="flex items-center gap-1.5 text-xs font-bold text-[#38BDF8]">
              <Share className="h-3.5 w-3.5" />
              <span>iPhone / iPad (Safari)</span>
            </div>
            <p className="mt-1 text-xs leading-relaxed text-slate-300">
              Toque no ícone <strong>Compartilhar</strong> na barra inferior e depois em{' '}
              <strong>"Adicionar à Tela de Início"</strong>.
            </p>
          </div>
        </div>
      </section>
    </div>
  );
}
