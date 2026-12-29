import { Bookmark, ChevronRight, Clock, ClipboardList, Trash2 } from 'lucide-react';
import { RiskBadge } from '../components/StatusBadges';
import { KNOWLEDGE_CARDS } from '../data/diagnostics';
import type { KnowledgeCard, ServiceRecord } from '../types/knowledge';

interface SavedHistoryPageProps {
  favorites: string[];
  recentIds: string[];
  checklists: Record<string, string[]>;
  serviceRecords: ServiceRecord[];
  onSelectCard: (card: KnowledgeCard) => void;
  onToggleFavorite: (id: string) => void;
}

export function SavedHistoryPage({
  favorites,
  recentIds,
  checklists,
  serviceRecords,
  onSelectCard,
  onToggleFavorite,
}: SavedHistoryPageProps) {
  const favCards = KNOWLEDGE_CARDS.filter((c) => favorites.includes(c.id));
  const recentCards = recentIds
    .map((id) => KNOWLEDGE_CARDS.find((c) => c.id === id))
    .filter((c): c is KnowledgeCard => Boolean(c));

  const startedCards = KNOWLEDGE_CARDS.filter((c) => (checklists[c.id]?.length ?? 0) > 0);

  return (
    <div className="animate-view space-y-6">
      <div>
        <h1 className="text-xl font-extrabold text-primary-theme">Salvos e Histórico</h1>
        <p className="text-xs text-muted-theme mt-0.5">
          Seus guias favoritos, checklists em andamento e últimos acessos.
        </p>
      </div>

      <section className="space-y-2.5">
        <h2 className="inline-flex items-center gap-2 text-sm font-bold text-primary-theme">
          <Bookmark className="h-4 w-4 text-[#22C55E]" />
          Guias favoritos ({favCards.length})
        </h2>

        {favCards.length === 0 ? (
          <div className="app-card rounded-2xl p-6 text-center text-xs text-muted-theme">
            Nenhum guia salvo ainda. Toque em <strong>Salvar</strong> em qualquer guia para acessá-lo rápido aqui.
          </div>
        ) : (
          <div className="grid gap-2.5 md:grid-cols-2">
            {favCards.map((card) => (
              <div key={card.id} className="app-card flex items-start justify-between gap-2 rounded-xl p-3.5">
                <button
                  type="button"
                  onClick={() => onSelectCard(card)}
                  className="min-w-0 flex-1 text-left"
                >
                  <div className="mb-1.5">
                    <RiskBadge level={card.risco} />
                  </div>
                  <p className="text-sm font-bold text-primary-theme">
                    {card.titulo.replace(/\s*\(área restrita\)/i, '')}
                  </p>
                </button>
                <button
                  type="button"
                  onClick={() => onToggleFavorite(card.id)}
                  aria-label="Remover favorito"
                  className="flex h-8 w-8 items-center justify-center rounded-lg border border-theme text-muted-theme hover:text-red-400"
                >
                  <Trash2 className="h-4 w-4" />
                </button>
              </div>
            ))}
          </div>
        )}
      </section>

      <section className="space-y-2.5">
        <h2 className="inline-flex items-center gap-2 text-sm font-bold text-primary-theme">
          <ClipboardList className="h-4 w-4 text-[#0EA5E9]" />
          Checklists iniciados ({startedCards.length})
        </h2>
        {startedCards.length === 0 ? (
          <p className="text-xs text-muted-theme">Nenhum checklist em andamento.</p>
        ) : (
          <div className="space-y-2">
            {startedCards.map((card) => (
              <button
                key={card.id}
                type="button"
                onClick={() => onSelectCard(card)}
                className="app-card app-card-interactive flex w-full items-center justify-between gap-2 rounded-xl p-3 text-left"
              >
                <div className="min-w-0">
                  <p className="truncate text-xs font-bold text-primary-theme">
                    {card.titulo.replace(/\s*\(área restrita\)/i, '')}
                  </p>
                  <p className="text-[11px] font-mono text-[#22C55E]">
                    {checklists[card.id]?.length ?? 0} / {card.pontosInvestigacao.length} concluídos
                  </p>
                </div>
                <ChevronRight className="h-4 w-4 text-[#0EA5E9]" />
              </button>
            ))}
          </div>
        )}
      </section>

      {recentCards.length > 0 && (
        <section className="space-y-2.5">
          <h2 className="inline-flex items-center gap-2 text-sm font-bold text-primary-theme">
            <Clock className="h-4 w-4 text-[#38BDF8]" />
            Últimos acessos ({recentCards.length})
          </h2>
          <div className="space-y-2">
            {recentCards.map((card) => (
              <button
                key={card.id}
                type="button"
                onClick={() => onSelectCard(card)}
                className="app-card app-card-interactive flex w-full items-center justify-between rounded-xl p-3 text-left text-xs font-semibold text-primary-theme"
              >
                <span className="truncate">
                  {card.titulo.replace(/\s*\(área restrita\)/i, '')}
                </span>
                <ChevronRight className="h-4 w-4 shrink-0 text-[#0EA5E9]" />
              </button>
            ))}
          </div>
        </section>
      )}

      <div className="app-card rounded-xl p-3.5 text-xs text-secondary-theme">
        Atendimentos salvos em Ferramentas: <strong>{serviceRecords.length}</strong>.
      </div>
    </div>
  );
}
