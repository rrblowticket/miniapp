import {
  AlertTriangle,
  ArrowLeft,
  Bookmark,
  Check,
  Download,
  ExternalLink,
  RotateCcw,
} from 'lucide-react';
import { TechnicalIllustration } from '../components/illustrations/TechnicalIllustration';
import { RiskBadge } from '../components/StatusBadges';
import { APP_CONFIG } from '../config/app.config';
import { getReferenceById } from '../data/references';
import { exportJsonFile } from '../services/storage';
import type { KnowledgeCard } from '../types/knowledge';

interface CardDetailPageProps {
  card: KnowledgeCard;
  checkedIds: string[];
  note: string;
  isFavorite: boolean;
  onBack: () => void;
  onToggleCheck: (itemId: string) => void;
  onResetChecklist: () => void;
  onChangeNote: (text: string) => void;
  onToggleFavorite: () => void;
}

export function CardDetailPage({
  card,
  checkedIds,
  note,
  isFavorite,
  onBack,
  onToggleCheck,
  onResetChecklist,
  onChangeNote,
  onToggleFavorite,
}: CardDetailPageProps) {
  const total = card.pontosInvestigacao.length;
  const done = checkedIds.length;
  const progress = total > 0 ? Math.round((done / total) * 100) : 0;
  const category = APP_CONFIG.categorias.find((c) => c.id === card.categoriaId);
  const cleanTitle = card.titulo.replace(/\s*\(área restrita\)/i, '');

  const handleExport = () => {
    exportJsonFile(`guia-${card.id}.json`, {
      app: APP_CONFIG.nome,
      exportadoEm: new Date().toISOString(),
      titulo: cleanTitle,
      checklistConcluido: checkedIds,
      anotacoesCampo: note,
    });
  };

  return (
    <div className="animate-view space-y-4">
      {/* Barra de ações */}
      <div className="flex flex-wrap items-center justify-between gap-2">
        <button
          id="card-detail-back"
          type="button"
          onClick={onBack}
          className="app-card inline-flex min-h-[42px] items-center gap-2 rounded-xl px-3.5 py-2 text-sm font-semibold text-primary-theme transition active:scale-95"
        >
          <ArrowLeft className="h-4 w-4 text-[#0EA5E9]" />
          Voltar
        </button>

        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={handleExport}
            className="app-card inline-flex min-h-[42px] items-center gap-1.5 rounded-xl px-3 py-2 text-xs font-semibold text-secondary-theme hover:text-[#0EA5E9]"
          >
            <Download className="h-4 w-4" />
            Exportar
          </button>
          <button
            id="card-detail-favorite"
            type="button"
            onClick={onToggleFavorite}
            className={`inline-flex min-h-[42px] items-center gap-1.5 rounded-xl border px-3.5 py-2 text-xs font-bold transition active:scale-95 ${
              isFavorite
                ? 'border-[#22C55E]/50 bg-[#22C55E]/15 text-[#22C55E]'
                : 'app-card text-primary-theme'
            }`}
          >
            <Bookmark className="h-4 w-4" fill={isFavorite ? 'currentColor' : 'none'} />
            {isFavorite ? 'Salvo' : 'Salvar'}
          </button>
        </div>
      </div>

      {/* Cabeçalho */}
      <section className="app-card rounded-2xl p-4 sm:p-5 space-y-3">
        <div className="flex flex-wrap items-center gap-1.5">
          {category && (
            <span className="rounded-lg bg-[#0EA5E9]/15 border border-[#0EA5E9]/30 px-2 py-0.5 text-[11px] font-semibold text-[#38BDF8]">
              {category.nome}
            </span>
          )}
          <RiskBadge level={card.risco} />
          <span className="rounded-lg border border-theme px-2 py-0.5 text-[11px] font-medium text-muted-theme">
            {card.tecnologia}
          </span>
        </div>

        <h1 className="text-lg sm:text-xl font-extrabold leading-snug text-primary-theme">
          {cleanTitle}
        </h1>
        <p className="text-sm leading-relaxed text-secondary-theme">{card.descricao}</p>

        <div className="border-t border-theme pt-3 text-xs">
          <span className="text-muted-theme">Aplicabilidade: </span>
          <span className="font-semibold text-primary-theme">{card.linhasModelos}</span>
        </div>
      </section>

      {/* Ilustração técnica original */}
      <TechnicalIllustration id={card.ilustracaoId} title={cleanTitle} />

      {/* Causas e observações */}
      <section className="app-card rounded-2xl p-4 sm:p-5 space-y-4">
        <div>
          <h2 className="text-sm font-bold text-primary-theme">Sintoma observado</h2>
          <p className="mt-1 text-xs leading-relaxed text-secondary-theme">
            {card.sintomaObservado}
          </p>
        </div>

        <div>
          <h2 className="text-sm font-bold text-primary-theme">Possíveis causas</h2>
          <ul className="mt-2 space-y-1.5 text-xs text-secondary-theme list-disc pl-5">
            {card.causasFundamentadas.map((causa) => (
              <li key={causa}>{causa}</li>
            ))}
          </ul>
        </div>

        <div>
          <h2 className="text-sm font-bold text-primary-theme">O que observar em campo</h2>
          <ul className="mt-2 space-y-1.5 text-xs text-secondary-theme list-disc pl-5">
            {card.observacoesCampo.map((obs) => (
              <li key={obs}>{obs}</li>
            ))}
          </ul>
        </div>
      </section>

      {/* Checklist interativo */}
      <section className="app-card rounded-2xl p-4 sm:p-5 space-y-3">
        <div className="flex items-start justify-between gap-2">
          <div>
            <h2 className="text-sm font-bold text-primary-theme">Checklist de verificação</h2>
            <p className="text-xs text-muted-theme">
              {done} de {total} itens concluídos
            </p>
          </div>
          <button
            type="button"
            onClick={onResetChecklist}
            disabled={done === 0}
            className="inline-flex min-h-[36px] shrink-0 items-center gap-1 rounded-lg border border-theme px-2.5 py-1 text-xs font-semibold text-secondary-theme disabled:opacity-40"
          >
            <RotateCcw className="h-3.5 w-3.5" />
            Limpar
          </button>
        </div>

        <div className="h-2 w-full overflow-hidden rounded-full bg-slate-900/40">
          <div
            className={`h-full rounded-full transition-all duration-300 ${
              done === total && total > 0 ? 'bg-[#22C55E]' : 'bg-[#0EA5E9]'
            }`}
            style={{ width: `${progress}%` }}
          />
        </div>

        <ul className="space-y-2">
          {card.pontosInvestigacao.map((step) => {
            const checked = checkedIds.includes(step.id);
            return (
              <li key={step.id}>
                <button
                  type="button"
                  role="checkbox"
                  aria-checked={checked}
                  onClick={() => onToggleCheck(step.id)}
                  className={`flex w-full items-start gap-3 rounded-xl border p-3.5 text-left transition ${
                    checked
                      ? 'border-[#22C55E]/50 bg-[#22C55E]/10'
                      : 'border-theme hover:border-[#0EA5E9]/50'
                  }`}
                >
                  <span
                    className={`mt-0.5 flex h-5 w-5 shrink-0 items-center justify-center rounded-md border-2 ${
                      checked
                        ? 'border-[#22C55E] bg-[#22C55E] text-[#091D30]'
                        : 'border-slate-500 text-transparent'
                    }`}
                  >
                    <Check className="h-3.5 w-3.5" strokeWidth={3} />
                  </span>
                  <div className="min-w-0">
                    <span className="text-[10px] font-bold uppercase tracking-wider text-[#38BDF8]">
                      {step.etapa}
                    </span>
                    <p
                      className={`text-xs sm:text-sm leading-snug ${
                        checked ? 'text-muted-theme line-through' : 'text-primary-theme'
                      }`}
                    >
                      {step.texto}
                    </p>
                  </div>
                </button>
              </li>
            );
          })}
        </ul>
      </section>

      {/* Aviso de segurança conciso */}
      <section className="rounded-2xl border border-[#F59E0B]/40 bg-[#F59E0B]/10 p-4 flex items-start gap-3">
        <AlertTriangle className="h-5 w-5 shrink-0 text-[#F59E0B] mt-0.5" />
        <div className="text-xs leading-relaxed">
          <p className="font-bold text-amber-300">Aviso importante</p>
          <p className="mt-1 text-primary-theme/90">{card.limitacoes}</p>
        </div>
      </section>

      {/* Anotações */}
      <section className="app-card rounded-2xl p-4 sm:p-5 space-y-2">
        <label htmlFor="card-field-note" className="text-sm font-bold text-primary-theme block">
          Suas anotações (salvas no celular)
        </label>
        <textarea
          id="card-field-note"
          rows={3}
          value={note}
          onChange={(e) => onChangeNote(e.target.value)}
          placeholder="Ex.: modelo observado, código no visor, peças pendentes..."
          className="app-input w-full rounded-xl p-3 text-xs leading-relaxed"
        />
      </section>

      {/* Manuais / Referências */}
      <section className="app-card rounded-2xl p-4 sm:p-5 space-y-2.5">
        <h2 className="text-sm font-bold text-primary-theme">Fontes e manuais</h2>
        <div className="space-y-2">
          {card.referenciasIds.map((refId) => {
            const ref = getReferenceById(refId);
            if (!ref) return null;
            return (
              <a
                key={ref.id}
                href={ref.url}
                target="_blank"
                rel="noreferrer"
                className="flex items-start justify-between gap-2 rounded-xl border border-theme p-3 text-xs transition hover:border-[#0EA5E9]"
              >
                <div className="min-w-0">
                  <p className="font-bold text-primary-theme">{ref.titulo}</p>
                  <p className="mt-0.5 text-[11px] text-muted-theme">{ref.orgao}</p>
                </div>
                <ExternalLink className="h-4 w-4 shrink-0 text-[#0EA5E9]" />
              </a>
            );
          })}
        </div>
      </section>
    </div>
  );
}
