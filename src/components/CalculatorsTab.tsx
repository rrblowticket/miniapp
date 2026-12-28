import { AlertTriangle, CheckCircle2, Cpu, Minus, Plus, Sun, Users, Zap } from 'lucide-react';
import { useMemo, useState } from 'react';

type SunExposure = 'manha' | 'tarde';

interface ElectricalRef {
  capacidade: string;
  tensao: string;
  disjuntor: string;
  bitola: string;
  correnteAprox: string;
}

const ELECTRICAL_TABLE: ElectricalRef[] = [
  {
    capacidade: '9.000 BTUs',
    tensao: '220 V (ou 127 V)',
    disjuntor: '10 A (16 A em 127 V)',
    bitola: '2,5 mm²',
    correnteAprox: '~4 A (220 V)',
  },
  {
    capacidade: '12.000 BTUs',
    tensao: '220 V (ou 127 V)',
    disjuntor: '10–16 A (20 A em 127 V)',
    bitola: '2,5 mm²',
    correnteAprox: '~5 A (220 V)',
  },
  {
    capacidade: '18.000 BTUs',
    tensao: '220 V',
    disjuntor: '16–20 A',
    bitola: '2,5 mm²',
    correnteAprox: '~8 A (220 V)',
  },
  {
    capacidade: '24.000 BTUs',
    tensao: '220 V',
    disjuntor: '20–25 A',
    bitola: '4,0 mm²',
    correnteAprox: '~11 A (220 V)',
  },
  {
    capacidade: '30.000 BTUs',
    tensao: '220 V',
    disjuntor: '25–32 A',
    bitola: '4,0 a 6,0 mm²',
    correnteAprox: '~14 A (220 V)',
  },
];

const COMMERCIAL_SIZES = [9000, 12000, 18000, 24000, 30000];

