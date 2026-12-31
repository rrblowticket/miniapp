export type ReminderUrgency = 'vencido' | 'proximo' | 'futuro';

export function addMonthsToIsoDate(isoDate: string, months: number): string {
  const base = new Date(`${isoDate}T12:00:00Z`);
  if (Number.isNaN(base.getTime())) {
    const fallback = new Date();
    fallback.setUTCMonth(fallback.getUTCMonth() + months);
    return fallback.toISOString().slice(0, 10);
  }
  base.setUTCMonth(base.getUTCMonth() + months);
  return base.toISOString().slice(0, 10);
}

export function classifyMaintenanceReminder(
  proximaDataIso: string,
  referenceDateIso: string = new Date().toISOString().slice(0, 10)
): { urgency: ReminderUrgency; diffDays: number } {
  const target = new Date(`${proximaDataIso}T00:00:00Z`).getTime();
  const ref = new Date(`${referenceDateIso}T00:00:00Z`).getTime();
  if (Number.isNaN(target) || Number.isNaN(ref)) {
    return { urgency: 'futuro', diffDays: 999 };
  }
  const diffDays = Math.round((target - ref) / (1000 * 60 * 60 * 24));
  if (diffDays < 0) return { urgency: 'vencido', diffDays };
  if (diffDays <= 30) return { urgency: 'proximo', diffDays };
  return { urgency: 'futuro', diffDays };
}

export function formatIsoDatePtBr(isoDate: string): string {
  if (!isoDate || !/^\d{4}-\d{2}-\d{2}/.test(isoDate)) return isoDate;
  const [y, m, d] = isoDate.slice(0, 10).split('-');
  return `${d}/${m}/${y}`;
}

export function buildDefaultMaintenanceMessage(params: {
  clienteNome: string;
  equipamentoResumo: string;
  ultimaManutencaoIso: string;
  proximaDataIso: string;
}): string {
  return `Olá ${params.clienteNome || 'tudo bem'}! Passando para lembrar sobre a manutenção preventiva do seu ar-condicionado (${params.equipamentoResumo || 'Split'}). A última revisão registrada foi em ${formatIsoDatePtBr(params.ultimaManutencaoIso)}, com retorno sugerido para ${formatIsoDatePtBr(params.proximaDataIso)}. Se desejar agendar uma visita, estou à disposição!`;
}
