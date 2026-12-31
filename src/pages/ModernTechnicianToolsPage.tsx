import { Briefcase, CheckCircle2, Circle, Lock, LogOut, ShieldCheck, Wrench } from 'lucide-react';
import { useState } from 'react';
import { useAuthAccess } from '../context/AuthAccessContext';

interface ToolKitGroup {
  id: string;
  titulo: string;
  itens: string[];
}

const TOOLKIT_GROUPS: ToolKitGroup[] = [
  {
    id: 'kit-inspecao',
    titulo: 'Inspeção visual e registro de campo',
    itens: [
      'Lanterna LED recarregável para áreas internas e etiqueta técnica.',
      'Celular/câmera com bateria suficiente para registrar etiqueta e estado inicial.',
      'Trena metálica ou a laser para conferência de espaço e distâncias do manual.',
      'Nível de bolha (verificação de alinhamento visual da evaporadora).',
      'Termômetro digital ou infravermelho para acompanhamento qualitativo de conforto.',
    ],
  },
  {
    id: 'kit-seguranca',
    titulo: 'Equipamentos de proteção e triagem (NR-10 / NR-35)',
    itens: [
      'Luvas de proteção compatíveis com o risco mecânico ou elétrico identificado.',
      'Óculos de segurança e calçado adequado para ambiente técnico.',
      'Detector de tensão confiável para conferência preliminar antes de intervenção.',
      'Itens de proteção coletiva/individual exigidos quando houver risco de altura (NR-35).',
    ],
  },
  {
    id: 'kit-organizacao',
    titulo: 'Organização de maleta e atendimento profissional',
    itens: [
      'Maleta compartimentada separando ferramentas manuais, medição e consumíveis.',
      'Panos limpos, lona de proteção e saco de descarte para preservar o ambiente do cliente.',
      'Etiquetas de identificação para registros internos de equipamento e manutenção.',
      'Ficha/relatório digital preparado antes da chegada para registro organizado.',
    ],
  },
];

interface ModernTechnicianToolsPageProps {
  standalone?: boolean;
}

export function ModernTechnicianToolsPage({ standalone = false }: ModernTechnicianToolsPageProps) {
  const { hasOrderBumpAccess, email, signOut } = useAuthAccess();
  const [checked, setChecked] = useState<string[]>([]);

  const toggle = (key: string) => {
    setChecked((prev) => (prev.includes(key) ? prev.filter((k) => k !== key) : [...prev, key]));
  };

  if (!hasOrderBumpAccess) {
    return (
      <div className="app-card rounded-2xl p-6 text-center space-y-3">
        <Lock className="mx-auto h-8 w-8 text-[#F97316]" />
        <h1 className="text-lg font-extrabold text-primary-theme">
          Ferramentas do Técnico Moderno (Licença Independente)
        </h1>
        <p className="text-xs text-secondary-theme leading-relaxed">
          Este módulo corresponde ao Order Bump independente{' '}
          <strong>Ferramentas do Técnico Moderno</strong>. Ele não está incluído automaticamente no
          Plano Completo e exige licença específica (<code>ferramentas_tecnico_moderno</code>).
        </p>
      </div>
    );
  }

  const content = (
    <div className="animate-view space-y-4">
      <div className="flex flex-wrap items-start justify-between gap-2">
        <div>
          <span className="inline-flex items-center gap-1 rounded-full bg-[#22C55E]/15 border border-[#22C55E]/35 px-2.5 py-0.5 text-[10px] font-bold text-[#22C55E]">
            <Wrench className="h-3 w-3" /> Order Bump Licenciado
          </span>
          <h1 className="mt-1.5 text-xl font-extrabold text-primary-theme">
            Ferramentas do Técnico Moderno
          </h1>
          <p className="mt-0.5 text-xs text-muted-theme">
            Guia prático de organização de ferramental, maleta, inspeção não invasiva e apresentação
            profissional.
          </p>
        </div>
        {standalone && (
          <button
            type="button"
            onClick={() => void signOut()}
            className="inline-flex h-9 items-center gap-1.5 rounded-xl border border-theme px-3 text-xs font-semibold text-secondary-theme"
          >
            <LogOut className="h-3.5 w-3.5" /> Sair
          </button>
        )}
      </div>

      {standalone && (
        <div className="rounded-xl border border-[#0EA5E9]/35 bg-[#0EA5E9]/10 p-3 text-xs text-secondary-theme">
          <strong className="text-[#38BDF8]">Licença independente ativa</strong> para{' '}
          <span className="font-mono">{email}</span>. Os demais módulos da Central Split Pro fazem
          parte do Plano Completo.
        </div>
      )}

      <div className="grid gap-3">
        {TOOLKIT_GROUPS.map((group) => (
          <section key={group.id} className="app-card rounded-2xl p-4 space-y-2.5">
            <h2 className="flex items-center gap-2 text-sm font-bold text-primary-theme">
              {group.id === 'kit-seguranca' ? (
                <ShieldCheck className="h-4 w-4 text-[#F97316]" />
              ) : (
                <Briefcase className="h-4 w-4 text-[#0EA5E9]" />
              )}
              {group.titulo}
            </h2>
            <ul className="space-y-1.5">
              {group.itens.map((texto, idx) => {
                const key = `${group.id}-${idx}`;
                const done = checked.includes(key);
                return (
                  <li key={key}>
                    <button
                      type="button"
                      onClick={() => toggle(key)}
                      className={`flex w-full items-start gap-2.5 rounded-xl border px-3 py-2.5 text-left text-xs transition ${
                        done
                          ? 'border-[#22C55E]/40 bg-[#22C55E]/10 text-primary-theme'
                          : 'border-theme text-secondary-theme hover:border-[#0EA5E9]/40'
                      }`}
                    >
                      {done ? (
                        <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-[#22C55E]" />
                      ) : (
                        <Circle className="mt-0.5 h-4 w-4 shrink-0 text-muted-theme" />
                      )}
                      <span className={done ? 'line-through opacity-80' : ''}>{texto}</span>
                    </button>
                  </li>
                );
              })}
            </ul>
          </section>
        ))}
      </div>

      <p className="text-[11px] text-muted-theme">
        Aviso: o material definitivo do guia Ferramentas do Técnico Moderno será disponibilizado
        após revisão editorial final. Nenhum parâmetro invasivo ou valor universal é prescrito
        nesta ferramenta.
      </p>
    </div>
  );

  if (standalone) {
    return (
      <div className="min-h-screen app-surface px-4 py-6">
        <div className="mx-auto max-w-2xl">{content}</div>
      </div>
    );
  }
  return content;
}
