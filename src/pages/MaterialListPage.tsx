import {
  AlertTriangle,
  ArrowRight,
  Check,
  Copy,
  FileDown,
  PackageCheck,
  Plus,
  Save,
  Share2,
  Trash2,
} from 'lucide-react';
import { useMemo, useState } from 'react';
import { APPROVED_INSTALLATION_RECORDS } from '../data/installations';
import {
  MATERIAL_CATEGORIES,
  type MaterialCategory,
  type MaterialItem,
  type MaterialListRecord,
} from '../types/materials';
import {
  buildMaterialListPrintableHtml,
  calculateMaterialListSummary,
  formatMaterialListWhatsApp,
  importMaterialsFromApprovedSpec,
  NEUTRAL_MATERIAL_TEMPLATES,
} from '../utils/materials';
import { buildManualWhatsAppUrl, formatBRL, openPrintableDocument } from '../utils/printPdf';

interface MaterialListPageProps {
  materialLists: MaterialListRecord[];
  onSaveList: (list: MaterialListRecord) => void;
  onDeleteList: (id: string) => void;
  onSendCostToPricing: (cost: number, label: string) => void;
  pendingSpecId?: string | null;
  onClearPendingSpec?: () => void;
}

export function MaterialListPage({
  materialLists,
  onSaveList,
  onDeleteList,
  onSendCostToPricing,
}: MaterialListPageProps) {
  const [editingId, setEditingId] = useState<string | null>(null);
  const [clienteOuServico, setClienteOuServico] = useState('');
  const [fabricante, setFabricante] = useState('');
  const [modelo, setModelo] = useState('');
  const [capacidadeBtu, setCapacidadeBtu] = useState('');
  const [comprimentoEstimadoM, setComprimentoEstimadoM] = useState(3);
  const [itens, setItens] = useState<MaterialItem[]>([]);

  const [newCategory, setNewCategory] = useState<MaterialCategory>('Tubulações');
  const [newDescricao, setNewDescricao] = useState('');
  const [newUnidade, setNewUnidade] = useState('un');
  const [newQtd, setNewQtd] = useState(1);
  const [newPreco, setNewPreco] = useState(0);

  const [selectedInstallId, setSelectedInstallId] = useState('');
  const [feedback, setFeedback] = useState<{ type: 'ok' | 'warn'; text: string } | null>(null);
  const [copied, setCopied] = useState(false);

  const summary = useMemo(() => calculateMaterialListSummary(itens), [itens]);

  const buildCurrentRecord = (): MaterialListRecord => ({
    id: editingId ?? `ml-${Date.now()}`,
    titulo: clienteOuServico.trim() || 'Lista de instalação',
    clienteOuServico: clienteOuServico.trim() || 'Não informado',
    fabricante: fabricante.trim(),
    modelo: modelo.trim(),
    capacidadeBtu: capacidadeBtu.trim(),
    comprimentoEstimadoM: Math.max(0, Number(comprimentoEstimadoM) || 0),
    itens,
    atualizadoEm: new Date().toISOString(),
  });

  const handleAddItem = () => {
    if (!newDescricao.trim()) return;
    setItens((prev) => [
      ...prev,
      {
        id: `item-${Date.now()}-${Math.random().toString(36).slice(2, 5)}`,
        categoria: newCategory,
        descricao: newDescricao.trim(),
        unidade: newUnidade.trim() || 'un',
        quantidade: Math.max(0.1, Number(newQtd) || 1),
        precoUnitario: Math.max(0, Number(newPreco) || 0),
        jaDisponivel: false,
        adquirido: false,
      },
    ]);
    setNewDescricao('');
    setNewQtd(1);
    setNewPreco(0);
  };

  const handleAddTemplate = (categoria: MaterialCategory, descricao: string, unidade: string) => {
    setItens((prev) => [
      ...prev,
      {
        id: `item-${Date.now()}-${Math.random().toString(36).slice(2, 5)}`,
        categoria,
        descricao,
        unidade,
        quantidade: unidade === 'm' ? Math.max(1, comprimentoEstimadoM || 1) : 1,
        precoUnitario: 0,
        jaDisponivel: false,
        adquirido: false,
      },
    ]);
  };

  const handleImportApprovedSpec = () => {
    const rec = APPROVED_INSTALLATION_RECORDS.find((r) => r.id === selectedInstallId);
    if (!rec) return;
    const result = importMaterialsFromApprovedSpec(rec, comprimentoEstimadoM);
    if (!result.allowed) {
      setFeedback({ type: 'warn', text: result.message });
      return;
    }
    setFabricante(rec.fabricanteNome);
    setModelo(rec.modeloEvaporadora);
    if (rec.capacidadeBtu) setCapacidadeBtu(`${rec.capacidadeBtu.toLocaleString('pt-BR')} BTU/h`);
    setItens((prev) => [...prev, ...result.items]);
    setFeedback({ type: 'ok', text: 'Itens importados da ficha aprovada por especialista.' });
  };

  const updateItem = (id: string, patch: Partial<MaterialItem>) => {
    setItens((prev) => prev.map((it) => (it.id === id ? { ...it, ...patch } : it)));
  };

  const handleSave = () => {
    const rec = buildCurrentRecord();
    onSaveList(rec);
    setEditingId(rec.id);
    setFeedback({ type: 'ok', text: 'Lista salva com sucesso.' });
  };

  const handleCopyWhatsApp = async () => {
    const text = formatMaterialListWhatsApp(buildCurrentRecord());
    try {
      await navigator.clipboard.writeText(text);
      setCopied(true);
      setTimeout(() => setCopied(false), 1800);
    } catch {
      setFeedback({ type: 'warn', text: 'Não foi possível copiar automaticamente.' });
    }
  };

  const handleOpenWhatsApp = () => {
    const text = formatMaterialListWhatsApp(buildCurrentRecord());
    window.open(buildManualWhatsAppUrl(undefined, text), '_blank', 'noopener,noreferrer');
  };

  const handleExportPdf = () => {
    const rec = buildCurrentRecord();
    openPrintableDocument(`Lista de Materiais — ${rec.clienteOuServico}`, buildMaterialListPrintableHtml(rec));
  };

  const loadList = (list: MaterialListRecord) => {
    setEditingId(list.id);
    setClienteOuServico(list.clienteOuServico);
    setFabricante(list.fabricante);
    setModelo(list.modelo);
    setCapacidadeBtu(list.capacidadeBtu);
    setComprimentoEstimadoM(list.comprimentoEstimadoM);
    setItens(list.itens);
    setFeedback(null);
  };

  const startNew = () => {
    setEditingId(null);
    setClienteOuServico('');
    setFabricante('');
    setModelo('');
    setCapacidadeBtu('');
    setComprimentoEstimadoM(3);
    setItens([]);
    setFeedback(null);
  };

  return (
    <div className="animate-view space-y-4">
      <div className="flex flex-wrap items-start justify-between gap-2">
        <div>
          <h1 className="flex items-center gap-2 text-xl font-extrabold text-primary-theme">
            <PackageCheck className="h-5 w-5 text-[#0EA5E9]" />
            Assistente de Lista de Materiais
          </h1>
          <p className="mt-0.5 text-xs text-muted-theme">
            Organize compras por categoria, estoque disponível, custos e envie direto para a
            Precificação.
          </p>
        </div>
        <button
          type="button"
          onClick={startNew}
          className="rounded-xl border border-theme px-3 py-1.5 text-xs font-semibold text-secondary-theme hover:border-[#0EA5E9]"
        >
          Nova lista
        </button>
      </div>

      {feedback && (
        <div
          className={`flex items-start gap-2 rounded-xl border p-3 text-xs ${
            feedback.type === 'ok'
              ? 'border-[#22C55E]/40 bg-[#22C55E]/10 text-[#22C55E]'
              : 'border-[#F97316]/40 bg-[#F97316]/10 text-[#FB923C]'
          }`}
        >
          {feedback.type === 'warn' && <AlertTriangle className="mt-0.5 h-4 w-4 shrink-0" />}
          <span>{feedback.text}</span>
        </div>
      )}

      {/* Dados do serviço */}
      <section className="app-card rounded-2xl p-4 space-y-3">
        <h2 className="text-xs font-bold uppercase tracking-wider text-secondary-theme">
          Dados da instalação
        </h2>
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
          <input
            type="text"
            value={clienteOuServico}
            onChange={(e) => setClienteOuServico(e.target.value)}
            placeholder="Cliente ou identificação do serviço"
            className="app-input h-10 rounded-xl px-3 text-xs"
          />
          <input
            type="text"
            value={fabricante}
            onChange={(e) => setFabricante(e.target.value)}
            placeholder="Fabricante (ex.: LG, Midea...)"
            className="app-input h-10 rounded-xl px-3 text-xs"
          />
          <input
            type="text"
            value={modelo}
            onChange={(e) => setModelo(e.target.value)}
            placeholder="Modelo exato (etiqueta)"
            className="app-input h-10 rounded-xl px-3 text-xs"
          />
          <div className="grid grid-cols-2 gap-2">
            <input
              type="text"
              value={capacidadeBtu}
              onChange={(e) => setCapacidadeBtu(e.target.value)}
              placeholder="Capacidade BTU/h"
              className="app-input h-10 rounded-xl px-3 text-xs"
            />
            <input
              type="number"
              min={0}
              step="0.5"
              value={comprimentoEstimadoM}
              onChange={(e) => setComprimentoEstimadoM(Math.max(0, Number(e.target.value) || 0))}
              placeholder="Compr. (m)"
              aria-label="Comprimento estimado em metros"
              className="app-input h-10 rounded-xl px-3 text-xs font-mono"
            />
          </div>
        </div>

        {/* Importação segura de especificação técnica aprovada */}
        <div className="flex flex-col sm:flex-row gap-2 border-t border-theme pt-3">
          <select
            aria-label="Selecionar registro técnico de instalação"
            value={selectedInstallId}
            onChange={(e) => setSelectedInstallId(e.target.value)}
            disabled={APPROVED_INSTALLATION_RECORDS.length === 0}
            className="app-input h-9 flex-1 rounded-xl px-2.5 text-xs disabled:opacity-60"
          >
            <option value="">
              {APPROVED_INSTALLATION_RECORDS.length === 0
                ? 'Nenhuma ficha técnica aprovada disponível ainda (use adição manual)'
                : 'Importar de ficha técnica aprovada...'}
            </option>
            {APPROVED_INSTALLATION_RECORDS.map((r) => (
              <option key={r.id} value={r.id}>
                {r.fabricanteNome} — {r.linha} ({r.statusRevisao})
              </option>
            ))}
          </select>
          <button
            type="button"
            onClick={handleImportApprovedSpec}
            disabled={!selectedInstallId}
            className="h-9 rounded-xl border border-[#0EA5E9]/40 bg-[#0EA5E9]/10 px-3 text-xs font-bold text-[#38BDF8] disabled:opacity-40"
          >
            Importar especificações
          </button>
        </div>
      </section>

      {/* Atalhos neutros por categoria */}
      <section className="app-card rounded-2xl p-4 space-y-2.5">
        <h2 className="text-xs font-bold uppercase tracking-wider text-secondary-theme">
          Adicionar item rápido (modelos neutros sem bitola presumida)
        </h2>
        <div className="flex flex-wrap gap-1.5">
          {NEUTRAL_MATERIAL_TEMPLATES.map((tpl) => (
            <button
              key={tpl.descricao}
              type="button"
              onClick={() => handleAddTemplate(tpl.categoria, tpl.descricao, tpl.unidade)}
              className="rounded-lg border border-theme px-2.5 py-1.5 text-[11px] font-medium text-secondary-theme hover:border-[#0EA5E9] hover:text-primary-theme transition"
            >
              + {tpl.categoria}
            </button>
          ))}
        </div>

        <div className="grid grid-cols-2 sm:grid-cols-6 gap-2 border-t border-theme pt-3">
          <select
            aria-label="Categoria do material"
            value={newCategory}
            onChange={(e) => setNewCategory(e.target.value as MaterialCategory)}
            className="app-input h-9 rounded-xl px-2 text-xs sm:col-span-2"
          >
            {MATERIAL_CATEGORIES.map((c) => (
              <option key={c} value={c}>
                {c}
              </option>
            ))}
          </select>
          <input
            type="text"
            value={newDescricao}
            onChange={(e) => setNewDescricao(e.target.value)}
            placeholder="Descrição do material"
            className="app-input h-9 rounded-xl px-3 text-xs col-span-2 sm:col-span-2"
          />
          <input
            type="text"
            value={newUnidade}
            onChange={(e) => setNewUnidade(e.target.value)}
            placeholder="Unid."
            aria-label="Unidade"
            className="app-input h-9 rounded-xl px-2 text-xs text-center"
          />
          <input
            type="number"
            min={0.1}
            step="0.5"
            value={newQtd}
            onChange={(e) => setNewQtd(Math.max(0.1, Number(e.target.value) || 1))}
            placeholder="Qtd."
            aria-label="Quantidade"
            className="app-input h-9 rounded-xl px-2 text-xs font-mono text-center"
          />
          <input
            type="number"
            min={0}
            step="0.01"
            value={newPreco}
            onChange={(e) => setNewPreco(Math.max(0, Number(e.target.value) || 0))}
            placeholder="Preço unit."
            aria-label="Preço unitário"
            className="app-input h-9 rounded-xl px-2 text-xs font-mono sm:col-span-2"
          />
          <button
            type="button"
            onClick={handleAddItem}
            className="col-span-2 sm:col-span-4 flex h-9 items-center justify-center gap-1.5 rounded-xl bg-[#0EA5E9] text-xs font-bold text-[#091D30] hover:bg-[#38BDF8]"
          >
            <Plus className="h-4 w-4" />
            Adicionar material
          </button>
        </div>
      </section>

      {/* Itens adicionados */}
      <section className="app-card rounded-2xl p-4 space-y-3">
        <div className="flex items-center justify-between">
          <h2 className="text-sm font-bold text-primary-theme">
            Itens ({itens.length})
          </h2>
          <span className="text-[11px] font-medium text-muted-theme">
            {summary.itensAdquiridos}/{summary.itensAComprar} comprados · {summary.itensDisponiveis}{' '}
            em estoque
          </span>
        </div>

        {itens.length === 0 ? (
          <p className="rounded-xl border border-dashed border-theme p-5 text-center text-xs text-muted-theme">
            Adicione materiais manualmente ou use os atalhos neutros acima.
          </p>
        ) : (
          <div className="space-y-2">
            {itens.map((item) => {
              const subtotal = item.quantidade * item.precoUnitario;
              return (
                <div
                  key={item.id}
                  className="rounded-xl border border-theme p-3 space-y-2 text-xs"
                >
                  <div className="flex items-start justify-between gap-2">
                    <div className="min-w-0">
                      <span className="rounded bg-[#0EA5E9]/15 px-1.5 py-0.5 text-[10px] font-bold text-[#38BDF8]">
                        {item.categoria}
                      </span>
                      <p className="mt-1 font-semibold text-primary-theme">{item.descricao}</p>
                    </div>
                    <button
                      type="button"
                      onClick={() => setItens((prev) => prev.filter((i) => i.id !== item.id))}
                      aria-label={`Remover ${item.descricao}`}
                      className="text-muted-theme hover:text-red-400"
                    >
                      <Trash2 className="h-4 w-4" />
                    </button>
                  </div>

                  <div className="grid grid-cols-3 gap-2">
                    <div>
                      <label className="text-[10px] text-muted-theme block">Qtd ({item.unidade})</label>
                      <input
                        type="number"
                        min={0.1}
                        step="0.5"
                        value={item.quantidade}
                        onChange={(e) =>
                          updateItem(item.id, { quantidade: Math.max(0, Number(e.target.value) || 0) })
                        }
                        className="app-input h-8 w-full rounded-lg px-2 font-mono text-xs"
                      />
                    </div>
                    <div>
                      <label className="text-[10px] text-muted-theme block">Unit. (R$)</label>
                      <input
                        type="number"
                        min={0}
                        step="0.01"
                        value={item.precoUnitario}
                        onChange={(e) =>
                          updateItem(item.id, { precoUnitario: Math.max(0, Number(e.target.value) || 0) })
                        }
                        className="app-input h-8 w-full rounded-lg px-2 font-mono text-xs"
                      />
                    </div>
                    <div className="text-right self-end">
                      <span className="text-[10px] text-muted-theme block">Subtotal</span>
                      <span className="font-mono font-bold text-primary-theme">
                        {formatBRL(subtotal)}
                      </span>
                    </div>
                  </div>

                  <div className="flex flex-wrap gap-4 pt-1">
                    <label className="inline-flex items-center gap-1.5 text-[11px] text-secondary-theme cursor-pointer">
                      <input
                        type="checkbox"
                        checked={item.jaDisponivel}
                        onChange={(e) =>
                          updateItem(item.id, {
                            jaDisponivel: e.target.checked,
                            adquirido: e.target.checked ? false : item.adquirido,
                          })
                        }
                      />
                      Já disponível
                    </label>
                    {!item.jaDisponivel && (
                      <label className="inline-flex items-center gap-1.5 text-[11px] text-[#22C55E] cursor-pointer">
                        <input
                          type="checkbox"
                          checked={item.adquirido}
                          onChange={(e) => updateItem(item.id, { adquirido: e.target.checked })}
                        />
                        Adquirido
                      </label>
                    )}
                  </div>
                </div>
              );
            })}
          </div>
        )}

        {/* Resumo financeiro */}
        <div className="grid grid-cols-3 gap-2 border-t border-theme pt-3 text-center">
          <div className="rounded-xl border border-theme p-2.5">
            <span className="block text-[10px] text-muted-theme">Já disponível</span>
            <span className="font-mono text-xs font-bold text-secondary-theme">
              {formatBRL(summary.totalEstoqueDisponivel)}
            </span>
          </div>
          <div className="rounded-xl border border-[#0EA5E9]/40 bg-[#0EA5E9]/10 p-2.5">
            <span className="block text-[10px] text-[#38BDF8]">Total a comprar</span>
            <span className="font-mono text-sm font-extrabold text-[#38BDF8]">
              {formatBRL(summary.totalAComprar)}
            </span>
          </div>
          <div className="rounded-xl border border-theme p-2.5">
            <span className="block text-[10px] text-muted-theme">Custo geral</span>
            <span className="font-mono text-xs font-bold text-primary-theme">
              {formatBRL(summary.totalGeral)}
            </span>
          </div>
        </div>

        {/* Ações */}
        <div className="grid grid-cols-2 sm:grid-cols-5 gap-2">
          <button
            type="button"
            onClick={handleSave}
            className="flex h-10 items-center justify-center gap-1.5 rounded-xl bg-[#0EA5E9] text-xs font-bold text-[#091D30]"
          >
            <Save className="h-3.5 w-3.5" /> Salvar
          </button>
          <button
            type="button"
            onClick={handleCopyWhatsApp}
            className="flex h-10 items-center justify-center gap-1.5 rounded-xl border border-theme text-xs font-semibold text-primary-theme"
          >
            {copied ? <Check className="h-3.5 w-3.5 text-[#22C55E]" /> : <Copy className="h-3.5 w-3.5" />}
            {copied ? 'Copiado' : 'Copiar'}
          </button>
          <button
            type="button"
            onClick={handleOpenWhatsApp}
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
          <button
            type="button"
            onClick={() =>
              onSendCostToPricing(
                summary.totalGeral,
                clienteOuServico.trim() || 'Instalação'
              )
            }
            className="col-span-2 sm:col-span-1 flex h-10 items-center justify-center gap-1 rounded-xl bg-[#22C55E] text-xs font-bold text-[#091D30]"
          >
            Precificar <ArrowRight className="h-3.5 w-3.5" />
          </button>
        </div>
      </section>

      {/* Listas salvas */}
      {materialLists.length > 0 && (
        <section className="space-y-2">
          <h2 className="text-sm font-bold text-primary-theme">
            Listas salvas ({materialLists.length})
          </h2>
          {materialLists.map((list) => {
            const sum = calculateMaterialListSummary(list.itens);
            return (
              <div
                key={list.id}
                className="app-card flex items-center justify-between gap-3 rounded-xl p-3 text-xs"
              >
                <button
                  type="button"
                  onClick={() => loadList(list)}
                  className="min-w-0 flex-1 text-left"
                >
                  <p className="truncate font-bold text-primary-theme">{list.clienteOuServico}</p>
                  <p className="text-[11px] text-muted-theme">
                    {list.itens.length} itens · Comprar: {formatBRL(sum.totalAComprar)}
                  </p>
                </button>
                <button
                  type="button"
                  onClick={() => onDeleteList(list.id)}
                  aria-label={`Excluir lista ${list.clienteOuServico}`}
                  className="text-muted-theme hover:text-red-400"
                >
                  <Trash2 className="h-4 w-4" />
                </button>
              </div>
            );
          })}
        </section>
      )}
    </div>
  );
}
