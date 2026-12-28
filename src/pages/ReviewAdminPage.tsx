import {
  AlertTriangle,
  Download,
  FileText,
  Lock,
  Plus,
  ShieldAlert,
} from 'lucide-react';
import { useMemo, useState } from 'react';
import { ReviewStatusBadge, RiskBadge } from '../components/StatusBadges';
import { KNOWLEDGE_CARDS } from '../data/diagnostics';
import { ERROR_CODES } from '../data/error-codes';
import { MANUFACTURERS } from '../data/manufacturers';
import { OFFICIAL_REFERENCES } from '../data/references';
import {
  exportJsonFile,
  exportTextFile,
  type ReviewDecision,
} from '../services/storage';
import type {
  KnowledgeCard,
  ManufacturerInfo,
  OfficialReference,
  ReviewStatus,
  RiskLevel,
} from '../types/knowledge';

interface ReviewAdminPageProps {
  customCards: KnowledgeCard[];
  customManufacturers: ManufacturerInfo[];
  customReferences: OfficialReference[];
  reviewDecisions: Record<string, ReviewDecision>;
  onAddCustomCard: (card: KnowledgeCard) => void;
  onAddCustomManufacturer: (m: ManufacturerInfo) => void;
  onAddCustomReference: (ref: OfficialReference) => void;
  onSaveReviewDecision: (decision: ReviewDecision) => void;
}

const ALLOWED_LOCAL_STATUSES: Array<Exclude<ReviewStatus, 'APROVADO PARA PUBLICAÇÃO'>> = [
  'RASCUNHO',
  'DOCUMENTADO',
  'PENDENTE DE REVISÃO TÉCNICA',
  'REVISADO',
  'ARQUIVADO',
];