export function CalculatorsTab() {
  const [areaM2, setAreaM2] = useState<number>(15);
  const [sun, setSun] = useState<SunExposure>('manha');
  const [people, setPeople] = useState<number>(2);
  const [electronics, setElectronics] = useState<number>(1);

  const result = useMemo(() => {
    const safeArea = Math.max(1, Number.isFinite(areaM2) ? areaM2 : 1);
    const factor = sun === 'tarde' ? 800 : 600;
    const base = safeArea * factor;
    // A primeira pessoa já está contemplada na carga térmica base
    const extraPeople = Math.max(0, people - 1) * factor;
    const extraElectronics = Math.max(0, electronics) * factor;
    const totalBtus = Math.round(base + extraPeople + extraElectronics);

    const suggested =
      COMMERCIAL_SIZES.find((size) => totalBtus <= size) ?? null;

    return {
      factor,
      base,
      extraPeople,
      extraElectronics,
      totalBtus,
      suggested,
    };
  }, [areaM2, sun, people, electronics]);

  return (
    <div className="animate-fade-slide space-y-5 px-4 pb-28 pt-4">
      {/* Calculadora de BTUs */}
      <section className="rounded-2xl border border-slate-800 bg-[#131C31] p-4 space-y-4">
        <div>
          <h2 className="text-base font-bold text-white">
            Calculadora de BTUs
          </h2>
          <p className="mt-0.5 text-xs text-slate-400">
            Cálculo rápido para pré-dimensionamento residencial/comercial leve.
          </p>
        </div>

        {/* Área em m² */}
        <div className="space-y-2">
          <div className="flex items-center justify-between">
            <label htmlFor="btu-area" className="text-xs font-semibold text-slate-300">
              Área do ambiente (m²)
            </label>
            <span className="font-mono text-sm font-bold text-[#0EA5E9]">
              {areaM2} m²
            </span>
          </div>
          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={() => setAreaM2((v) => Math.max(4, v - 1))}
              aria-label="Diminuir área"
              className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl border border-slate-700 bg-[#0B1220] text-white active:scale-95"
            >
              <Minus className="h-4 w-4" />
            </button>
            <input
              id="btu-area"
              type="number"
              min={4}
              max={120}
              value={areaM2}
              onChange={(e) => setAreaM2(Math.max(1, Number(e.target.value) || 1))}
              className="h-11 w-full rounded-xl border border-slate-700 bg-[#0B1220] text-center font-mono text-base font-bold text-white focus:border-[#0EA5E9] focus:outline-none"
            />
            <button
              type="button"
              onClick={() => setAreaM2((v) => Math.min(120, v + 1))}
              aria-label="Aumentar área"
              className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl border border-slate-700 bg-[#0B1220] text-white active:scale-95"
            >
              <Plus className="h-4 w-4" />
            </button>
          </div>
        </div>

        {/* Sol manhã / tarde */}
        <div className="space-y-2">
          <span className="inline-flex items-center gap-1.5 text-xs font-semibold text-slate-300">
            <Sun className="h-3.5 w-3.5 text-amber-400" />
            Incidência solar predominante
          </span>
          <div className="grid grid-cols-2 gap-2">
            <button
              id="btu-sun-manha"
              type="button"
              onClick={() => setSun('manha')}
              className={`min-h-[48px] rounded-xl border px-3 py-2 text-xs font-bold transition active:scale-95 ${
                sun === 'manha'
                  ? 'border-[#0EA5E9] bg-[#0EA5E9]/15 text-[#38BDF8]'
                  : 'border-slate-700 bg-[#0B1220] text-slate-400 hover:text-slate-200'
              }`}
            >
              Sol da manhã
              <span className="block font-mono text-[10px] font-medium opacity-80">
                600 BTU/m²
              </span>
            </button>
            <button
              id="btu-sun-tarde"
              type="button"
              onClick={() => setSun('tarde')}
              className={`min-h-[48px] rounded-xl border px-3 py-2 text-xs font-bold transition active:scale-95 ${
                sun === 'tarde'
                  ? 'border-amber-400 bg-amber-500/15 text-amber-300'
                  : 'border-slate-700 bg-[#0B1220] text-slate-400 hover:text-slate-200'
              }`}
            >
              Sol da tarde
              <span className="block font-mono text-[10px] font-medium opacity-80">
                800 BTU/m²
              </span>
            </button>
          </div>
        </div>

        {/* Pessoas e eletrônicos */}
        <div className="grid grid-cols-2 gap-3">
          <div className="rounded-xl border border-slate-800 bg-[#0B1220]/80 p-3">
            <span className="inline-flex items-center gap-1.5 text-[11px] font-semibold text-slate-300">
              <Users className="h-3.5 w-3.5 text-[#0EA5E9]" />
              Pessoas
            </span>
            <div className="mt-2 flex items-center justify-between gap-2">
              <button
                type="button"
                onClick={() => setPeople((v) => Math.max(1, v - 1))}
                aria-label="Remover pessoa"
                className="flex h-10 w-10 items-center justify-center rounded-lg border border-slate-700 bg-[#131C31] text-white active:scale-95"
              >
                <Minus className="h-4 w-4" />
              </button>
              <span className="font-mono text-lg font-bold text-white">{people}</span>
              <button
                type="button"
                onClick={() => setPeople((v) => Math.min(30, v + 1))}
                aria-label="Adicionar pessoa"
                className="flex h-10 w-10 items-center justify-center rounded-lg border border-slate-700 bg-[#131C31] text-white active:scale-95"
              >
                <Plus className="h-4 w-4" />
              </button>
            </div>
          </div>

          <div className="rounded-xl border border-slate-800 bg-[#0B1220]/80 p-3">
            <span className="inline-flex items-center gap-1.5 text-[11px] font-semibold text-slate-300">
              <Cpu className="h-3.5 w-3.5 text-[#0EA5E9]" />
              Eletrônicos
            </span>
            <div className="mt-2 flex items-center justify-between gap-2">
              <button
                type="button"
                onClick={() => setElectronics((v) => Math.max(0, v - 1))}
                aria-label="Remover eletrônico"
                className="flex h-10 w-10 items-center justify-center rounded-lg border border-slate-700 bg-[#131C31] text-white active:scale-95"
              >
                <Minus className="h-4 w-4" />
              </button>
              <span className="font-mono text-lg font-bold text-white">
                {electronics}
              </span>
              <button
                type="button"
                onClick={() => setElectronics((v) => Math.min(20, v + 1))}
                aria-label="Adicionar eletrônico"
                className="flex h-10 w-10 items-center justify-center rounded-lg border border-slate-700 bg-[#131C31] text-white active:scale-95"
              >
                <Plus className="h-4 w-4" />
              </button>
            </div>
          </div>
        </div>

        {/* Resultado */}
        <div className="rounded-2xl border border-[#10B981]/40 bg-[#10B981]/10 p-4">
          <div className="flex items-center justify-between gap-2">
            <div>
              <span className="text-[11px] font-bold uppercase tracking-wider text-[#10B981]">
                Carga térmica estimada
              </span>
              <div className="mt-0.5 font-mono text-2xl font-extrabold text-white">
                {result.totalBtus.toLocaleString('pt-BR')} BTUs
              </div>
            </div>
            <CheckCircle2 className="h-8 w-8 shrink-0 text-[#10B981]" />
          </div>

          <div className="mt-3 border-t border-[#10B981]/25 pt-3">
            {result.suggested ? (
              <div className="flex items-center justify-between">
                <span className="text-xs text-slate-200">
                  Faixa comercial sugerida:
                </span>
                <span className="rounded-lg bg-[#10B981] px-3 py-1 font-mono text-sm font-extrabold text-[#0B1220]">
                  {(result.suggested / 1000).toFixed(0)}k BTUs
                </span>
              </div>
            ) : (
              <p className="text-xs font-semibold text-amber-300">
                Acima de 30k BTUs: considere equipamento Piso-Teto/Cassete ou dois Splits dividindo a carga.
              </p>
            )}
          </div>
          <p className="mt-2 text-[11px] text-slate-300/80">
            Base: {result.base.toLocaleString('pt-BR')} + Pessoas extra:{' '}
            {result.extraPeople.toLocaleString('pt-BR')} + Eletrônicos:{' '}
            {result.extraElectronics.toLocaleString('pt-BR')} BTUs.
          </p>
        </div>
      </section>

      {/* Tabela elétrica orientativa */}
      <section className="rounded-2xl border border-slate-800 bg-[#131C31] p-4 space-y-3">
        <div className="flex items-center gap-2">
          <Zap className="h-5 w-5 text-[#0EA5E9]" />
          <h2 className="text-base font-bold text-white">
            Tensão, disjuntor e bitola
          </h2>
        </div>

        <div className="space-y-2.5">
          {ELECTRICAL_TABLE.map((row) => (
            <div
              key={row.capacidade}
              className="rounded-xl border border-slate-800 bg-[#0B1220]/80 p-3"
            >
              <div className="flex items-center justify-between gap-2">
                <span className="font-mono text-sm font-bold text-[#38BDF8]">
                  {row.capacidade}
                </span>
                <span className="rounded-md bg-slate-800 px-2 py-0.5 text-[11px] font-medium text-slate-200">
                  {row.correnteAprox}
                </span>
              </div>
              <div className="mt-2 grid grid-cols-3 gap-2 text-[11px]">
                <div>
                  <span className="block text-slate-500">Tensão</span>
                  <span className="font-semibold text-slate-200">{row.tensao}</span>
                </div>
                <div>
                  <span className="block text-slate-500">Disjuntor</span>
                  <span className="font-semibold text-slate-200">{row.disjuntor}</span>
                </div>
                <div>
                  <span className="block text-slate-500">Bitola mín.</span>
                  <span className="font-mono font-semibold text-[#10B981]">
                    {row.bitola}
                  </span>
                </div>
              </div>
            </div>
          ))}
        </div>

        <div className="flex items-start gap-2.5 rounded-xl border border-amber-500/40 bg-amber-500/10 p-3 text-xs leading-relaxed text-amber-100/90">
          <AlertTriangle className="mt-0.5 h-4 w-4 shrink-0 text-amber-400" />
          <p>
            <strong>Aviso importante:</strong> valores apenas orientativos para circuitos curtos (curva C). Confira sempre a corrente máxima na etiqueta/manual do fabricante, distância da fiação, queda de tensão e as exigências da <strong>ABNT NBR 5410</strong>.
          </p>
        </div>
      </section>
    </div>
  );
}
