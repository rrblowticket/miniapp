import { AlertTriangle, CalendarClock, CheckCircle2, Plus, Share2, Trash2 } from 'lucide-react';
import { useMemo, useState } from 'react';
import type {
  CustomerEquipmentRecord,
  CustomerRecord,
  MaintenanceReminderRecord,
} from '../types/crm';
import { buildManualWhatsAppUrl } from '../utils/printPdf';
import {
  addMonthsToIsoDate,
  buildDefaultMaintenanceMessage,
  classifyMaintenanceReminder,
  formatIsoDatePtBr,
} from '../utils/reminders';

interface ScheduledReturnPageProps {
  customers: CustomerRecord[];
  equipments: CustomerEquipmentRecord[];
  reminders: MaintenanceReminderRecord[];
  onAddReminder: (reminder: MaintenanceReminderRecord) => void;
  onUpdateReminderMessage: (id: string, message: string) => void;
  onToggleCompleteReminder: (id: string) => void;
  onDeleteReminder: (id: string) => void;
}

export function ScheduledReturnPage({
  customers,
  equipments,
  reminders,
  onAddReminder,
  onUpdateReminderMessage,
  onToggleCompleteReminder,
  onDeleteReminder,
}: ScheduledReturnPageProps) {
  const todayIso = new Date().toISOString().slice(0, 10);
  const [selectedEquipmentId, setSelectedEquipmentId] = useState('');
  const [manualCliente, setManualCliente] = useState('');
  const [manualPhone, setManualPhone] = useState('');
  const [manualEquip, setManualEquip] = useState('');
  const [ultimaData, setUltimaData] = useState(todayIso);
  const [proximaData, setProximaData] = useState(addMonthsToIsoDate(todayIso, 6));
  const [mensagem, setMensagem] = useState('');

  const handleSave = (e: React.FormEvent) => {
    e.preventDefault();
    const eq = equipments.find((item) => item.id === selectedEquipmentId);
    const cust = eq ? customers.find((c) => c.id === eq.customerId) : undefined;
    const clienteNome = cust?.nome || manualCliente.trim();
    const equipResumo = eq
      ? `${eq.fabricante} ${eq.modelo} (${eq.ambiente})`.trim()
      : manualEquip.trim() || 'Ar-condicionado Split';
    if (!clienteNome) return;

    const finalMsg =
      mensagem.trim() ||
      buildDefaultMaintenanceMessage({
        clienteNome,
        equipamentoResumo: equipResumo,
        ultimaManutencaoIso: ultimaData,
        proximaDataIso: proximaData,
      });

    onAddReminder({
      id: `rem-${Date.now()}`,
      equipmentId: eq?.id ?? `manual-${Date.now()}`,
      clienteNome,
      clienteTelefone: cust?.telefone || manualPhone.trim() || undefined,
      equipamentoResumo: equipResumo,
      ultimaManutencaoIso: ultimaData,
      proximaDataIso: proximaData,
      mensagemAcompanhamento: finalMsg,
      criadoEm: new Date().toISOString(),
    });

    setManualCliente('');
    setManualPhone('');
    setManualEquip('');
    setMensagem('');
  };

  const classified = useMemo(() => {
    const vencidos: Array<MaintenanceReminderRecord & { diffDays: number }> = [];
    const futuros: Array<MaintenanceReminderRecord & { diffDays: number; urgency: 'proximo' | 'futuro' }> = [];
    for (const r of reminders) {
      if (r.concluidoEm) continue;
      const cls = classifyMaintenanceReminder(r.proximaDataIso, todayIso);
      if (cls.urgency === 'vencido') {
        vencidos.push({ ...r, diffDays: cls.diffDays });
      } else {
        futuros.push({ ...r, diffDays: cls.diffDays, urgency: cls.urgency });
      }
    }
    vencidos.sort((a, b) => a.proximaDataIso.localeCompare(b.proximaDataIso));
    futuros.sort((a, b) => a.proximaDataIso.localeCompare(b.proximaDataIso));
    return { vencidos, futuros };
  }, [reminders, todayIso]);

  return (
    <div className="animate-view space-y-4">
      <div>
        <h1 className="flex items-center gap-2 text-xl font-extrabold text-primary-theme">
          <CalendarClock className="h-5 w-5 text-[#F97316]" />
          Volta Programada
        </h1>
        <p className="mt-0.5 text-xs text-muted-theme">
          Acompanhe manutenções futuras e vencidas. O envio pelo WhatsApp é sempre manual e sob seu
          controle.
        </p>
      </div>

      {/* Formulário */}
      <form onSubmit={handleSave} className="app-card rounded-2xl p-4 space-y-3">
        <h2 className="text-sm font-bold text-primary-theme">Agendar lembrete de manutenção</h2>
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
          <select
            aria-label="Selecionar equipamento cadastrado"
            value={selectedEquipmentId}
            onChange={(e) => setSelectedEquipmentId(e.target.value)}
            className="app-input h-9 rounded-xl px-2.5 text-xs sm:col-span-2"
          >
            <option value="">Selecionar equipamento cadastrado (ou preencher abaixo)</option>
            {equipments.map((eq) => {
              const cust = customers.find((c) => c.id === eq.customerId);
              return (
                <option key={eq.id} value={eq.id}>
                  {cust ? `${cust.nome} — ` : ''}
                  {eq.fabricante} {eq.modelo} ({eq.ambiente})
                </option>
              );
            })}
          </select>

          {!selectedEquipmentId && (
            <>
              <input
                type="text"
                value={manualCliente}
                onChange={(e) => setManualCliente(e.target.value)}
                placeholder="Nome do cliente"
                className="app-input h-9 rounded-xl px-3 text-xs"
              />
              <input
                type="tel"
                value={manualPhone}
                onChange={(e) => setManualPhone(e.target.value)}
                placeholder="WhatsApp (opcional)"
                className="app-input h-9 rounded-xl px-3 text-xs"
              />
              <input
                type="text"
                value={manualEquip}
                onChange={(e) => setManualEquip(e.target.value)}
                placeholder="Equipamento (marca/modelo/ambiente)"
                className="app-input h-9 rounded-xl px-3 text-xs sm:col-span-2"
              />
            </>
          )}

          <div>
            <label className="text-[10px] text-muted-theme block">Última manutenção</label>
            <input
              type="date"
              value={ultimaData}
              onChange={(e) => setUltimaData(e.target.value)}
              className="app-input h-9 w-full rounded-xl px-3 text-xs"
            />
          </div>
          <div>
            <label className="text-[10px] text-muted-theme block">Próxima data sugerida</label>
            <input
              type="date"
              value={proximaData}
              onChange={(e) => setProximaData(e.target.value)}
              className="app-input h-9 w-full rounded-xl px-3 text-xs"
            />
          </div>
        </div>

        <div className="flex flex-wrap gap-1.5">
          {[3, 6, 12].map((m) => (
            <button
              key={m}
              type="button"
              onClick={() => setProximaData(addMonthsToIsoDate(ultimaData, m))}
              className="rounded-lg border border-theme px-2.5 py-1 text-[11px] font-semibold text-[#38BDF8]"
            >
              +{m} meses
            </button>
          ))}
        </div>

        <textarea
          rows={2}
          value={mensagem}
          onChange={(e) => setMensagem(e.target.value)}
          placeholder="Mensagem editável de acompanhamento (deixe em branco para gerar modelo padrão)"
          className="app-input w-full rounded-xl p-2.5 text-xs"
        />

        <button
          type="submit"
          className="flex h-10 w-full items-center justify-center gap-1.5 rounded-xl bg-[#0EA5E9] text-xs font-bold text-[#091D30]"
        >
          <Plus className="h-4 w-4" /> Salvar lembrete
        </button>
      </form>

      {/* Vencidos */}
      {classified.vencidos.length > 0 && (
        <section className="space-y-2.5">
          <h2 className="flex items-center gap-1.5 text-sm font-bold text-[#FB923C]">
            <AlertTriangle className="h-4 w-4" />
            Lembretes vencidos ({classified.vencidos.length})
          </h2>
          {classified.vencidos.map((item) => (
            <article
              key={item.id}
              className="rounded-2xl border border-[#F97316]/45 bg-[#F97316]/10 p-3.5 text-xs space-y-2"
            >
              <div className="flex items-start justify-between gap-2">
                <div>
                  <p className="font-bold text-primary-theme">{item.clienteNome}</p>
                  <p className="text-secondary-theme">{item.equipamentoResumo}</p>
                  <p className="text-[11px] font-semibold text-[#FB923C]">
                    Previsto para {formatIsoDatePtBr(item.proximaDataIso)} (vencido há{' '}
                    {Math.abs(item.diffDays)} dia(s))
                  </p>
                </div>
                <div className="flex gap-1.5">
                  <button
                    type="button"
                    onClick={() => onToggleCompleteReminder(item.id)}
                    aria-label="Marcar como realizado"
                    className="flex h-8 w-8 items-center justify-center rounded-lg border border-[#22C55E]/40 text-[#22C55E]"
                  >
                    <CheckCircle2 className="h-4 w-4" />
                  </button>
                  <button
                    type="button"
                    onClick={() => onDeleteReminder(item.id)}
                    aria-label="Excluir lembrete"
                    className="flex h-8 w-8 items-center justify-center rounded-lg border border-theme text-muted-theme hover:text-red-400"
                  >
                    <Trash2 className="h-3.5 w-3.5" />
                  </button>
                </div>
              </div>
              <textarea
                rows={2}
                value={item.mensagemAcompanhamento}
                onChange={(e) => onUpdateReminderMessage(item.id, e.target.value)}
                aria-label={`Mensagem para ${item.clienteNome}`}
                className="app-input w-full rounded-xl p-2 text-[11px]"
              />
              <a
                href={buildManualWhatsAppUrl(item.clienteTelefone, item.mensagemAcompanhamento)}
                target="_blank"
                rel="noreferrer"
                className="inline-flex items-center gap-1.5 rounded-lg bg-[#22C55E] px-3 py-1.5 text-xs font-bold text-[#091D30]"
              >
                <Share2 className="h-3.5 w-3.5" /> Abrir WhatsApp manualmente
              </a>
            </article>
          ))}
        </section>
      )}

      {/* Futuros */}
      <section className="space-y-2.5">
        <h2 className="text-sm font-bold text-primary-theme">
          Atendimentos futuros ({classified.futuros.length})
        </h2>
        {classified.futuros.length === 0 ? (
          <p className="app-card rounded-xl p-5 text-center text-xs text-muted-theme">
            Nenhum lembrete futuro cadastrado ainda.
          </p>
        ) : (
          classified.futuros.map((item) => (
            <article key={item.id} className="app-card rounded-2xl p-3.5 text-xs space-y-2">
              <div className="flex items-start justify-between gap-2">
                <div>
                  <p className="font-bold text-primary-theme">{item.clienteNome}</p>
                  <p className="text-secondary-theme">{item.equipamentoResumo}</p>
                  <p className="text-[11px] text-[#38BDF8]">
                    Próxima revisão: {formatIsoDatePtBr(item.proximaDataIso)} (em {item.diffDays}{' '}
                    dia(s))
                  </p>
                </div>
                <div className="flex gap-1.5">
                  <button
                    type="button"
                    onClick={() => onToggleCompleteReminder(item.id)}
                    aria-label="Concluir lembrete"
                    className="flex h-8 w-8 items-center justify-center rounded-lg border border-theme text-[#22C55E]"
                  >
                    <CheckCircle2 className="h-4 w-4" />
                  </button>
                  <button
                    type="button"
                    onClick={() => onDeleteReminder(item.id)}
                    aria-label="Excluir lembrete"
                    className="flex h-8 w-8 items-center justify-center rounded-lg border border-theme text-muted-theme hover:text-red-400"
                  >
                    <Trash2 className="h-3.5 w-3.5" />
                  </button>
                </div>
              </div>
              <textarea
                rows={2}
                value={item.mensagemAcompanhamento}
                onChange={(e) => onUpdateReminderMessage(item.id, e.target.value)}
                aria-label={`Mensagem para ${item.clienteNome}`}
                className="app-input w-full rounded-xl p-2 text-[11px]"
              />
              <a
                href={buildManualWhatsAppUrl(item.clienteTelefone, item.mensagemAcompanhamento)}
                target="_blank"
                rel="noreferrer"
                className="inline-flex items-center gap-1.5 rounded-lg border border-[#22C55E]/40 bg-[#22C55E]/10 px-3 py-1.5 text-xs font-bold text-[#22C55E]"
              >
                <Share2 className="h-3.5 w-3.5" /> Abrir WhatsApp manualmente
              </a>
            </article>
          ))
        )}
      </section>

      <p className="text-[10px] text-muted-theme">
        Nota: QR Code, etiquetas, automações e notificações avançadas ficam previstos para versão
        futura (P2). Nenhum disparo automático é realizado.
      </p>
    </div>
  );
}
