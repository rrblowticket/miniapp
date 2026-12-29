import type { RiskLevel, ReviewStatus } from '../types/knowledge';
import { Lock, ShieldAlert, ShieldCheck, FileClock } from 'lucide-react';

export function RiskBadge({ level }: { level: RiskLevel }) {
  const styles: Record<RiskLevel, string> = {
    Alto: 'bg-[#DC2626]/15 text-red-400 border-[#DC2626]/40',
    Médio: 'bg-[#F59E0B]/15 text-amber-300 border-[#F59E0B]/40',
    Baixo: 'bg-[#22C55E]/15 text-emerald-400 border-[#22C55E]/40',
  };
  return (
    <span className={`inline-flex items-center gap-1 rounded-lg border px-2 py-0.5 text-[11px] font-semibold ${styles[level]}`}>
      <ShieldAlert className="h-3 w-3" />
      Risco {level}
    </span>
  );
}

export function ReviewStatusBadge({ status }: { status: ReviewStatus }) {
  const config: Record<ReviewStatus, { style: string; label: string; icon: typeof FileClock }> = {
    RASCUNHO: { style: 'bg-slate-500/15 text-slate-300 border-slate-500/30', label: 'Rascunho', icon: FileClock },
    DOCUMENTADO: { style: 'bg-[#0EA5E9]/15 text-[#38BDF8] border-[#0EA5E9]/35', label: 'Documentado', icon: ShieldCheck },
    'PENDENTE DE REVISÃO TÉCNICA': {
      style: 'bg-[#F59E0B]/15 text-amber-300 border-[#F59E0B]/40',
      label: 'Pendente de revisão',
      icon: FileClock,
    },
    'EM REVISÃO': {
      style: 'bg-sky-500/15 text-sky-300 border-sky-500/40',
      label: 'Em revisão',
      icon: FileClock,
    },
    'CORREÇÃO SOLICITADA': {
      style: 'bg-orange-500/15 text-orange-300 border-orange-500/40',
      label: 'Correção solicitada',
      icon: ShieldAlert,
    },
    REVISADO: { style: 'bg-indigo-500/15 text-indigo-300 border-indigo-500/35', label: 'Revisado', icon: ShieldCheck },
    'APROVADO PARA PUBLICAÇÃO': {
      style: 'bg-[#22C55E]/15 text-emerald-400 border-[#22C55E]/40',
      label: 'Aprovado',
      icon: ShieldCheck,
    },
    ARQUIVADO: { style: 'bg-slate-600/20 text-slate-400 border-slate-600/30', label: 'Arquivado', icon: Lock },
  };
  const { style, label, icon: Icon } = config[status];
  return (
    <span className={`inline-flex items-center gap-1 rounded-lg border px-2 py-0.5 text-[11px] font-semibold ${style}`}>
      <Icon className="h-3 w-3" />
      {label}
    </span>
  );
}

export function RestrictedBadge() {
  return (
    <span className="inline-flex items-center gap-1 rounded-lg border border-[#DC2626]/45 bg-[#DC2626]/15 px-2 py-0.5 text-[11px] font-bold text-red-300">
      <Lock className="h-3 w-3" />
      Restrito (revisão pendente)
    </span>
  );
}
