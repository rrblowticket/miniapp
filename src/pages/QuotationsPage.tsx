import {
  Check,
  Copy,
  FileDown,
  FileText,
  Save,
  Share2,
  Trash2,
  CopyPlus,
  Pencil,
} from 'lucide-react';
import { useEffect, useMemo, useState } from 'react';
import {
  QUOTATION_STATUSES,
  type QuotationRecord,
  type QuotationStatus,
} from '../types/quotation';
import {
  buildQuotationPrintableHtml,
  calculateQuotationTotal,
  createQuotation,
  duplicateQuotation,
  formatQuotationClipboard,
  updateQuotationStatus,
} from '../utils/quotation';
import { buildManualWhatsAppUrl, formatBRL, openPrintableDocument } from '../utils/printPdf';
import type { PricingToQuotationDraft } from './PricingCalculatorPage';

interface QuotationsPageProps {
  quotations: QuotationRecord[];
  onSaveQuotation: (quote: QuotationRecord) => void;
  onDeleteQuotation: (id: string) => void;
  draftFromPricing?: PricingToQuotationDraft | null;
  onClearDraft?: () => void;
}

const MAX_LOGO_BYTES = 150 * 1024;

export function QuotationsPage({
  quotations,
  onSaveQuotation,
  onDeleteQuotation,
  draftFromPricing,
  onClearDraft,
}: QuotationsPageProps) {
  const [editingId, setEditingId] = useState<string | null>(null);
  const [statusFilter, setStatusFilter] = useState<'Todos' | QuotationStatus>('Todos');
  const [status, setStatus] = useState<QuotationStatus>('Rascunho');
  const [tecnicoNome, setTecnicoNome] = useState('');
  const [contato, setContato] = useState('');
  const [logotipoDataUrl, setLogotipoDataUrl] = useState<string | undefined>(undefined);
  const [clienteNome, setClienteNome] = useState('');
  const [clienteTelefone, setClienteTelefone] = useState('');
  const [equipamentoIdentificacao, setEquipamentoIdentificacao] = useState('');
  const [descricaoServico, setDescricaoServico] = useState('');
  const [materiaisIncluidos, setMateriaisIncluidos] = useState('');
  const [valorMateriais, setValorMateriais] = useState(0);
  const [valorMaoDeObra, setValorMaoDeObra] = useState(0);
  const [valorServicosAdicionais, setValorServicosAdicionais] = useState(0);
  const [desconto, setDesconto] = useState(0);
  const [prazoEstimado, setPrazoEstimado] = useState('A combinar');
  const [validadeProposta, setValidadeProposta] = useState('7 dias');
  const [condicoesPagamento, setCondicoesPagamento] = useState('PIX ou cartão (a combinar)');
  const [observacoes, setObservacoes] = useState('');
  const [itensNaoIncluidos, setItensNaoIncluidos] = useState('');
  const [copied, setCopied] = useState(false);
  const [feedback, setFeedback] = useState<string | null>(null);

  useEffect(() => {
    if (!draftFromPricing) return;
    setEditingId(null);
    setDescricaoServico(draftFromPricing.descricaoServico);
    setValorMateriais(draftFromPricing.valorMateriais);
    setValorMaoDeObra(draftFromPricing.valorMaoDeObra);
    setValorServicosAdicionais(draftFromPricing.valorServicosAdicionais);
    setDesconto(draftFromPricing.desconto);
    setStatus('Rascunho');
    setFeedback('Valores importados da Calculadora de Precificação.');
    onClearDraft?.();
  }, [draftFromPricing, onClearDraft]);

  const totalPreview = useMemo(
    () =>
      calculateQuotationTotal({
        valorMateriais,
        valorMaoDeObra,
        valorServicosAdicionais,
        desconto,
      }),
    [valorMateriais, valorMaoDeObra, valorServicosAdicionais, desconto]
  );

  const filteredQuotes = useMemo(() => {
    if (statusFilter === 'Todos') return quotations;
    return quotations.filter((q) => q.status === statusFilter);
  }, [quotations, statusFilter]);

  const handleLogoUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    if (!file.type.startsWith('image/') || file.size > MAX_LOGO_BYTES) {
      setFeedback('Envie uma imagem PNG/JPEG/WebP de até 150 KB.');
      return;
    }
    const reader = new FileReader();
    reader.onload = () => {
      if (typeof reader.result === 'string') setLogotipoDataUrl(reader.result);
    };
    reader.readAsDataURL(file);
  };

  const buildQuotationObj = (): QuotationRecord => {
    const existing = editingId ? quotations.find((q) => q.id === editingId) : undefined;
    if (existing) {
      const updatedBase: QuotationRecord = {
        ...existing,
        tecnicoNome,
        contato,
        logotipoDataUrl,
        clienteNome,
        clienteTelefone,
        equipamentoIdentificacao,
        descricaoServico,
        materiaisIncluidos,
        valorMateriais,
        valorMaoDeObra,
        valorServicosAdicionais,
        desconto,
        valorTotal: totalPreview,
        prazoEstimado,
        validadeProposta,
        condicoesPagamento,
        observacoes,
        itensNaoIncluidos,
        itens: [],
        atualizadoEm: new Date().toISOString(),
      };
      return updateQuotationStatus(updatedBase, status);
    }

    return createQuotation({
      status,
      tecnicoNome,
      contato,
      logotipoDataUrl,
      clienteNome,
      clienteTelefone,
      equipamentoIdentificacao,
      descricaoServico,
      materiaisIncluidos,
      valorMateriais,
      valorMaoDeObra,
      valorServicosAdicionais,
      desconto,
      prazoEstimado,
      validadeProposta,
      condicoesPagamento,
      observacoes,
      itensNaoIncluidos,
      itens: [],
    });
  };

  const handleSave = (e: React.FormEvent) => {
    e.preventDefault();
    const record = buildQuotationObj();
    onSaveQuotation(record);
    setEditingId(record.id);
    setFeedback(`Orçamento ${record.numero} salvo.`);
  };

  const handleLoadQuote = (q: QuotationRecord) => {
    setEditingId(q.id);
    setStatus(q.status);
    setTecnicoNome(q.tecnicoNome);
    setContato(q.contato);
    setLogotipoDataUrl(q.logotipoDataUrl);
    setClienteNome(q.clienteNome);
    setClienteTelefone(q.clienteTelefone ?? '');
    setEquipamentoIdentificacao(q.equipamentoIdentificacao);
    setDescricaoServico(q.descricaoServico);
    setMateriaisIncluidos(q.materiaisIncluidos);
    setValorMateriais(q.valorMateriais);
    setValorMaoDeObra(q.valorMaoDeObra);
    setValorServicosAdicionais(q.valorServicosAdicionais);
    setDesconto(q.desconto);
    setPrazoEstimado(q.prazoEstimado);
    setValidadeProposta(q.validadeProposta);
    setCondicoesPagamento(q.condicoesPagamento);
    setObservacoes(q.observacoes);
    setItensNaoIncluidos(q.itensNaoIncluidos);
    setFeedback(null);
  };

  const handleCopy = async () => {
    const q = buildQuotationObj();
    try {
      await navigator.clipboard.writeText(formatQuotationClipboard(q));
      setCopied(true);
      setTimeout(() => setCopied(false), 1800);
    } catch {
      setFeedback('Não foi possível copiar automaticamente.');
    }
  };

  const handleWhatsApp = () => {
    const q = buildQuotationObj();
    const text = formatQuotationClipboard(q);
    window.open(buildManualWhatsAppUrl(q.clienteTelefone, text), '_blank', 'noopener,noreferrer');
  };

  const handleExportPdf = () => {
    const q = buildQuotationObj();
    openPrintableDocument(`Orçamento ${q.numero} — ${q.clienteNome || 'Cliente'}`, buildQuotationPrintableHtml(q));
  };

  return (
    <div className="animate-view space-y-4">
      <div className="flex flex-wrap items-start justify-between gap-2">
        <div>
          <h1 className="flex items-center gap-2 text-xl font-extrabold text-primary-theme">
            <FileText className="h-5 w-5 text-[#22C55E]" />
            Gerador de Orçamentos
          </h1>
          <p className="mt-0.5 text-xs text-muted-theme">
            Crie propostas comerciais profissionais, exporte em PDF e compartilhe pelo WhatsApp.
          </p>
        </div>
        <button
          type="button"
          onClick={() => {
            setEditingId(null);
            setClienteNome('');
            setDescricaoServico('');
            setStatus('Rascunho');
            setFeedback(null);
          }}
          className="rounded-xl border border-theme px-3 py-1.5 text-xs font-semibold text-secondary-theme"
        >
          Novo orçamento
        </button>
      </div>

      {feedback && (
        <div className="rounded-xl border border-[#0EA5E9]/40 bg-[#0EA5E9]/10 p-3 text-xs text-[#38BDF8]">
          {feedback}
        </div>
      )}

      <form onSubmit={handleSave} className="app-card rounded-2xl p-4 sm:p-5 space-y-3">
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
          <input
            type="text"
            value={tecnicoNome}
            onChange={(e) => setTecnicoNome(e.target.value)}
            placeholder="Nome do técnico ou empresa"
            className="app-input h-10 rounded-xl px-3 text-xs"
          />
          <input
            type="text"
            value={contato}
            onChange={(e) => setContato(e.target.value)}
            placeholder="Telefone / contato profissional"
            className="app-input h-10 rounded-xl px-3 text-xs"
          />
          <input
            type="text"
            value={clienteNome}
            onChange={(e) => setClienteNome(e.target.value)}
            placeholder="Nome do cliente"
            className="app-input h-10 rounded-xl px-3 text-xs"
          />
          <input
            type="tel"
            value={clienteTelefone}
            onChange={(e) => setClienteTelefone(e.target.value)}
            placeholder="WhatsApp do cliente (opcional)"
            className="app-input h-10 rounded-xl px-3 text-xs"
          />
          <input
            type="text"
            value={equipamentoIdentificacao}
            onChange={(e) => setEquipamentoIdentificacao(e.target.value)}
            placeholder="Equipamento (marca, modelo, BTU)"
            className="app-input h-10 rounded-xl px-3 text-xs sm:col-span-2"
          />
          <textarea
            rows={2}
            value={descricaoServico}
            onChange={(e) => setDescricaoServico(e.target.value)}
            placeholder="Descrição do serviço"
            className="app-input rounded-xl p-3 text-xs sm:col-span-2"
          />
          <textarea
            rows={2}
            value={materiaisIncluidos}
            onChange={(e) => setMateriaisIncluidos(e.target.value)}
            placeholder="Materiais incluídos"
            className="app-input rounded-xl p-3 text-xs sm:col-span-2"
          />
        </div>

        <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
          <div>
            <label className="text-[10px] text-muted-theme block">Materiais (R$)</label>
            <input
              type="number"
              min={0}
              step="0.01"
              value={valorMateriais}
              onChange={(e) => setValorMateriais(Math.max(0, Number(e.target.value) || 0))}
              className="app-input h-9 w-full rounded-xl px-2.5 font-mono text-xs"
            />
          </div>
          <div>
            <label className="text-[10px] text-muted-theme block">Mão de obra (R$)</label>
            <input
              type="number"
              min={0}
              step="0.01"
              value={valorMaoDeObra}
              onChange={(e) => setValorMaoDeObra(Math.max(0, Number(e.target.value) || 0))}
              className="app-input h-9 w-full rounded-xl px-2.5 font-mono text-xs"
            />
          </div>
          <div>
            <label className="text-[10px] text-muted-theme block">Adicionais (R$)</label>
            <input
              type="number"
              min={0}
              step="0.01"
              value={valorServicosAdicionais}
              onChange={(e) => setValorServicosAdicionais(Math.max(0, Number(e.target.value) || 0))}
              className="app-input h-9 w-full rounded-xl px-2.5 font-mono text-xs"
            />
          </div>
          <div>
            <label className="text-[10px] text-muted-theme block">Desconto (R$)</label>
            <input
              type="number"
              min={0}
              step="0.01"
              value={desconto}
              onChange={(e) => setDesconto(Math.max(0, Number(e.target.value) || 0))}
              className="app-input h-9 w-full rounded-xl px-2.5 font-mono text-xs"
            />
          </div>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-3 gap-2">
          <input
            type="text"
            value={prazoEstimado}
            onChange={(e) => setPrazoEstimado(e.target.value)}
            placeholder="Prazo estimado"
            className="app-input h-9 rounded-xl px-3 text-xs"
          />
          <input
            type="text"
            value={validadeProposta}
            onChange={(e) => setValidadeProposta(e.target.value)}
            placeholder="Validade da proposta"
            className="app-input h-9 rounded-xl px-3 text-xs"
          />
          <input
            type="text"
            value={condicoesPagamento}
            onChange={(e) => setCondicoesPagamento(e.target.value)}
            placeholder="Condições de pagamento"
            className="app-input h-9 rounded-xl px-3 text-xs"
          />
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
          <textarea
            rows={2}
            value={itensNaoIncluidos}
            onChange={(e) => setItensNaoIncluidos(e.target.value)}
            placeholder="Itens não incluídos (ex.: alvenaria, elétrica dedicada...)"
            className="app-input rounded-xl p-2.5 text-xs"
          />
          <textarea
            rows={2}
            value={observacoes}
            onChange={(e) => setObservacoes(e.target.value)}
            placeholder="Observações finais"
            className="app-input rounded-xl p-2.5 text-xs"
          />
        </div>

        <div className="flex flex-wrap items-center justify-between gap-2 border-t border-theme pt-3">
          <label className="text-[11px] text-secondary-theme">
            Logotipo opcional (máx. 150 KB):{' '}
            <input type="file" accept="image/*" onChange={handleLogoUpload} className="text-[11px]" />
          </label>
          <select
            aria-label="Status do orçamento"
            value={status}
            onChange={(e) => setStatus(e.target.value as QuotationStatus)}
            className="app-input h-9 rounded-xl px-3 text-xs font-semibold"
          >
            {QUOTATION_STATUSES.map((st) => (
              <option key={st} value={st}>
                {st}
              </option>
            ))}
          </select>
        </div>

        {status === 'Aceito' && (
          <p className="rounded-xl border border-[#F97316]/35 bg-[#F97316]/10 p-2.5 text-[11px] text-primary-theme/90">
            Registro manual de aceite pelo técnico para controle interno — não constitui assinatura
            eletrônica certificada nem substitui formalização contratual.
          </p>
        )}

        <div className="flex items-center justify-between rounded-xl border border-[#22C55E]/40 bg-[#22C55E]/10 px-4 py-3">
          <span className="text-xs font-semibold text-[#22C55E]">Total da proposta</span>
          <span className="font-mono text-xl font-extrabold text-primary-theme">
            {formatBRL(totalPreview)}
          </span>
        </div>

        <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
          <button
            type="submit"
            className="flex h-10 items-center justify-center gap-1.5 rounded-xl bg-[#0EA5E9] text-xs font-bold text-[#091D30]"
          >
            <Save className="h-3.5 w-3.5" /> Salvar
          </button>
          <button
            type="button"
            onClick={handleCopy}
            className="flex h-10 items-center justify-center gap-1.5 rounded-xl border border-theme text-xs font-semibold text-primary-theme"
          >
            {copied ? <Check className="h-3.5 w-3.5 text-[#22C55E]" /> : <Copy className="h-3.5 w-3.5" />}
            {copied ? 'Copiado' : 'Copiar'}
          </button>
          <button
            type="button"
            onClick={handleWhatsApp}
            className="flex h-10 items-center justify-center gap-1.5 rounded-xl border border-[#22C55E]/40 bg-[#22C55E]/10 text-xs font-bold text-[#22C55E]"
          >
            <Share2 className="h-3.5 w-3.5" /> WhatsApp
          </button>
          <button
            type="button"
            onClick={handleExportPdf}
            className="flex h-10 items-center justify-center gap-1.5 rounded-xl border border-theme text-xs font-semibold text-primary-theme"
          >
            <FileDown className="h-3.5 w-3.5" /> PDF
          </button>
        </div>
      </form>

      {/* Histórico */}
      <section className="space-y-3">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <h2 className="text-sm font-bold text-primary-theme">
            Histórico de orçamentos ({filteredQuotes.length})
          </h2>
          <div className="flex flex-wrap gap-1.5">
            {(['Todos', ...QUOTATION_STATUSES] as const).map((st) => (
              <button
                key={st}
                type="button"
                onClick={() => setStatusFilter(st)}
                className={`rounded-full border px-2.5 py-1 text-[10px] font-semibold ${
                  statusFilter === st
                    ? 'border-[#0EA5E9] bg-[#0EA5E9] text-[#091D30]'
                    : 'border-theme text-secondary-theme'
                }`}
              >
                {st}
              </button>
            ))}
          </div>
        </div>

        {filteredQuotes.length === 0 ? (
          <p className="app-card rounded-xl p-5 text-center text-xs text-muted-theme">
            Nenhum orçamento encontrado para este filtro.
          </p>
        ) : (
          <div className="space-y-2">
            {filteredQuotes.map((q) => (
              <div
                key={q.id}
                className="app-card flex flex-col sm:flex-row sm:items-center justify-between gap-3 rounded-xl p-3.5 text-xs"
              >
                <div className="min-w-0">
                  <div className="flex items-center gap-2">
                    <span className="font-mono font-bold text-[#38BDF8]">{q.numero}</span>
                    <span className="rounded-md border border-theme px-2 py-0.5 text-[10px] font-semibold text-secondary-theme">
                      {q.status}
                    </span>
                  </div>
                  <p className="mt-1 font-bold text-primary-theme">
                    {q.clienteNome || 'Cliente não informado'} — {formatBRL(q.valorTotal)}
                  </p>
                  <p className="truncate text-[11px] text-muted-theme">
                    {q.equipamentoIdentificacao || q.descricaoServico}
                  </p>
                </div>
                <div className="flex items-center gap-1.5 shrink-0">
                  <button
                    type="button"
                    onClick={() => handleLoadQuote(q)}
                    aria-label={`Editar ${q.numero}`}
                    className="flex h-8 w-8 items-center justify-center rounded-lg border border-theme text-secondary-theme hover:border-[#0EA5E9]"
                  >
                    <Pencil className="h-3.5 w-3.5" />
                  </button>
                  <button
                    type="button"
                    onClick={() => onSaveQuotation(duplicateQuotation(q))}
                    aria-label={`Duplicar ${q.numero}`}
                    className="flex h-8 w-8 items-center justify-center rounded-lg border border-theme text-secondary-theme hover:border-[#0EA5E9]"
                  >
                    <CopyPlus className="h-3.5 w-3.5" />
                  </button>
                  <button
                    type="button"
                    onClick={() => onDeleteQuotation(q.id)}
                    aria-label={`Excluir ${q.numero}`}
                    className="flex h-8 w-8 items-center justify-center rounded-lg border border-theme text-muted-theme hover:text-red-400"
                  >
                    <Trash2 className="h-3.5 w-3.5" />
                  </button>
                </div>
              </div>
            ))}
          </div>
        )}
      </section>
    </div>
  );
}
