import { CheckCircle2, Circle, ClipboardCheck, Download, RotateCcw, ShieldAlert } from 'lucide-react';
import { useMemo } from 'react';
import { KNOWLEDGE_CARDS } from '../data/diagnostics';
import { exportJsonFile } from '../services/storage';
import type { KnowledgeCard } from '../types/knowledge';
import { getAuthorizedCommercialCards } from '../utils/calculations';

interface StaticChecklistGroup {
  id: string;
  titulo: string;
  categoria: string;
  avisoSeguranca?: string;
  itens: Array<{ id: string; texto: string }>;
}

const STANDARD_CHECKLISTS: StaticChecklistGroup[] = [
  {
    id: 'chk-triagem-nr',
    titulo: 'Triagem segura pré-atendimento (NR-10 e NR-35)',
    categoria: 'Segurança',
    avisoSeguranca:
      'Em caso de risco elétrico ou trabalho em altura acima de 2m sem proteção adequada, suspenda o atendimento e encaminhe para equipe habilitada.',
    itens: [
      { id: 'pre-1', texto: 'Identificar e fotografar etiqueta lateral da unidade interna (modelo e fluido).' },
      { id: 'pre-2', texto: 'Confirmar se há risco de altura acima de 2m (requisitos NR-35).' },
      { id: 'pre-3', texto: 'Conferir condições visuais do local e existência de EPIs adequados.' },
      { id: 'pre-4', texto: 'Desenergizar e validar ausência de tensão antes de qualquer intervenção elétrica (NR-10).' },
      { id: 'pre-5', texto: 'Registrar relato inicial do cliente e código exibido no visor, se houver.' },
    ],
  },
  {
    id: 'chk-pos-instalacao-visual',
    titulo: 'Conferência visual pós-instalação (sem parâmetros invasivos)',
    categoria: 'Instalação',
    itens: [
      { id: 'pos-1', texto: 'Confirmar alinhamento/nivelamento visual da evaporadora conforme manual do modelo.' },
      { id: 'pos-2', texto: 'Testar caimento livre do dreno sem dobras, barrigas ou ponta submersa.' },
      { id: 'pos-3', texto: 'Conferir isolamento contínuo aparente na tubulação acessível.' },
      { id: 'pos-4', texto: 'Verificar se entrada e saída de ar das unidades estão desobstruídas.' },
      { id: 'pos-5', texto: 'Validar resposta do controle remoto, modos básicos e orientação de uso ao cliente.' },
      { id: 'pos-6', texto: 'Registrar fotos do serviço concluído e entregar comprovante/orientações de manutenção.' },
    ],
  },
  {
    id: 'chk-preventiva-segura',
    titulo: 'Manutenção preventiva básica segura',
    categoria: 'Preventiva',
    itens: [
      { id: 'prev-1', texto: 'Inspecionar visualmente filtros de ar e realizar higienização conforme recomendação do fabricante.' },
      { id: 'prev-2', texto: 'Verificar obstruções externas por poeira, folhas ou móveis próximos às unidades.' },
      { id: 'prev-3', texto: 'Conferir sinais de umidade, gotejamento ou obstrução visível na saída do dreno.' },
      { id: 'prev-4', texto: 'Observar ruídos ou vibrações incomuns durante funcionamento normal.' },
      { id: 'prev-5', texto: 'Atualizar data da última manutenção na Volta Programada e sugerir próxima revisão.' },
    ],
  },
];

interface ChecklistsPageProps {
  checklists: Record<string, string[]>;
  onToggleCheck: (groupId: string, itemId: string) => void;
  onResetChecklist: (groupId: string) => void;
  onSelectCard: (card: KnowledgeCard) => void;
}

