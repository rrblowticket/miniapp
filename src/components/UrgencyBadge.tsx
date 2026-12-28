import type { UrgencyLevel } from '../types';

interface UrgencyBadgeProps {
  level: UrgencyLevel;
  prefix?: string;
}

const STYLES: Record<UrgencyLevel, string> = {
  Alta: 'bg-red-500/15 text-red-400 border-red-500/30',
  Média: 'bg-amber-500/15 text-amber-300 border-amber-500/30',
  Baixa: 'bg-[#10B981]/15 text-[#10B981] border-[#10B981]/30',
};

export function UrgencyBadge({ level, prefix = 'Urgência' }: UrgencyBadgeProps) {
  return (
    <span
      className={`inline-flex items-center rounded-lg border px-2 py-0.5 text-[11px] font-semibold tracking-wide ${STYLES[level]}`}
    >
      {prefix ? `${prefix}: ${level}` : level}
    </span>
  );
}
