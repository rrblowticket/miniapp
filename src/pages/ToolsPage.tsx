import { AlertTriangle, ClipboardList, Cpu, DollarSign, Download, Minus, Plus, Sun, Trash2, Users } from 'lucide-react';
import { useMemo, useState } from 'react';
import { exportJsonFile } from '../services/storage';
import type { ServiceRecord } from '../types/knowledge';
import { calculateBudgetTotal, calculatePreliminaryBtu } from '../utils/calculations';

interface ToolsPageProps {
  serviceRecords: ServiceRecord[];
  onAddServiceRecord: (record: ServiceRecord) => void;
  onUpdateServiceStatus: (id: string, status: ServiceRecord['status']) => void;
  onRemoveServiceRecord: (id: string) => void;
}

export function ToolsPage({
  serviceRecords,
  onAddServiceRecord,
  onUpdateServiceStatus,
  onRemoveServiceRecord,
}: ToolsPageProps) {
  const [area, setArea] = useState(15);
  const [sun, setSun] = useState<'manha' | 'tarde'>('manha');
  const [people, setPeople] = useState(2);
  const [electronics, setElectronics] = useState(1);

  const btuResult = useMemo(
    () =>
      calculatePreliminaryBtu({
        areaM2: area,
        sunExposure: sun,
        people,
        electronics,
      }),
    [area, sun, people, electronics]
  );

  // Calculadora de orçamento
  const [laborBase, setLaborBase] = useState(180);
  const [displacement, setDisplacement] = useState(40);
  const [materials, setMaterials] = useState(0);
  const [additionalServices, setAdditionalServices] = useState(0);
  const budgetTotal = useMemo(
    () =>
      calculateBudgetTotal({
        laborBase,
        displacement,
        materials,
        additionalServices,
      }),
    [laborBase, displacement, materials, additionalServices]
  );

  // Ficha de atendimento
  const [cliente, setCliente] = useState('');
  const [fabricante, setFabricante] = useState('');
  const [modelo, setModelo] = useState('');
  const [codigoExibido, setCodigoExibido] = useState('');
  const [sintoma, setSintoma] = useState('');
  const [observacoes, setObservacoes] = useState('');

  const handleSaveRecord = (e: React.FormEvent) => {
    e.preventDefault();
    if (!cliente.trim() && !sintoma.trim()) return;
    onAddServiceRecord({
      id: `os-${Date.now()}`,
      data: new Date().toLocaleDateString('pt-BR'),
      cliente: cliente.trim() || 'Não informado',
      fabricante: fabricante.trim() || 'Não informado',
      modelo: modelo.trim() || 'Confirmar etiqueta',
      codigoExibido: codigoExibido.trim() || 'Nenhum',
      sintoma: sintoma.trim() || 'Registro de campo',
      observacoes: observacoes.trim(),
      status: 'Em análise',
    });
    setCliente('');
    setFabricante('');
    setModelo('');
    setCodigoExibido('');
    setSintoma('');
    setObservacoes('');
  };

  return (
    <div className="animate-view space-y-5">
      <div>
        <h1 className="text-xl font-extrabold text-primary-theme">Ferramentas de Campo</h1>
        <p className="text-xs text-muted-theme mt-0.5">
          Estimativas preliminares, orçamento de serviço e fichas de atendimento salvas no aparelho (IndexedDB).
        </p>
      </div>

      {/* Calculadora preliminar de BTUs */}
      <section className="app-card rounded-2xl p-4 sm:p-5 space-y-4">
        <div>
          <h2 className="text-base font-bold text-primary-theme">Estimativa preliminar de BTUs</h2>
          <p className="text-xs text-muted-theme">{btuResult.methodologyNote}</p>
        </div>

        <div className="grid gap-3 sm:grid-cols-2">
          <div className="space-y-1.5">
            <label htmlFor="tool-area" className="text-xs font-semibold text-secondary-theme">
              Área aproximada (m²)
            </label>
            <div className="flex items-center gap-2">
              <button
                type="button"
                aria-label="Diminuir área"
                onClick={() => setArea((v) => Math.max(4, v - 1))}
                className="flex h-10 w-10 items-center justify-center rounded-xl border border-theme text-primary-theme"
              >
                <Minus className="h-4 w-4" />
              </button>
              <input
                id="tool-area"
                type="number"
                value={area}
                onChange={(e) => setArea(Math.max(1, Number(e.target.value) || 1))}
                className="app-input h-10 w-full rounded-xl text-center font-mono font-bold"
              />
              <button
                type="button"
                aria-label="Aumentar área"
                onClick={() => setArea((v) => Math.min(150, v + 1))}
                className="flex h-10 w-10 items-center justify-center rounded-xl border border-theme text-primary-theme"
              >
                <Plus className="h-4 w-4" />
              </button>
            </div>
          </div>

          <div className="space-y-1.5">
            <span className="inline-flex items-center gap-1 text-xs font-semibold text-secondary-theme">
              <Sun className="h-3.5 w-3.5 text-[#F59E0B]" /> Incidência solar
            </span>
            <div className="grid grid-cols-2 gap-2">
              <button
                type="button"
                onClick={() => setSun('manha')}
                className={`h-10 rounded-xl border text-xs font-bold ${
                  sun === 'manha'
                    ? 'border-[#0EA5E9] bg-[#0EA5E9]/15 text-[#38BDF8]'
                    : 'border-theme text-muted-theme'
                }`}
              >
                Manhã (600)
              </button>
              <button
                type="button"
                onClick={() => setSun('tarde')}
                className={`h-10 rounded-xl border text-xs font-bold ${
                  sun === 'tarde'
                    ? 'border-[#F59E0B] bg-[#F59E0B]/15 text-amber-300'
                    : 'border-theme text-muted-theme'
                }`}
              >
                Tarde (800)
              </button>
            </div>
          </div>

          <div className="flex items-center justify-between rounded-xl border border-theme p-3">
            <span className="inline-flex items-center gap-1.5 text-xs font-semibold text-secondary-theme">
              <Users className="h-4 w-4 text-[#0EA5E9]" /> Pessoas
            </span>
            <div className="flex items-center gap-2">
              <button
                type="button"
                aria-label="Diminuir pessoas"
                onClick={() => setPeople((v) => Math.max(1, v - 1))}
                className="flex h-8 w-8 items-center justify-center rounded-lg border border-theme"
              >
                <Minus className="h-3.5 w-3.5" />
              </button>
              <span className="w-6 text-center font-mono font-bold text-primary-theme">{people}</span>
              <button
                type="button"
                aria-label="Aumentar pessoas"
                onClick={() => setPeople((v) => Math.min(40, v + 1))}
                className="flex h-8 w-8 items-center justify-center rounded-lg border border-theme"
              >
                <Plus className="h-3.5 w-3.5" />
              </button>
            </div>
          </div>

          <div className="flex items-center justify-between rounded-xl border border-theme p-3">
            <span className="inline-flex items-center gap-1.5 text-xs font-semibold text-secondary-theme">
              <Cpu className="h-4 w-4 text-[#0EA5E9]" /> Eletrônicos
            </span>
            <div className="flex items-center gap-2">
              <button
                type="button"
                aria-label="Diminuir eletrônicos"
                onClick={() => setElectronics((v) => Math.max(0, v - 1))}
                className="flex h-8 w-8 items-center justify-center rounded-lg border border-theme"
              >
                <Minus className="h-3.5 w-3.5" />
              </button>
              <span className="w-6 text-center font-mono font-bold text-primary-theme">
                {electronics}
              </span>
              <button
                type="button"
                aria-label="Aumentar eletrônicos"
                onClick={() => setElectronics((v) => Math.min(20, v + 1))}
                className="flex h-8 w-8 items-center justify-center rounded-lg border border-theme"
              >
                <Plus className="h-3.5 w-3.5" />
              </button>
            </div>
          </div>
        </div>

        <div className="rounded-xl border border-[#22C55E]/40 bg-[#22C55E]/10 p-4 flex items-center justify-between gap-3">
          <div>
            <p className="text-[11px] font-bold uppercase tracking-wider text-[#22C55E]">
              Estimativa preliminar
            </p>
            <p className="font-mono text-2xl font-extrabold text-primary-theme">
              {btuResult.totalBtus.toLocaleString('pt-BR')} BTUs
            </p>
          </div>
          {btuResult.suggestedCommercialBtu ? (
            <span className="rounded-xl bg-[#22C55E] px-3.5 py-2 font-mono text-sm font-extrabold text-[#091D30]">
              {(btuResult.suggestedCommercialBtu / 1000).toFixed(0)}k BTUs
            </span>
          ) : (
            <span className="text-right text-xs font-bold text-amber-300">
              Acima de 30k — avaliar projeto
            </span>
          )}
        </div>

        <div className="flex items-start gap-2 rounded-xl border border-[#F59E0B]/35 bg-[#F59E0B]/10 p-3 text-[11px] leading-relaxed text-primary-theme/90">
          <AlertTriangle className="h-4 w-4 shrink-0 text-[#F59E0B] mt-0.5" />
          <p>
            <strong>Limitação:</strong> não substitui cálculo de carga térmica profissional (ABNT NBR 16401). Para dimensionamento elétrico, consulte exclusivamente o manual do modelo e profissional habilitado (ABNT NBR 5410).
          </p>
        </div>
      </section>

      {/* Calculadora rápida de orçamento */}
      <section className="app-card rounded-2xl p-4 sm:p-5 space-y-3">
        <div className="flex items-center gap-2">
          <DollarSign className="h-5 w-5 text-[#22C55E]" />
          <h2 className="text-base font-bold text-primary-theme">Calculadora de orçamento</h2>
        </div>

        <div className="grid grid-cols-2 gap-2.5">
          {[
            { id: 'orc-mao', label: 'Mão de obra (R$)', value: laborBase, setter: setLaborBase },
            { id: 'orc-desl', label: 'Deslocamento (R$)', value: displacement, setter: setDisplacement },
            { id: 'orc-mat', label: 'Materiais (R$)', value: materials, setter: setMaterials },
            { id: 'orc-add', label: 'Adicionais (R$)', value: additionalServices, setter: setAdditionalServices },
          ].map((field) => (
            <div key={field.id} className="space-y-1">
              <label htmlFor={field.id} className="text-[11px] font-semibold text-secondary-theme">
                {field.label}
              </label>
              <input
                id={field.id}
                type="number"
                min={0}
                step="0.01"
                value={field.value}
                onChange={(e) => field.setter(Math.max(0, Number(e.target.value) || 0))}
                className="app-input h-10 w-full rounded-xl px-3 font-mono text-sm font-bold"
              />
            </div>
          ))}
        </div>

        <div className="flex items-center justify-between rounded-xl border border-[#0EA5E9]/35 bg-[#0EA5E9]/10 px-4 py-3">
          <span className="text-xs font-semibold text-secondary-theme">Total estimado</span>
          <span className="font-mono text-xl font-extrabold text-[#38BDF8]">
            {budgetTotal.toLocaleString('pt-BR', { style: 'currency', currency: 'BRL' })}
          </span>
        </div>
      </section>

      {/* Ficha de atendimento */}
      <section className="app-card rounded-2xl p-4 sm:p-5 space-y-4">
        <div className="flex items-center justify-between gap-2">
          <div className="flex items-center gap-2">
            <ClipboardList className="h-5 w-5 text-[#0EA5E9]" />
            <h2 className="text-base font-bold text-primary-theme">Ficha de atendimento</h2>
          </div>
          {serviceRecords.length > 0 && (
            <button
              type="button"
              onClick={() => exportJsonFile('atendimentos-split-pro.json', serviceRecords)}
              className="inline-flex items-center gap-1 rounded-lg border border-theme px-2.5 py-1 text-xs font-semibold text-[#0EA5E9]"
            >
              <Download className="h-3.5 w-3.5" /> Exportar
            </button>
          )}
        </div>

        <form onSubmit={handleSaveRecord} className="grid gap-2.5 sm:grid-cols-2">
          <input
            type="text"
            value={cliente}
            onChange={(e) => setCliente(e.target.value)}
            placeholder="Cliente / Local"
            className="app-input h-10 rounded-xl px-3 text-xs"
          />
          <input
            type="text"
            value={fabricante}
            onChange={(e) => setFabricante(e.target.value)}
            placeholder="Fabricante (ex.: LG, Daikin...)"
            className="app-input h-10 rounded-xl px-3 text-xs"
          />
          <input
            type="text"
            value={modelo}
            onChange={(e) => setModelo(e.target.value)}
            placeholder="Código do modelo (etiqueta)"
            className="app-input h-10 rounded-xl px-3 text-xs"
          />
          <input
            type="text"
            value={codigoExibido}
            onChange={(e) => setCodigoExibido(e.target.value)}
            placeholder="Código de erro exibido (se houver)"
            className="app-input h-10 rounded-xl px-3 text-xs"
          />
          <input
            type="text"
            value={sintoma}
            onChange={(e) => setSintoma(e.target.value)}
            placeholder="Sintoma relatado"
            className="app-input h-10 rounded-xl px-3 text-xs sm:col-span-2"
          />
          <textarea
            rows={2}
            value={observacoes}
            onChange={(e) => setObservacoes(e.target.value)}
            placeholder="Observações e pendências para revisão/retorno..."
            className="app-input rounded-xl p-3 text-xs sm:col-span-2"
          />
          <button
            type="submit"
            className="sm:col-span-2 h-11 rounded-xl bg-[#0EA5E9] text-sm font-bold text-[#091D30] transition active:scale-[0.99] hover:bg-[#38BDF8]"
          >
            Salvar registro no aparelho
          </button>
        </form>

        {serviceRecords.length > 0 && (
          <div className="space-y-2 border-t border-theme pt-3">
            {serviceRecords.map((rec) => (
              <div
                key={rec.id}
                className="flex flex-col gap-2 rounded-xl border border-theme p-3 text-xs sm:flex-row sm:items-start sm:justify-between"
              >
                <div className="min-w-0">
                  <p className="font-bold text-primary-theme">
                    {rec.cliente} · {rec.data}
                  </p>
                  <p className="text-secondary-theme">
                    {rec.fabricante} — {rec.modelo} | Código: {rec.codigoExibido}
                  </p>
                  <p className="text-muted-theme mt-0.5">{rec.sintoma}</p>
                </div>
                <div className="flex items-center gap-2">
                  <select
                    aria-label={`Status de ${rec.cliente}`}
                    value={rec.status}
                    onChange={(e) =>
                      onUpdateServiceStatus(rec.id, e.target.value as ServiceRecord['status'])
                    }
                    className="app-input h-8 rounded-lg px-2 text-[11px]"
                  >
                    <option value="Em análise">Em análise</option>
                    <option value="Aguardando peça">Aguardando peça</option>
                    <option value="Encaminhado">Encaminhado</option>
                    <option value="Concluído">Concluído</option>
                  </select>
                  <button
                    type="button"
                    onClick={() => onRemoveServiceRecord(rec.id)}
                    aria-label="Excluir atendimento"
                    className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg border border-theme text-muted-theme hover:text-red-400"
                  >
                    <Trash2 className="h-4 w-4" />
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