export function ChecklistsPage({
  checklists,
  onToggleCheck,
  onResetChecklist,
  onSelectCard,
}: ChecklistsPageProps) {
  const authorizedCards = useMemo(() => getAuthorizedCommercialCards(KNOWLEDGE_CARDS), []);

  const handleExportProgress = () => {
    exportJsonFile('checklists-central-split-pro.json', {
      exportadoEm: new Date().toISOString(),
      padrao: STANDARD_CHECKLISTS.map((g) => ({
        id: g.id,
        titulo: g.titulo,
        concluidos: checklists[g.id] ?? [],
        total: g.itens.length,
      })),
      fichas: authorizedCards.map((c) => ({
        id: c.id,
        titulo: c.titulo,
        concluidos: checklists[c.id] ?? [],
        total: c.pontosInvestigacao.length,
      })),
    });
  };

  return (
    <div className="animate-view space-y-5">
      <div className="flex flex-wrap items-start justify-between gap-2">
        <div>
          <h1 className="flex items-center gap-2 text-xl font-extrabold text-primary-theme">
            <ClipboardCheck className="h-5 w-5 text-[#F97316]" />
            Checklists de Campo
          </h1>
          <p className="mt-0.5 text-xs text-muted-theme">
            Triagem segura, conferência visual pós-instalação, preventiva e checklists das fichas
            autorizadas.
          </p>
        </div>
        <button
          type="button"
          onClick={handleExportProgress}
          className="inline-flex items-center gap-1.5 rounded-xl border border-theme px-3 py-2 text-xs font-semibold text-[#38BDF8] hover:border-[#0EA5E9]"
        >
          <Download className="h-3.5 w-3.5" />
          Exportar
        </button>
      </div>

      {/* Checklists estruturados */}
      <div className="space-y-3">
        {STANDARD_CHECKLISTS.map((group) => {
          const doneIds = checklists[group.id] ?? [];
          const pct = Math.round((doneIds.length / group.itens.length) * 100);
          return (
            <section key={group.id} className="app-card rounded-2xl p-4 space-y-3">
              <div className="flex items-start justify-between gap-2">
                <div>
                  <span className="rounded-md bg-[#F97316]/15 px-2 py-0.5 text-[10px] font-bold uppercase text-[#FB923C]">
                    {group.categoria}
                  </span>
                  <h2 className="mt-1 text-sm font-bold text-primary-theme">{group.titulo}</h2>
                  <p className="text-[11px] text-muted-theme">
                    {doneIds.length} de {group.itens.length} itens ({pct}%)
                  </p>
                </div>
                <button
                  type="button"
                  onClick={() => onResetChecklist(group.id)}
                  disabled={doneIds.length === 0}
                  className="inline-flex items-center gap-1 rounded-lg border border-theme px-2.5 py-1 text-[11px] font-semibold text-secondary-theme disabled:opacity-40"
                >
                  <RotateCcw className="h-3 w-3" />
                  Limpar
                </button>
              </div>

              <div className="h-1.5 w-full overflow-hidden rounded-full bg-slate-700/30">
                <div
                  className="h-full rounded-full bg-[#22C55E] transition-all"
                  style={{ width: `${pct}%` }}
                />
              </div>

              {group.avisoSeguranca && (
                <div className="flex items-start gap-2 rounded-xl border border-[#DC2626]/35 bg-[#DC2626]/10 p-2.5 text-[11px] text-primary-theme/90">
                  <ShieldAlert className="mt-0.5 h-4 w-4 shrink-0 text-red-400" />
                  <span>{group.avisoSeguranca}</span>
                </div>
              )}

              <ul className="space-y-1.5">
                {group.itens.map((item) => {
                  const checked = doneIds.includes(item.id);
                  return (
                    <li key={item.id}>
                      <button
                        type="button"
                        onClick={() => onToggleCheck(group.id, item.id)}
                        className={`flex w-full items-start gap-2.5 rounded-xl border px-3 py-2.5 text-left text-xs transition ${
                          checked
                            ? 'border-[#22C55E]/40 bg-[#22C55E]/10 text-primary-theme'
                            : 'border-theme hover:border-[#0EA5E9]/40 text-secondary-theme'
                        }`}
                      >
                        {checked ? (
                          <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-[#22C55E]" />
                        ) : (
                          <Circle className="mt-0.5 h-4 w-4 shrink-0 text-muted-theme" />
                        )}
                        <span className={checked ? 'line-through opacity-80' : ''}>{item.texto}</span>
                      </button>
                    </li>
                  );
                })}
              </ul>
            </section>
          );
        })}
      </div>

      {/* Checklists das fichas autorizadas */}
      <section className="space-y-2.5">
        <h2 className="text-sm font-bold text-primary-theme">
          Checklists por ficha de diagnóstico ({authorizedCards.length} liberadas)
        </h2>
        <div className="grid gap-2 sm:grid-cols-2">
          {authorizedCards.map((card) => {
            const done = (checklists[card.id] ?? []).length;
            const total = card.pontosInvestigacao.length;
            return (
              <button
                key={card.id}
                type="button"
                onClick={() => onSelectCard(card)}
                className="app-card app-card-interactive flex items-center justify-between gap-2 rounded-xl p-3 text-left transition"
              >
                <div className="min-w-0">
                  <p className="truncate text-xs font-bold text-primary-theme">{card.titulo}</p>
                  <p className="text-[11px] text-muted-theme">
                    {done}/{total} verificados
                  </p>
                </div>
                <span className="rounded-lg bg-[#0EA5E9]/15 px-2 py-0.5 font-mono text-[10px] font-bold text-[#38BDF8]">
                  Abrir
                </span>
              </button>
            );
          })}
        </div>
      </section>
    </div>
  );
}
