import { Briefcase, Download, Plus, Trash2, UserPlus, Wrench } from 'lucide-react';
import { useMemo, useState } from 'react';
import { exportJsonFile } from '../services/storage';
import {
  SERVICE_JOB_STATUSES,
  type CustomerEquipmentRecord,
  type CustomerRecord,
  type ServiceJobRecord,
  type ServiceJobStatus,
} from '../types/crm';
import type { MaterialListRecord } from '../types/materials';
import type { QuotationRecord } from '../types/quotation';
import { formatIsoDatePtBr } from '../utils/reminders';

interface ServiceJobsPageProps {
  customers: CustomerRecord[];
  equipments: CustomerEquipmentRecord[];
  serviceJobs: ServiceJobRecord[];
  quotations: QuotationRecord[];
  materialLists: MaterialListRecord[];
  onAddCustomer: (c: CustomerRecord) => void;
  onAddEquipment: (eq: CustomerEquipmentRecord) => void;
  onAddServiceJob: (job: ServiceJobRecord) => void;
  onUpdateJobStatus: (id: string, status: ServiceJobStatus) => void;
  onDeleteJob: (id: string) => void;
}

export function ServiceJobsPage({
  customers,
  equipments,
  serviceJobs,
  quotations,
  materialLists,
  onAddCustomer,
  onAddEquipment,
  onAddServiceJob,
  onUpdateJobStatus,
  onDeleteJob,
}: ServiceJobsPageProps) {
  const [statusFilter, setStatusFilter] = useState<'Todos' | ServiceJobStatus>('Todos');
  const [tab, setTab] = useState<'atendimentos' | 'clientes'>('atendimentos');

  // Novo cliente
  const [custName, setCustName] = useState('');
  const [custPhone, setCustPhone] = useState('');
  const [custAddress, setCustAddress] = useState('');

  // Novo equipamento
  const [eqCustomerId, setEqCustomerId] = useState('');
  const [eqBrand, setEqBrand] = useState('');
  const [eqModel, setEqModel] = useState('');
  const [eqBtu, setEqBtu] = useState('');
  const [eqRoom, setEqRoom] = useState('');

  // Novo atendimento
  const [jobCustomerId, setJobCustomerId] = useState('');
  const [jobClienteLivre, setJobClienteLivre] = useState('');
  const [jobEquipmentId, setJobEquipmentId] = useState('');
  const [jobEquipResumo, setJobEquipResumo] = useState('');
  const [jobType, setJobType] = useState('Instalação');
  const [jobDate, setJobDate] = useState(new Date().toISOString().slice(0, 10));
  const [jobStatus, setJobStatus] = useState<ServiceJobStatus>('Atendimento agendado');
  const [jobQuoteId, setJobQuoteId] = useState('');
  const [jobListId, setJobListId] = useState('');
  const [jobNotes, setJobNotes] = useState('');

  const filteredJobs = useMemo(() => {
    if (statusFilter === 'Todos') return serviceJobs;
    return serviceJobs.filter((j) => j.status === statusFilter);
  }, [serviceJobs, statusFilter]);

  const handleSaveCustomer = (e: React.FormEvent) => {
    e.preventDefault();
    if (!custName.trim()) return;
    onAddCustomer({
      id: `cli-${Date.now()}`,
      nome: custName.trim(),
      telefone: custPhone.trim(),
      endereco: custAddress.trim(),
      criadoEm: new Date().toISOString(),
    });
    setCustName('');
    setCustPhone('');
    setCustAddress('');
  };

  const handleSaveEquipment = (e: React.FormEvent) => {
    e.preventDefault();
    if (!eqCustomerId || (!eqBrand.trim() && !eqModel.trim())) return;
    onAddEquipment({
      id: `eq-${Date.now()}`,
      customerId: eqCustomerId,
      fabricante: eqBrand.trim() || 'Confirmar',
      modelo: eqModel.trim() || 'Confirmar etiqueta',
      capacidadeBtu: eqBtu.trim(),
      ambiente: eqRoom.trim() || 'Ambiente principal',
    });
    setEqBrand('');
    setEqModel('');
    setEqBtu('');
    setEqRoom('');
  };

  const handleSaveJob = (e: React.FormEvent) => {
    e.preventDefault();
    const customer = customers.find((c) => c.id === jobCustomerId);
    const equipment = equipments.find((eq) => eq.id === jobEquipmentId);
    const clienteNome = customer?.nome || jobClienteLivre.trim();
    if (!clienteNome) return;

    const nowIso = new Date().toISOString();
    onAddServiceJob({
      id: `job-${Date.now()}`,
      customerId: customer?.id,
      clienteNome,
      clienteTelefone: customer?.telefone,
      equipmentId: equipment?.id,
      equipamentoResumo: equipment
        ? `${equipment.fabricante} ${equipment.modelo} ${equipment.capacidadeBtu}`.trim()
        : jobEquipResumo.trim() || 'A confirmar',
      tipoServico: jobType,
      dataAgendadaIso: jobDate,
      status: jobStatus,
      quotationId: jobQuoteId || undefined,
      materialListId: jobListId || undefined,
      anotacoes: jobNotes.trim(),
      historico: [{ dataIso: nowIso, evento: `Atendimento criado (${jobStatus})` }],
      criadoEm: nowIso,
      atualizadoEm: nowIso,
    });

    setJobClienteLivre('');
    setJobEquipResumo('');
    setJobNotes('');
    setJobQuoteId('');
    setJobListId('');
  };

  return (
    <div className="animate-view space-y-4">
      <div className="flex flex-wrap items-start justify-between gap-2">
        <div>
          <h1 className="flex items-center gap-2 text-xl font-extrabold text-primary-theme">
            <Briefcase className="h-5 w-5 text-[#0EA5E9]" />
            Meus Atendimentos
          </h1>
          <p className="mt-0.5 text-xs text-muted-theme">
            Dados privados isolados exclusivamente na sua conta.
          </p>
        </div>
        {serviceJobs.length > 0 && (
          <button
            type="button"
            onClick={() => exportJsonFile('meus-atendimentos-central-split-pro.json', serviceJobs)}
            className="inline-flex items-center gap-1.5 rounded-xl border border-theme px-3 py-1.5 text-xs font-semibold text-[#38BDF8]"
          >
            <Download className="h-3.5 w-3.5" /> Exportar
          </button>
        )}
      </div>

      {/* Sub-abas */}
      <div className="flex gap-2">
        <button
          type="button"
          onClick={() => setTab('atendimentos')}
          className={`rounded-xl border px-3.5 py-2 text-xs font-bold ${
            tab === 'atendimentos'
              ? 'border-[#0EA5E9] bg-[#0EA5E9]/15 text-[#38BDF8]'
              : 'border-theme text-secondary-theme'
          }`}
        >
          Atendimentos ({serviceJobs.length})
        </button>
        <button
          type="button"
          onClick={() => setTab('clientes')}
          className={`rounded-xl border px-3.5 py-2 text-xs font-bold ${
            tab === 'clientes'
              ? 'border-[#0EA5E9] bg-[#0EA5E9]/15 text-[#38BDF8]'
              : 'border-theme text-secondary-theme'
          }`}
        >
          Clientes & Equipamentos ({customers.length}/{equipments.length})
        </button>
      </div>

      {tab === 'clientes' ? (
        <div className="space-y-4">
          <form onSubmit={handleSaveCustomer} className="app-card rounded-2xl p-4 space-y-2.5">
            <h2 className="flex items-center gap-1.5 text-sm font-bold text-primary-theme">
              <UserPlus className="h-4 w-4 text-[#0EA5E9]" /> Novo cliente
            </h2>
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-2">
              <input
                type="text"
                value={custName}
                onChange={(e) => setCustName(e.target.value)}
                placeholder="Nome do cliente"
                className="app-input h-9 rounded-xl px-3 text-xs"
              />
              <input
                type="tel"
                value={custPhone}
                onChange={(e) => setCustPhone(e.target.value)}
                placeholder="WhatsApp / telefone"
                className="app-input h-9 rounded-xl px-3 text-xs"
              />
              <input
                type="text"
                value={custAddress}
                onChange={(e) => setCustAddress(e.target.value)}
                placeholder="Bairro / endereço"
                className="app-input h-9 rounded-xl px-3 text-xs"
              />
            </div>
            <button
              type="submit"
              className="inline-flex h-9 items-center gap-1.5 rounded-xl bg-[#0EA5E9] px-4 text-xs font-bold text-[#091D30]"
            >
              <Plus className="h-3.5 w-3.5" /> Cadastrar cliente
            </button>
          </form>

          <form onSubmit={handleSaveEquipment} className="app-card rounded-2xl p-4 space-y-2.5">
            <h2 className="flex items-center gap-1.5 text-sm font-bold text-primary-theme">
              <Wrench className="h-4 w-4 text-[#22C55E]" /> Vincular equipamento ao cliente
            </h2>
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-2">
              <select
                aria-label="Cliente do equipamento"
                value={eqCustomerId}
                onChange={(e) => setEqCustomerId(e.target.value)}
                className="app-input h-9 rounded-xl px-2.5 text-xs"
              >
                <option value="">Selecione o cliente...</option>
                {customers.map((c) => (
                  <option key={c.id} value={c.id}>
                    {c.nome}
                  </option>
                ))}
              </select>
              <input
                type="text"
                value={eqBrand}
                onChange={(e) => setEqBrand(e.target.value)}
                placeholder="Fabricante (LG, Midea...)"
                className="app-input h-9 rounded-xl px-3 text-xs"
              />
              <input
                type="text"
                value={eqModel}
                onChange={(e) => setEqModel(e.target.value)}
                placeholder="Modelo exato (etiqueta)"
                className="app-input h-9 rounded-xl px-3 text-xs"
              />
              <input
                type="text"
                value={eqBtu}
                onChange={(e) => setEqBtu(e.target.value)}
                placeholder="Capacidade (ex.: 12.000 BTU)"
                className="app-input h-9 rounded-xl px-3 text-xs"
              />
              <input
                type="text"
                value={eqRoom}
                onChange={(e) => setEqRoom(e.target.value)}
                placeholder="Ambiente (Quarto, Sala...)"
                className="app-input h-9 rounded-xl px-3 text-xs sm:col-span-2"
              />
            </div>
            <button
              type="submit"
              disabled={!eqCustomerId}
              className="inline-flex h-9 items-center gap-1.5 rounded-xl bg-[#22C55E] px-4 text-xs font-bold text-[#091D30] disabled:opacity-40"
            >
              <Plus className="h-3.5 w-3.5" /> Cadastrar equipamento
            </button>
          </form>

          {customers.length > 0 && (
            <div className="space-y-2">
              {customers.map((c) => {
                const eqs = equipments.filter((eq) => eq.customerId === c.id);
                return (
                  <div key={c.id} className="app-card rounded-xl p-3.5 text-xs space-y-1">
                    <p className="font-bold text-primary-theme">
                      {c.nome} {c.telefone && <span className="font-mono text-muted-theme">· {c.telefone}</span>}
                    </p>
                    {c.endereco && <p className="text-muted-theme">{c.endereco}</p>}
                    {eqs.length > 0 && (
                      <ul className="mt-1 space-y-0.5 text-[11px] text-secondary-theme list-disc pl-4">
                        {eqs.map((eq) => (
                          <li key={eq.id}>
                            {eq.fabricante} {eq.modelo} {eq.capacidadeBtu} ({eq.ambiente})
                          </li>
                        ))}
                      </ul>
                    )}
                  </div>
                );
              })}
            </div>
          )}
        </div>
      ) : (
        <div className="space-y-4">
          <form onSubmit={handleSaveJob} className="app-card rounded-2xl p-4 space-y-2.5">
            <h2 className="text-sm font-bold text-primary-theme">Registrar novo atendimento</h2>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
              <select
                aria-label="Selecionar cliente cadastrado"
                value={jobCustomerId}
                onChange={(e) => setJobCustomerId(e.target.value)}
                className="app-input h-9 rounded-xl px-2.5 text-xs"
              >
                <option value="">Cliente cadastrado (opcional)...</option>
                {customers.map((c) => (
                  <option key={c.id} value={c.id}>
                    {c.nome}
                  </option>
                ))}
              </select>
              {!jobCustomerId && (
                <input
                  type="text"
                  value={jobClienteLivre}
                  onChange={(e) => setJobClienteLivre(e.target.value)}
                  placeholder="Ou digite o nome do cliente"
                  className="app-input h-9 rounded-xl px-3 text-xs"
                />
              )}
              <select
                aria-label="Selecionar equipamento cadastrado"
                value={jobEquipmentId}
                onChange={(e) => setJobEquipmentId(e.target.value)}
                className="app-input h-9 rounded-xl px-2.5 text-xs"
              >
                <option value="">Equipamento (opcional)...</option>
                {equipments.map((eq) => (
                  <option key={eq.id} value={eq.id}>
                    {eq.fabricante} {eq.modelo} ({eq.ambiente})
                  </option>
                ))}
              </select>
              {!jobEquipmentId && (
                <input
                  type="text"
                  value={jobEquipResumo}
                  onChange={(e) => setJobEquipResumo(e.target.value)}
                  placeholder="Equipamento (marca/modelo)"
                  className="app-input h-9 rounded-xl px-3 text-xs"
                />
              )}
              <input
                type="text"
                value={jobType}
                onChange={(e) => setJobType(e.target.value)}
                placeholder="Tipo de serviço"
                className="app-input h-9 rounded-xl px-3 text-xs"
              />
              <input
                type="date"
                value={jobDate}
                onChange={(e) => setJobDate(e.target.value)}
                aria-label="Data do atendimento"
                className="app-input h-9 rounded-xl px-3 text-xs"
              />
              <select
                aria-label="Status inicial"
                value={jobStatus}
                onChange={(e) => setJobStatus(e.target.value as ServiceJobStatus)}
                className="app-input h-9 rounded-xl px-2.5 text-xs"
              >
                {SERVICE_JOB_STATUSES.map((st) => (
                  <option key={st} value={st}>
                    {st}
                  </option>
                ))}
              </select>
              <select
                aria-label="Vincular orçamento"
                value={jobQuoteId}
                onChange={(e) => setJobQuoteId(e.target.value)}
                className="app-input h-9 rounded-xl px-2.5 text-xs"
              >
                <option value="">Vincular orçamento (opcional)</option>
                {quotations.map((q) => (
                  <option key={q.id} value={q.id}>
                    {q.numero} — {q.clienteNome}
                  </option>
                ))}
              </select>
              <select
                aria-label="Vincular lista de materiais"
                value={jobListId}
                onChange={(e) => setJobListId(e.target.value)}
                className="app-input h-9 rounded-xl px-2.5 text-xs sm:col-span-2"
              >
                <option value="">Vincular lista de materiais (opcional)</option>
                {materialLists.map((l) => (
                  <option key={l.id} value={l.id}>
                    {l.clienteOuServico} ({l.itens.length} itens)
                  </option>
                ))}
              </select>
              <textarea
                rows={2}
                value={jobNotes}
                onChange={(e) => setJobNotes(e.target.value)}
                placeholder="Anotações e observações técnicas do atendimento"
                className="app-input rounded-xl p-2.5 text-xs sm:col-span-2"
              />
            </div>
            <button
              type="submit"
              className="flex h-10 w-full items-center justify-center gap-1.5 rounded-xl bg-[#0EA5E9] text-xs font-bold text-[#091D30]"
            >
              <Plus className="h-4 w-4" /> Salvar atendimento
            </button>
          </form>

          {/* Filtros dos 5 status */}
          <div className="no-scrollbar -mx-4 flex gap-1.5 overflow-x-auto px-4 pb-1 sm:mx-0 sm:flex-wrap sm:px-0">
            {(['Todos', ...SERVICE_JOB_STATUSES] as const).map((st) => (
              <button
                key={st}
                type="button"
                onClick={() => setStatusFilter(st)}
                className={`min-h-[34px] shrink-0 rounded-full border px-3 py-1 text-[11px] font-semibold ${
                  statusFilter === st
                    ? 'border-[#0EA5E9] bg-[#0EA5E9] text-[#091D30]'
                    : 'border-theme app-elevated text-secondary-theme'
                }`}
              >
                {st}
              </button>
            ))}
          </div>

          {filteredJobs.length === 0 ? (
            <p className="app-card rounded-xl p-5 text-center text-xs text-muted-theme">
              Nenhum atendimento encontrado para este filtro.
            </p>
          ) : (
            <div className="space-y-2.5">
              {filteredJobs.map((job) => (
                <article key={job.id} className="app-card rounded-xl p-3.5 text-xs space-y-2">
                  <div className="flex flex-wrap items-start justify-between gap-2">
                    <div className="min-w-0">
                      <p className="font-bold text-primary-theme">
                        {job.clienteNome} · {formatIsoDatePtBr(job.dataAgendadaIso)}
                      </p>
                      <p className="text-secondary-theme">
                        {job.tipoServico} — {job.equipamentoResumo}
                      </p>
                      {job.anotacoes && <p className="mt-1 text-muted-theme">{job.anotacoes}</p>}
                    </div>
                    <div className="flex items-center gap-1.5">
                      <select
                        aria-label={`Status do atendimento de ${job.clienteNome}`}
                        value={job.status}
                        onChange={(e) =>
                          onUpdateJobStatus(job.id, e.target.value as ServiceJobStatus)
                        }
                        className="app-input h-8 rounded-lg px-2 text-[11px]"
                      >
                        {SERVICE_JOB_STATUSES.map((st) => (
                          <option key={st} value={st}>
                            {st}
                          </option>
                        ))}
                      </select>
                      <button
                        type="button"
                        onClick={() => onDeleteJob(job.id)}
                        aria-label={`Excluir atendimento de ${job.clienteNome}`}
                        className="flex h-8 w-8 items-center justify-center rounded-lg border border-theme text-muted-theme hover:text-red-400"
                      >
                        <Trash2 className="h-3.5 w-3.5" />
                      </button>
                    </div>
                  </div>
                  <p className="text-[10px] text-muted-theme border-t border-theme pt-1.5">
                    Histórico: {job.historico[0]?.evento ?? 'Registrado'}
                  </p>
                </article>
              ))}
            </div>
          )}
        </div>
      )}
    </div>
  );
}