export function ReviewAdminPage({
  customCards,
  customManufacturers,
  customReferences,
  reviewDecisions,
  onAddCustomCard,
  onAddCustomManufacturer,
  onAddCustomReference,
  onSaveReviewDecision,
}: ReviewAdminPageProps) {
  const [unlocked, setUnlocked] = useState(false);
  const [filterStatus, setFilterStatus] = useState<'pendentes' | 'restritos' | 'todos'>('pendentes');
  const [draftTitle, setDraftTitle] = useState('');
  const [draftRisk, setDraftRisk] = useState<RiskLevel>('Baixo');
  const [draftRefUrl, setDraftRefUrl] = useState('');
  const [draftManufacturer, setDraftManufacturer] = useState('');

  const allCards = useMemo(() => [...KNOWLEDGE_CARDS, ...customCards], [customCards]);
  const allManufacturers = useMemo(
    () => [...MANUFACTURERS, ...customManufacturers],
    [customManufacturers]
  );
  const allReferences = useMemo(
    () => [...OFFICIAL_REFERENCES, ...customReferences],
    [customReferences]
  );

  const filteredCards = useMemo(() => {
    return allCards.filter((card) => {
      const effectiveStatus = reviewDecisions[card.id]?.status ?? card.statusRevisao;
      if (filterStatus === 'pendentes') {
        return effectiveStatus === 'PENDENTE DE REVISÃO TÉCNICA' || effectiveStatus === 'RASCUNHO';
      }
      if (filterStatus === 'restritos') {
        return card.bloqueadoOperacional;
      }
      return true;
    });
  }, [allCards, filterStatus, reviewDecisions]);

  const pendingCodes = useMemo(
    () =>
      ERROR_CODES.filter(
        (c) => (reviewDecisions[c.id]?.status ?? c.statusRevisao) === 'PENDENTE DE REVISÃO TÉCNICA'
      ),
    [reviewDecisions]
  );

  const handleExportSpecialistMarkdown = () => {
    const lines: string[] = [
      '# Relatório para Revisão Especializada — Diagnóstico Split Pro 2.0',
      '',
      `Gerado em: ${new Date().toLocaleString('pt-BR')}`,
      `Total de fichas na base: ${allCards.length} (Rascunhos locais: ${customCards.length})`,
      `Códigos pendentes de confirmação: ${pendingCodes.length}`,
      '',
      '## Fichas Pendentes / Restritas',
      '',
      ...allCards
        .filter(
          (c) =>
            c.bloqueadoOperacional ||
            (reviewDecisions[c.id]?.status ?? c.statusRevisao) === 'PENDENTE DE REVISÃO TÉCNICA'
        )
        .map((c) => {
          const st = reviewDecisions[c.id]?.status ?? c.statusRevisao;
          const note = reviewDecisions[c.id]?.notaRevisao || 'Sem observação registrada.';
          return `- **${c.id}** — ${c.titulo} | Risco: ${c.risco} | Status: ${st} | Nota: ${note}`;
        }),
      '',
      '## Códigos de Falha Pendentes',
      '',
      ...pendingCodes.map(
        (c) =>
          `- **${c.marca} ${c.codigo}** (${c.id}) — ${c.descricaoCurta} | Aplicabilidade: ${c.linhaModeloAplicavel}`
      ),
      '',
      '> Nenhuma aprovação técnica definitiva é registrada sem assinatura de profissional habilitado.',
    ];
    exportTextFile('relatorio-revisao-especialista.md', lines.join('\n'));
  };

  const handleExportSpecialistJson = () => {
    exportJsonFile('pacote-revisao-especialista.json', {
      geradoEm: new Date().toISOString(),
      aviso: 'Sem backend/autenticação definitiva — nenhuma aprovação fictícia incluída.',
      fichasPendentes: filteredCards,
      codigosPendentes: pendingCodes,
      decisoesLocais: reviewDecisions,
      rascunhosFabricantes: customManufacturers,
      rascunhosReferencias: customReferences,
    });
  };

  const handleCreateDraft = (e: React.FormEvent) => {
    e.preventDefault();
    if (!draftTitle.trim()) return;
    const id = `diag-rascunho-${Date.now()}`;
    onAddCustomCard({
      id,
      titulo: draftTitle.trim(),
      categoriaId: 'preventiva-seguranca',
      fabricanteId: 'multimarcas',
      linhasModelos: 'Definir modelo exato antes da revisão',
      tecnologia: 'Ambos',
      sintomaObservado: 'Rascunho criado no painel local de preparação.',
      descricao: 'Registro local em preparação — ainda não faz parte da base oficial versionada.',
      ilustracaoId: 'identificacao',
      causasFundamentadas: ['Pendente de pesquisa documental específica.'],
      limitacoes: 'Rascunho local pendente de revisão técnica.',
      observacoesCampo: ['Confirmar fonte oficial antes de enviar para revisão.'],
      pontosInvestigacao: [
        { id: `${id}-1`, etapa: 'Preparação', texto: 'Vincular documento oficial aplicável.' },
      ],
      referenciasIds: ['ref-mte-nr10-2019'],
      secaoReferencia: 'Pendente',
      versaoDoc: 'Rascunho',
      dataConsulta: new Date().toISOString().slice(0, 10),
      risco: draftRisk,
      bloqueadoOperacional: draftRisk === 'Alto',
      statusRevisao: 'RASCUNHO',
      palavrasChave: ['rascunho'],
      historicoAlteracoes: [
        {
          data: new Date().toISOString().slice(0, 10),
          autor: 'Painel Local',
          descricao: 'Criação de rascunho em IndexedDB.',
        },
      ],
    });
    setDraftTitle('');
  };

  const handleAddManufacturer = (e: React.FormEvent) => {
    e.preventDefault();
    if (!draftManufacturer.trim()) return;
    const id = draftManufacturer.trim().toLowerCase().replace(/[^a-z0-9]+/g, '-');
    onAddCustomManufacturer({
      id: id as ManufacturerInfo['id'],
      nome: draftManufacturer.trim(),
      linhasPrincipais: ['A definir'],
      tecnologias: ['Ambos'],
      portalManuaisUrl: draftRefUrl.trim() || 'https://example.com',
      observacaoEscopo: 'Fabricante adicionado localmente como rascunho.',
    });
    setDraftManufacturer('');
    setDraftRefUrl('');
  };

  const handleAddRef = (e: React.FormEvent) => {
    e.preventDefault();
    if (!draftRefUrl.trim()) return;
    onAddCustomReference({
      id: `ref-local-${Date.now()}`,
      fabricanteId: 'norma',
      orgao: 'Rascunho local',
      titulo: `Referência adicionada em ${new Date().toLocaleDateString('pt-BR')}`,
      url: draftRefUrl.trim(),
      versao: 'Rascunho',
      dataConsulta: new Date().toISOString().slice(0, 10),
      tipo: 'Portal Oficial',
    });
    setDraftRefUrl('');
  };

  if (!unlocked) {
    return (
      <div className="animate-view space-y-4">
        <div className="app-card rounded-2xl p-6 text-center space-y-4">
          <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-2xl bg-[#F59E0B]/15 text-[#F59E0B]">
            <Lock className="h-6 w-6" />
          </div>
          <h1 className="text-lg font-extrabold text-primary-theme">
            Painel Local de Gestão e Revisão
          </h1>
          <p className="mx-auto max-w-md text-xs leading-relaxed text-secondary-theme">
            Ambiente de preparação em modo <strong>local (IndexedDB)</strong> para organizar pendências, criar rascunhos e exportar relatórios para o especialista. Não há backend nem aprovação técnica automática nesta fase.
          </p>
          <button
            id="review-panel-enter"
            type="button"
            onClick={() => setUnlocked(true)}
            className="inline-flex h-11 items-center justify-center rounded-xl bg-[#0EA5E9] px-6 text-sm font-bold text-[#091D30] hover:bg-[#38BDF8]"
          >
            Entrar no painel de preparação
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="animate-view space-y-5">
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div>
          <h1 className="text-xl font-extrabold text-primary-theme">Painel de Gestão e Revisão</h1>
          <p className="text-xs text-muted-theme mt-0.5">
            Base oficial ({KNOWLEDGE_CARDS.length} fichas / {ERROR_CODES.length} códigos) + rascunhos locais ({customCards.length}).
          </p>
        </div>
        <div className="flex flex-wrap gap-2">
          <button
            type="button"
            onClick={handleExportSpecialistMarkdown}
            className="inline-flex h-9 items-center gap-1.5 rounded-xl bg-[#0EA5E9] px-3 text-xs font-bold text-[#091D30]"
          >
            <FileText className="h-3.5 w-3.5" /> Exportar .MD
          </button>
          <button
            type="button"
            onClick={handleExportSpecialistJson}
            className="inline-flex h-9 items-center gap-1.5 rounded-xl border border-theme app-elevated px-3 text-xs font-semibold text-primary-theme"
          >
            <Download className="h-3.5 w-3.5" /> Exportar .JSON
          </button>
        </div>
      </div>

      {/* Aviso de governança */}
      <div className="rounded-xl border border-[#F59E0B]/40 bg-[#F59E0B]/10 p-3 flex items-start gap-2.5 text-xs">
        <AlertTriangle className="h-4 w-4 shrink-0 text-[#F59E0B] mt-0.5" />
        <p className="text-primary-theme/90">
          O status <strong>APROVADO PARA PUBLICAÇÃO</strong> está desabilitado neste fluxo local para impedir aprovações técnicas fictícias sem backend autenticado e assinatura do especialista.
        </p>
      </div>

      {/* Filtros */}
      <div className="flex flex-wrap gap-2">
        {[
          { id: 'pendentes', label: 'Pendentes / Rascunhos' },
          { id: 'restritos', label: 'Bloqueados (Alto risco)' },
          { id: 'todos', label: `Todos (${allCards.length})` },
        ].map((f) => (
          <button
            key={f.id}
            type="button"
            onClick={() => setFilterStatus(f.id as typeof filterStatus)}
            className={`rounded-full border px-3.5 py-1.5 text-xs font-semibold ${
              filterStatus === f.id
                ? 'border-[#0EA5E9] bg-[#0EA5E9] text-[#091D30]'
                : 'border-theme app-elevated text-secondary-theme'
            }`}
          >
            {f.label}
          </button>
        ))}
      </div>

      {/* Lista de revisão */}
      <section className="space-y-2.5">
        {filteredCards.map((card) => {
          const decision = reviewDecisions[card.id];
          const currentStatus = decision?.status ?? card.statusRevisao;
          const safeStatus: ReviewDecision['status'] =
            (currentStatus as ReviewStatus) === 'APROVADO PARA PUBLICAÇÃO'
              ? 'REVISADO'
              : (currentStatus as ReviewDecision['status']);
          return (
            <div key={card.id} className="app-card rounded-2xl p-4 space-y-2.5">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div className="flex flex-wrap items-center gap-1.5">
                  <RiskBadge level={card.risco} />
                  <ReviewStatusBadge status={currentStatus} />
                  {card.bloqueadoOperacional && (
                    <span className="inline-flex items-center gap-1 rounded-lg bg-[#DC2626]/15 px-2 py-0.5 text-[10px] font-bold text-red-300">
                      <ShieldAlert className="h-3 w-3" /> Fora do fluxo invasivo
                    </span>
                  )}
                </div>
                <span className="font-mono text-[10px] text-muted-theme">{card.id}</span>
              </div>

              <h2 className="text-sm font-bold text-primary-theme">{card.titulo}</h2>

              <div className="grid gap-2 sm:grid-cols-2">
                <select
                  aria-label={`Status de revisão de ${card.titulo}`}
                  value={safeStatus}
                  onChange={(e) =>
                    onSaveReviewDecision({
                      recordId: card.id,
                      recordType: 'ficha',
                      status: e.target.value as ReviewDecision['status'],
                      notaRevisao: decision?.notaRevisao ?? '',
                      atualizadoEm: new Date().toISOString().slice(0, 10),
                    })
                  }
                  className="app-input h-9 rounded-lg px-2.5 text-xs"
                >
                  {ALLOWED_LOCAL_STATUSES.map((st) => (
                    <option key={st} value={st}>
                      {st}
                    </option>
                  ))}
                </select>

                <input
                  type="text"
                  value={decision?.notaRevisao ?? ''}
                  onChange={(e) =>
                    onSaveReviewDecision({
                      recordId: card.id,
                      recordType: 'ficha',
                      status: safeStatus,
                      notaRevisao: e.target.value,
                      atualizadoEm: new Date().toISOString().slice(0, 10),
                    })
                  }
                  placeholder="Nota/pendência para o especialista..."
                  className="app-input h-9 rounded-lg px-2.5 text-xs"
                />
              </div>
            </div>
          );
        })}
      </section>

      {/* Cadastro local de rascunhos */}
      <section className="grid gap-4 md:grid-cols-2">
        <form onSubmit={handleCreateDraft} className="app-card rounded-2xl p-4 space-y-3">
          <h2 className="inline-flex items-center gap-1.5 text-sm font-bold text-primary-theme">
            <Plus className="h-4 w-4 text-[#0EA5E9]" /> Novo rascunho de ficha
          </h2>
          <input
            type="text"
            value={draftTitle}
            onChange={(e) => setDraftTitle(e.target.value)}
            placeholder="Título da ficha em preparação"
            className="app-input h-10 w-full rounded-xl px-3 text-xs"
          />
          <select
            value={draftRisk}
            onChange={(e) => setDraftRisk(e.target.value as RiskLevel)}
            className="app-input h-10 w-full rounded-xl px-3 text-xs"
          >
            <option value="Baixo">Risco Baixo</option>
            <option value="Médio">Risco Médio</option>
            <option value="Alto">Risco Alto (bloqueia área pública)</option>
          </select>
          <button
            type="submit"
            className="h-10 w-full rounded-xl bg-[#0EA5E9] text-xs font-bold text-[#091D30]"
          >
            Salvar rascunho local
          </button>
        </form>

        <div className="app-card rounded-2xl p-4 space-y-3">
          <h2 className="text-sm font-bold text-primary-theme">
            Fabricantes ({allManufacturers.length}) & Referências ({allReferences.length})
          </h2>
          <form onSubmit={handleAddManufacturer} className="flex gap-2">
            <input
              type="text"
              value={draftManufacturer}
              onChange={(e) => setDraftManufacturer(e.target.value)}
              placeholder="Novo fabricante..."
              className="app-input h-9 flex-1 rounded-lg px-2.5 text-xs"
            />
            <button
              type="submit"
              className="rounded-lg border border-theme px-3 text-xs font-bold text-[#0EA5E9]"
            >
              Add
            </button>
          </form>
          <form onSubmit={handleAddRef} className="flex gap-2">
            <input
              type="url"
              value={draftRefUrl}
              onChange={(e) => setDraftRefUrl(e.target.value)}
              placeholder="https://... (nova referência)"
              className="app-input h-9 flex-1 rounded-lg px-2.5 text-xs"
            />
            <button
              type="submit"
              className="rounded-lg border border-theme px-3 text-xs font-bold text-[#22C55E]"
            >
              Add
            </button>
          </form>
        </div>
      </section>
    </div>
  );
}
