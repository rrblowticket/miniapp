import { BookOpen, ExternalLink, Image as ImageIcon, Library } from 'lucide-react';
import { useState } from 'react';
import { TechnicalIllustration } from '../components/illustrations/TechnicalIllustration';
import { GLOSSARY_TERMS } from '../data/glossary';
import { MANUFACTURERS } from '../data/manufacturers';
import { OFFICIAL_REFERENCES } from '../data/references';
import type { IllustrationId } from '../types/knowledge';

const VISUAL_GUIDES: Array<{ id: IllustrationId; titulo: string }> = [
  { id: 'split-geral', titulo: 'Estrutura geral do sistema Split' },
  { id: 'evaporadora', titulo: 'Componentes da evaporadora' },
  { id: 'condensadora', titulo: 'Condensadora e área livre' },
  { id: 'fluxo-ar', titulo: 'Fluxo de ar e obstruções' },
  { id: 'drenagem', titulo: 'Drenagem e nivelamento' },
  { id: 'sensores', titulo: 'Sensores térmicos (conceito)' },
  { id: 'identificacao', titulo: 'Etiqueta técnica do equipamento' },
  { id: 'seguranca-nr', titulo: 'Segurança NR-10 e NR-35' },
];

export function LibraryPage() {
  const [section, setSection] = useState<'fontes' | 'guias' | 'glossario'>('fontes');

  return (
    <div className="animate-view space-y-4">
      <div>
        <h1 className="text-xl font-extrabold text-primary-theme">Biblioteca Técnica</h1>
        <p className="text-xs text-muted-theme mt-0.5">
          Fontes oficiais por fabricante, guias visuais originais e glossário de referência.
        </p>
      </div>

      <div className="grid grid-cols-3 gap-2">
        {[
          { id: 'fontes', label: 'Fontes', icon: Library },
          { id: 'guias', label: 'Guias visuais', icon: ImageIcon },
          { id: 'glossario', label: 'Glossário', icon: BookOpen },
        ].map(({ id, label, icon: Icon }) => (
          <button
            key={id}
            type="button"
            onClick={() => setSection(id as typeof section)}
            className={`flex min-h-[42px] items-center justify-center gap-1.5 rounded-xl border text-xs font-bold transition ${
              section === id
                ? 'border-[#0EA5E9] bg-[#0EA5E9] text-[#091D30]'
                : 'border-theme app-elevated text-secondary-theme'
            }`}
          >
            <Icon className="h-4 w-4" />
            {label}
          </button>
        ))}
      </div>

      {section === 'fontes' && (
        <div className="space-y-4">
          <section className="grid gap-3 sm:grid-cols-2">
            {MANUFACTURERS.map((m) => (
              <div key={m.id} className="app-card rounded-2xl p-4 space-y-2">
                <div className="flex items-center justify-between">
                  <h2 className="text-sm font-bold text-primary-theme">{m.nome}</h2>
                  <a
                    href={m.portalManuaisUrl}
                    target="_blank"
                    rel="noreferrer"
                    className="inline-flex items-center gap-1 text-xs font-semibold text-[#0EA5E9]"
                  >
                    Portal <ExternalLink className="h-3.5 w-3.5" />
                  </a>
                </div>
                <p className="text-[11px] text-secondary-theme">
                  Linhas: {m.linhasPrincipais.join(', ')}
                </p>
                <p className="text-[11px] text-amber-300/90">{m.observacaoEscopo}</p>
              </div>
            ))}
          </section>

          <section className="space-y-2">
            <h2 className="text-sm font-bold text-primary-theme">
              Registro completo de fontes ({OFFICIAL_REFERENCES.length})
            </h2>
            <div className="space-y-2">
              {OFFICIAL_REFERENCES.map((ref) => (
                <a
                  key={ref.id}
                  href={ref.url}
                  target="_blank"
                  rel="noreferrer"
                  className="app-card app-card-interactive flex items-start justify-between gap-3 rounded-xl p-3.5 text-xs transition"
                >
                  <div className="min-w-0">
                    <span className="text-[10px] font-bold uppercase tracking-wider text-[#38BDF8]">
                      {ref.tipo} · {ref.orgao}
                    </span>
                    <p className="mt-0.5 font-bold text-primary-theme">{ref.titulo}</p>
                    <p className="mt-0.5 text-[11px] text-muted-theme">
                      Versão: {ref.versao} · Consulta: {ref.dataConsulta}
                    </p>
                  </div>
                  <ExternalLink className="h-4 w-4 shrink-0 text-[#0EA5E9]" />
                </a>
              ))}
            </div>
          </section>
        </div>
      )}

      {section === 'guias' && (
        <div className="grid gap-4 md:grid-cols-2">
          {VISUAL_GUIDES.map((g) => (
            <div key={g.id} className="space-y-1.5">
              <h2 className="text-xs font-bold text-primary-theme">{g.titulo}</h2>
              <TechnicalIllustration id={g.id} title={g.titulo} />
            </div>
          ))}
        </div>
      )}

      {section === 'glossario' && (
        <div className="grid gap-2.5 sm:grid-cols-2">
          {GLOSSARY_TERMS.map((item) => (
            <article key={item.id} className="app-card rounded-xl p-4 space-y-1.5">
              <div className="flex items-center justify-between gap-2">
                <h2 className="text-sm font-bold text-primary-theme">{item.termo}</h2>
                {item.sigla && (
                  <span className="rounded-md bg-[#0EA5E9]/15 px-2 py-0.5 font-mono text-[10px] font-bold text-[#38BDF8]">
                    {item.sigla}
                  </span>
                )}
              </div>
              <p className="text-xs leading-relaxed text-secondary-theme">{item.definicao}</p>
              <span className="inline-block text-[10px] font-semibold uppercase tracking-wider text-muted-theme">
                {item.categoria}
              </span>
            </article>
          ))}
        </div>
      )}
    </div>
  );
}
