import { AlertTriangle, ArrowRight, Calculator, Info } from 'lucide-react';
import { useEffect, useMemo, useState } from 'react';
import type { MaterialListRecord } from '../types/materials';
import { calculateMaterialListSummary } from '../utils/materials';
import { calculateServicePricing } from '../utils/pricing';
import { formatBRL } from '../utils/printPdf';

export interface PricingToQuotationDraft {
  descricaoServico: string;
  valorMateriais: number;
  valorMaoDeObra: number;
  valorServicosAdicionais: number;
  desconto: number;
}

interface PricingCalculatorPageProps {
  materialLists: MaterialListRecord[];
  importedMaterialsCost?: { value: number; label: string } | null;
  onClearImportedCost?: () => void;
  onSendToQuotation: (draft: PricingToQuotationDraft) => void;
}

export function PricingCalculatorPage({
  materialLists,
  importedMaterialsCost,
  onClearImportedCost,
  onSendToQuotation,
}: PricingCalculatorPageProps) {
  const [maoDeObra, setMaoDeObra] = useState(350);
  const [materiais, setMateriais] = useState(0);
  const [consumiveis, setConsumiveis] = useState(40);
  const [deslocamento, setDeslocamento] = useState(50);
  const [tempoEstimadoHoras, setTempoEstimadoHoras] = useState(4);
  const [ajudante, setAjudante] = useState(0);
  const [custosIndiretos, setCustosIndiretos] = useState(30);
  const [despesasAdicionais, setDespesasAdicionais] = useState(0);

  const [taxaRecebimentoPct, setTaxaRecebimentoPct] = useState(4.99);
  const [tributosPct, setTributosPct] = useState(0);
  const [margemDesejadaPct, setMargemDesejadaPct] = useState(25);
  const [descontoPct, setDescontoPct] = useState(0);

  const [serviceLabel, setServiceLabel] = useState('Instalação de ar-condicionado Split');

  useEffect(() => {
    if (!importedMaterialsCost) return;
    setMateriais(importedMaterialsCost.value);
    setServiceLabel(importedMaterialsCost.label);
    onClearImportedCost?.();
  }, [importedMaterialsCost, onClearImportedCost]);

  const result = useMemo(
    () =>
      calculateServicePricing({
        maoDeObra,
        materiais,
        consumiveis,
        deslocamento,
        tempoEstimadoHoras,
        ajudante,
        custosIndiretos,
        despesasAdicionais,
        taxaRecebimentoPct,
        tributosPct,
        margemDesejadaPct,
        descontoPct,
      }),
    [
      maoDeObra,
      materiais,
      consumiveis,
      deslocamento,
      tempoEstimadoHoras,
      ajudante,
      custosIndiretos,
      despesasAdicionais,
      taxaRecebimentoPct,
      tributosPct,
      margemDesejadaPct,
      descontoPct,
    ]
  );

  const handleImportMaterialList = (listId: string) => {
    const found = materialLists.find((l) => l.id === listId);
    if (!found) return;
    const sum = calculateMaterialListSummary(found.itens);
    setMateriais(sum.totalGeral);
    setServiceLabel(`Instalação — ${found.clienteOuServico}`);
  };

  const numField = (
    id: string,
    label: string,
    value: number,
    setter: (v: number) => void,
    step = '0.01'
  ) => (
    <div className="space-y-1">
      <label htmlFor={id} className="text-[11px] font-semibold text-secondary-theme block">
        {label}
      </label>
      <input
        id={id}
        type="number"
        min={0}
        step={step}
        value={value}
        onChange={(e) => setter(Math.max(0, Number(e.target.value) || 0))}
        className="app-input h-10 w-full rounded-xl px-3 font-mono text-xs font-bold"
      />
    </div>
  );

  return (
    <div className="animate-view space-y-4">
      <div>
        <h1 className="flex items-center gap-2 text-xl font-extrabold text-primary-theme">
          <Calculator className="h-5 w-5 text-[#22C55E]" />
          Calculadora de Precificação
        </h1>
        <p className="mt-0.5 text-xs text-muted-theme">
          Calcule o preço com margem real sobre a venda e compare com o acréscimo sobre o custo
          (markup).
        </p>
      </div>

      {/* Custos fixos do serviço */}
      <section className="app-card rounded-2xl p-4 space-y-3">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <h2 className="text-xs font-bold uppercase tracking-wider text-secondary-theme">
            1. Custos do serviço (R$)
          </h2>
          {materialLists.length > 0 && (
            <select
              aria-label="Importar custo de uma lista de materiais"
              defaultValue=""
              onChange={(e) => {
                handleImportMaterialList(e.target.value);
                e.target.value = '';
              }}
              className="app-input h-8 rounded-lg px-2 text-[11px]"
            >
              <option value="">Puxar de Lista de Materiais...</option>
              {materialLists.map((l) => (
                <option key={l.id} value={l.id}>
                  {l.clienteOuServico} ({formatBRL(calculateMaterialListSummary(l.itens).totalGeral)})
                </option>
              ))}
            </select>
          )}
        </div>

        <input
          type="text"
          value={serviceLabel}
          onChange={(e) => setServiceLabel(e.target.value)}
          placeholder="Identificação do serviço"
          className="app-input h-9 w-full rounded-xl px-3 text-xs"
        />

        <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5">
          {numField('prec-mao', 'Mão de obra (R$)', maoDeObra, setMaoDeObra)}
          {numField('prec-mat', 'Materiais (R$)', materiais, setMateriais)}
          {numField('prec-cons', 'Consumíveis (R$)', consumiveis, setConsumiveis)}
          {numField('prec-desl', 'Deslocamento (R$)', deslocamento, setDeslocamento)}
          {numField('prec-ajud', 'Ajudante (R$)', ajudante, setAjudante)}
          {numField('prec-ind', 'Custos indiretos (R$)', custosIndiretos, setCustosIndiretos)}
          {numField('prec-add', 'Despesas adicionais (R$)', despesasAdicionais, setDespesasAdicionais)}
          {numField('prec-horas', 'Tempo estimado (h)*', tempoEstimadoHoras, setTempoEstimadoHoras, '0.5')}
        </div>
        <p className="text-[10px] text-muted-theme">
          *O tempo estimado não é somado em reais aos custos fixos (evita duplicar a mão de obra);
          ele serve apenas para estimar o retorno por hora.
        </p>
      </section>

      {/* Percentuais sobre receita */}
      <section className="app-card rounded-2xl p-4 space-y-3">
        <h2 className="text-xs font-bold uppercase tracking-wider text-secondary-theme">
          2. Margem, taxas sobre venda e desconto (%)
        </h2>
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5">
          {numField('prec-taxa', 'Taxa recebimento (%)', taxaRecebimentoPct, setTaxaRecebimentoPct, '0.1')}
          {numField('prec-trib', 'Tributos (%)', tributosPct, setTributosPct, '0.1')}
          {numField('prec-margem', 'Margem desejada (%)', margemDesejadaPct, setMargemDesejadaPct, '0.5')}
          {numField('prec-desc', 'Desconto (%)', descontoPct, setDescontoPct, '0.5')}
        </div>
        <p className="text-[11px] font-mono text-muted-theme">
          Fórmula: Preço = Custos fixos ÷ (1 − margem − taxas − tributos)
        </p>
      </section>

      {/* Resultados */}
      {!result.valid ? (
        <div className="flex items-start gap-2.5 rounded-2xl border border-[#DC2626]/45 bg-[#DC2626]/10 p-4 text-xs text-red-200">
          <AlertTriangle className="mt-0.5 h-5 w-5 shrink-0 text-red-400" />
          <p>{result.error}</p>
        </div>
      ) : (
        <section className="app-card rounded-2xl p-4 sm:p-5 space-y-4">
          <div className="grid grid-cols-2 gap-3">
            <div className="rounded-xl border border-theme p-3.5">
              <span className="text-[11px] text-muted-theme block">Custo total estimado</span>
              <span className="font-mono text-lg font-extrabold text-primary-theme">
                {formatBRL(result.custoTotalEstimado)}
              </span>
            </div>
            <div className="rounded-xl border border-[#0EA5E9]/45 bg-[#0EA5E9]/10 p-3.5">
              <span className="text-[11px] text-[#38BDF8] block">
                {descontoPct > 0 ? 'Preço final c/ desconto' : 'Preço calculado'}
              </span>
              <span className="font-mono text-xl font-extrabold text-[#38BDF8]">
                {formatBRL(result.precoFinal)}
              </span>
              {descontoPct > 0 && (
                <span className="block text-[10px] text-muted-theme">
                  Sem desconto: {formatBRL(result.precoCalculado)}
                </span>
              )}
            </div>
          </div>

          <div className="grid grid-cols-2 sm:grid-cols-4 gap-2 text-center">
            <div className="rounded-xl border border-[#22C55E]/35 bg-[#22C55E]/10 p-2.5">
              <span className="block text-[10px] text-[#22C55E]">Resultado estimado</span>
              <span className="font-mono text-sm font-extrabold text-primary-theme">
                {formatBRL(result.resultadoFinanceiroEstimado)}
              </span>
            </div>
            <div className="rounded-xl border border-theme p-2.5">
              <span className="block text-[10px] text-muted-theme">Margem s/ venda</span>
              <span className="font-mono text-sm font-bold text-[#22C55E]">
                {result.margemSobreVendaPct.toFixed(2)}%
              </span>
            </div>
            <div className="rounded-xl border border-theme p-2.5">
              <span className="block text-[10px] text-muted-theme">Acréscimo s/ custo</span>
              <span className="font-mono text-sm font-bold text-[#38BDF8]">
                {result.acrescimoSobreCustoPct.toFixed(2)}%
              </span>
            </div>
            <div className="rounded-xl border border-theme p-2.5">
              <span className="block text-[10px] text-muted-theme">Retorno / hora</span>
              <span className="font-mono text-sm font-bold text-primary-theme">
                {result.retornoPorHoraEstimado !== null
                  ? formatBRL(result.retornoPorHoraEstimado)
                  : '—'}
              </span>
            </div>
          </div>

          {descontoPct > 0 && (
            <div className="rounded-xl border border-[#F97316]/35 bg-[#F97316]/10 p-3 text-xs text-primary-theme">
              <strong>Impacto do desconto:</strong> redução de {formatBRL(result.valorDesconto)} no
              preço e de {formatBRL(result.impactoDescontoNoResultado)} no resultado financeiro
              estimado.
            </div>
          )}

          {/* Composição do preço */}
          <div className="space-y-2 border-t border-theme pt-3">
            <h3 className="text-xs font-bold uppercase tracking-wider text-secondary-theme">
              Composição do preço final
            </h3>
            {result.composicao.map((item) => (
              <div key={item.label} className="space-y-1 text-xs">
                <div className="flex justify-between">
                  <span className="text-secondary-theme">{item.label}</span>
                  <span className="font-mono font-semibold text-primary-theme">
                    {formatBRL(item.valor)} ({item.percentualDoPreco.toFixed(1)}%)
                  </span>
                </div>
                <div className="h-2 w-full overflow-hidden rounded-full bg-slate-700/30">
                  <div
                    className={`h-full rounded-full ${
                      item.label.includes('Resultado')
                        ? 'bg-[#22C55E]'
                        : item.label.includes('Taxas')
                          ? 'bg-[#F97316]'
                          : 'bg-[#0EA5E9]'
                    }`}
                    style={{ width: `${Math.max(0, Math.min(100, item.percentualDoPreco))}%` }}
                  />
                </div>
              </div>
            ))}
          </div>

          <button
            type="button"
            onClick={() =>
              onSendToQuotation({
                descricaoServico: serviceLabel,
                valorMateriais: materiais,
                valorMaoDeObra: Math.max(
                  0,
                  Math.round((result.precoCalculado - materiais) * 100) / 100
                ),
                valorServicosAdicionais: 0,
                desconto: result.valorDesconto,
              })
            }
            className="flex h-11 w-full items-center justify-center gap-2 rounded-xl bg-[#22C55E] text-sm font-bold text-[#091D30] hover:opacity-95"
          >
            Transformar em Orçamento <ArrowRight className="h-4 w-4" />
          </button>

          <div className="flex items-start gap-2 rounded-xl border border-theme p-3 text-[11px] text-muted-theme">
            <Info className="mt-0.5 h-4 w-4 shrink-0 text-[#38BDF8]" />
            <span>
              <strong>Nota:</strong> margem sobre venda ≠ markup (acréscimo sobre o custo). Os
              números acima são estimativas gerenciais para apoio à decisão; não representam lucro
              garantido nem preço universal de mercado.
            </span>
          </div>
        </section>
      )}
    </div>
  );
}
