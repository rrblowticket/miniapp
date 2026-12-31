import {
  AlertTriangle,
  ExternalLink,
  FileText,
  RotateCcw,
  Search,
  ShieldAlert,
  Wrench,
} from 'lucide-react';
import { useMemo, useState } from 'react';
import {
  getApprovedInstallationSpecs,
  INSTALLATION_RECORDS,
  UNAVAILABLE_SPEC_MESSAGE,
} from '../data/installations';
import type { InstallationManufacturerId, InstallationRecord } from '../types/installation';
import { matchesSearchTerms } from '../utils/calculations';

const PRIORITY_MANUFACTURERS: Array<{ id: 'todos' | InstallationManufacturerId; nome: string }> = [
  { id: 'todos', nome: 'Todos' },
  { id: 'lg', nome: 'LG' },
  { id: 'samsung', nome: 'Samsung' },
  { id: 'midea', nome: 'Midea' },
  { id: 'gree', nome: 'Gree' },
  { id: 'daikin', nome: 'Daikin' },
  { id: 'elgin', nome: 'Elgin' },
];

interface InstallationPageProps {
  onImportApprovedSpecToMaterials?: (record: InstallationRecord) => void;
}

export function InstallationPage({ onImportApprovedSpecToMaterials }: InstallationPageProps) {
  const [brand, setBrand] = useState<'todos' | InstallationManufacturerId>('todos');
  const [lineFilter, setLineFilter] = useState('todas');
  const [exactModelQuery, setExactModelQuery] = useState('');
  const [capacityFilter, setCapacityFilter] = useState('todas');
  const [techFilter, setTechFilter] = useState<'todas' | 'On/Off' | 'Inverter'>('todas');
  const [refrigerantFilter, setRefrigerantFilter] = useState('todos');

  const lines = useMemo(() => {
    const base =
      brand === 'todos'
        ? INSTALLATION_RECORDS
        : INSTALLATION_RECORDS.filter((r) => r.fabricanteId === brand);
    return Array.from(new Set(base.map((r) => r.linha))).sort();
  }, [brand]);

  const capacities = useMemo(() => {
    const set = new Set<string>();
    for (const r of INSTALLATION_RECORDS) {
      if (r.capacidadeBtu) set.add(String(r.capacidadeBtu));
    }
    return Array.from(set).sort((a, b) => Number(a) - Number(b));
  }, []);

  const refrigerants = useMemo(() => {
    return Array.from(new Set(INSTALLATION_RECORDS.map((r) => r.fluidoRefrigerante))).sort();
  }, []);

  const filtered = useMemo(() => {
    const q = exactModelQuery.trim();
    return INSTALLATION_RECORDS.filter((record) => {
      if (brand !== 'todos' && record.fabricanteId !== brand) return false;
      if (lineFilter !== 'todas' && record.linha !== lineFilter) return false;
      if (capacityFilter !== 'todas' && String(record.capacidadeBtu ?? '') !== capacityFilter) {
        return false;
      }
      if (techFilter !== 'todas' && record.tecnologia !== techFilter) return false;
      if (refrigerantFilter !== 'todos' && record.fluidoRefrigerante !== refrigerantFilter) {
        return false;
      }
      if (!q) return true;
      return matchesSearchTerms(
        [
          record.fabricanteNome,
          record.linha,
          record.modeloEvaporadora,
          record.modeloCondensadora,
          record.fluidoRefrigerante,
        ].join(' '),
        q
      );
    });
  }, [brand, lineFilter, exactModelQuery, capacityFilter, techFilter, refrigerantFilter]);

  const resetFilters = () => {
    setBrand('todos');
    setLineFilter('todas');
    setExactModelQuery('');
    setCapacityFilter('todas');
    setTechFilter('todas');
    setRefrigerantFilter('todos');
  };

  return (
    <div className="animate-view space-y-4">
      <div>
        <h1 className="flex items-center gap-2 text-xl font-extrabold text-primary-theme">
          <Wrench className="h-5 w-5 text-[#0EA5E9]" />
          Módulo de Instalação
        </h1>
        <p className="mt-0.5 text-xs text-muted-theme">
          Biblioteca estruturada de especificações por fabricante, linha e modelo exato.
        </p>
      </div>

      {/* Aviso obrigatório de segurança técnica */}
      <div className="flex items-start gap-3 rounded-2xl border border-[#F97316]/40 bg-[#F97316]/10 p-4 text-xs leading-relaxed">
        <ShieldAlert className="mt-0.5 h-5 w-5 shrink-0 text-[#F97316]" />
        <p className="text-primary-theme/90">
          <strong>Segurança técnica:</strong> nunca defina bitola, torque, disjuntor, carga de
          refrigerante, pressão ou procedimento universal apenas pela capacidade em BTU/h. Os
          parâmetros devem corresponder exclusivamente ao modelo exato e ao manual oficial aprovado.
        </p>
      </div>

      {/* Filtros combináveis */}
      <section className="app-card rounded-2xl p-4 space-y-3">
        <div className="flex items-center justify-between">
          <h2 className="text-xs font-bold uppercase tracking-wider text-secondary-theme">
            Filtros do equipamento
          </h2>
          <button
            type="button"
            onClick={resetFilters}
            className="inline-flex items-center gap-1 text-xs font-semibold text-[#0EA5E9]"
          >
            <RotateCcw className="h-3.5 w-3.5" />
            Limpar
          </button>
        </div>

        <div className="no-scrollbar -mx-4 flex gap-1.5 overflow-x-auto px-4 pb-1 sm:mx-0 sm:flex-wrap sm:px-0">
          {PRIORITY_MANUFACTURERS.map((m) => (
            <button
              key={m.id}
              type="button"
              onClick={() => {
                setBrand(m.id);
                setLineFilter('todas');
              }}
              className={`min-h-[36px] shrink-0 rounded-full border px-3 py-1 text-xs font-semibold transition ${
                brand === m.id
                  ? 'border-[#0EA5E9] bg-[#0EA5E9] text-[#091D30]'
                  : 'border-theme app-elevated text-secondary-theme'
              }`}
            >
              {m.nome}
            </button>
          ))}
        </div>

        <div className="relative">
          <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-theme" />
          <input
            id="installation-model-search"
            type="search"
            value={exactModelQuery}
            onChange={(e) => setExactModelQuery(e.target.value)}
            placeholder="Modelo exato (ex.: 42VFCA12M5, 38VFCA12M5...)"
            className="app-input h-10 w-full rounded-xl pl-9 pr-3 text-xs"
          />
        </div>

        <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
          <select
            aria-label="Filtrar por linha"
            value={lineFilter}
            onChange={(e) => setLineFilter(e.target.value)}
            className="app-input h-9 rounded-xl px-2.5 text-xs"
          >
            <option value="todas">Todas as linhas</option>
            {lines.map((l) => (
              <option key={l} value={l}>
                {l}
              </option>
            ))}
          </select>

          <select
            aria-label="Filtrar por capacidade em BTU/h"
            value={capacityFilter}
            onChange={(e) => setCapacityFilter(e.target.value)}
            className="app-input h-9 rounded-xl px-2.5 text-xs"
          >
            <option value="todas">Qualquer BTU/h</option>
            {capacities.map((cap) => (
              <option key={cap} value={cap}>
                {Number(cap).toLocaleString('pt-BR')} BTU/h
              </option>
            ))}
          </select>

          <select
            aria-label="Filtrar por tecnologia"
            value={techFilter}
            onChange={(e) => setTechFilter(e.target.value as 'todas' | 'On/Off' | 'Inverter')}
            className="app-input h-9 rounded-xl px-2.5 text-xs"
          >
            <option value="todas">On/Off e Inverter</option>
            <option value="On/Off">On/Off</option>
            <option value="Inverter">Inverter</option>
          </select>

          <select
            aria-label="Filtrar por fluido refrigerante"
            value={refrigerantFilter}
            onChange={(e) => setRefrigerantFilter(e.target.value)}
            className="app-input h-9 rounded-xl px-2.5 text-xs"
          >
            <option value="todos">Qualquer fluido</option>
            {refrigerants.map((ref) => (
              <option key={ref} value={ref}>
                {ref}
              </option>
            ))}
          </select>
        </div>
      </section>

      {/* Resultados */}
      {filtered.length === 0 ? (
        <div className="app-card rounded-2xl p-6 text-center space-y-2">
          <AlertTriangle className="mx-auto h-6 w-6 text-[#F97316]" />
          <p className="text-sm font-bold text-primary-theme">{UNAVAILABLE_SPEC_MESSAGE}</p>
          <p className="text-xs text-muted-theme">
            Nenhum registro correspondeu aos filtros combinados. Confirme o código completo na
            etiqueta lateral do equipamento e consulte o portal oficial do fabricante.
          </p>
        </div>
      ) : (
        <div className="space-y-3">
          {filtered.map((record) => {
            const approvedSpecs = getApprovedInstallationSpecs(record);
            return (
              <article key={record.id} className="app-card rounded-2xl p-4 space-y-3">
                <div className="flex flex-wrap items-start justify-between gap-2">
                  <div className="min-w-0">
                    <div className="flex flex-wrap items-center gap-1.5">
                      <span className="rounded-md bg-[#0EA5E9]/15 px-2 py-0.5 text-[10px] font-bold uppercase text-[#38BDF8]">
                        {record.fabricanteNome}
                      </span>
                      <span className="rounded-md border border-theme px-2 py-0.5 text-[10px] font-semibold text-secondary-theme">
                        {record.tecnologia}
                      </span>
                      <span
                        className={`rounded-md border px-2 py-0.5 text-[10px] font-semibold ${
                          approvedSpecs
                            ? 'border-[#22C55E]/40 bg-[#22C55E]/10 text-[#22C55E]'
                            : 'border-[#F97316]/40 bg-[#F97316]/10 text-[#FB923C]'
                        }`}
                      >
                        {record.statusRevisao}
                      </span>
                    </div>
                    <h3 className="mt-1.5 text-sm font-bold text-primary-theme">{record.linha}</h3>
                    <p className="text-xs text-secondary-theme">
                      UI: <span className="font-mono">{record.modeloEvaporadora}</span> · UE:{' '}
                      <span className="font-mono">{record.modeloCondensadora}</span>
                    </p>
                  </div>
                  {record.capacidadeBtu && (
                    <span className="rounded-lg border border-theme px-2.5 py-1 font-mono text-xs font-bold text-primary-theme">
                      {record.capacidadeBtu.toLocaleString('pt-BR')} BTU/h
                    </span>
                  )}
                </div>

                <div className="grid grid-cols-2 sm:grid-cols-3 gap-2 text-[11px] border-t border-theme pt-3">
                  <div>
                    <span className="block text-muted-theme">Tensão nominal</span>
                    <span className="font-semibold text-primary-theme">{record.tensaoNominal}</span>
                  </div>
                  <div>
                    <span className="block text-muted-theme">Fluido refrigerante</span>
                    <span className="font-semibold text-primary-theme">
                      {record.fluidoRefrigerante}
                    </span>
                  </div>
                  <div className="col-span-2 sm:col-span-1">
                    <span className="block text-muted-theme">Edição / Consulta</span>
                    <span className="font-semibold text-primary-theme">
                      {record.edicaoManual} · {record.dataConsulta}
                    </span>
                  </div>
                </div>

                {approvedSpecs ? (
                  <div className="rounded-xl border border-[#22C55E]/35 bg-[#22C55E]/5 p-3 space-y-2 text-xs">
                    <p className="font-bold text-[#22C55E]">Especificações aprovadas por especialista</p>
                    <div className="grid grid-cols-2 sm:grid-cols-3 gap-2">
                      <div>
                        <span className="block text-[10px] text-muted-theme">Linha de líquido</span>
                        <span className="font-mono font-semibold">{approvedSpecs.tubulacaoLiquido}</span>
                      </div>
                      <div>
                        <span className="block text-[10px] text-muted-theme">Linha de gás</span>
                        <span className="font-mono font-semibold">{approvedSpecs.tubulacaoGas}</span>
                      </div>
                      <div>
                        <span className="block text-[10px] text-muted-theme">Espessura</span>
                        <span className="font-mono font-semibold">{approvedSpecs.espessuraTubulacao}</span>
                      </div>
                      <div>
                        <span className="block text-[10px] text-muted-theme">Flangeamento</span>
                        <span>{approvedSpecs.requisitosFlangeamento}</span>
                      </div>
                      <div>
                        <span className="block text-[10px] text-muted-theme">Torque</span>
                        <span className="font-mono font-semibold">{approvedSpecs.torqueEspecificado}</span>
                      </div>
                      <div>
                        <span className="block text-[10px] text-muted-theme">Desnível máx.</span>
                        <span className="font-mono font-semibold">{approvedSpecs.limiteDesnivel}</span>
                      </div>
                    </div>
                    {onImportApprovedSpecToMaterials && (
                      <button
                        type="button"
                        onClick={() => onImportApprovedSpecToMaterials(record)}
                        className="mt-2 rounded-lg bg-[#22C55E] px-3 py-1.5 text-xs font-bold text-[#091D30]"
                      >
                        Usar na Lista de Materiais
                      </button>
                    )}
                  </div>
                ) : (
                  <div className="flex items-start gap-2 rounded-xl border border-[#F97316]/35 bg-[#F97316]/10 p-3 text-xs">
                    <FileText className="mt-0.5 h-4 w-4 shrink-0 text-[#F97316]" />
                    <div className="space-y-1">
                      <p className="font-bold text-primary-theme">{UNAVAILABLE_SPEC_MESSAGE}</p>
                      <p className="text-[11px] text-secondary-theme">
                        Seção de referência: {record.paginaReferencia}. Este registro ainda não
                        possui liberação técnica de especialista para exibir medidas, torque ou
                        requisitos elétricos.
                      </p>
                    </div>
                  </div>
                )}

                <div className="flex flex-wrap items-center justify-between gap-2 pt-1">
                  <span className="text-[10px] font-mono text-muted-theme">ID: {record.id}</span>
                  <a
                    href={record.manualUrl}
                    target="_blank"
                    rel="noreferrer"
                    className="inline-flex items-center gap-1.5 rounded-lg border border-[#0EA5E9]/40 bg-[#0EA5E9]/10 px-3 py-1.5 text-xs font-bold text-[#38BDF8] hover:bg-[#0EA5E9]/20 transition"
                  >
                    Abrir manual / portal oficial
                    <ExternalLink className="h-3.5 w-3.5" />
                  </a>
                </div>
              </article>
            );
          })}
        </div>
      )}
    </div>
  );
}
