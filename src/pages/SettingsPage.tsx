import { Download, Moon, Share, Smartphone, Sun, Trash2, Type } from 'lucide-react';
import { APP_CONFIG } from '../config/app.config';
import { KNOWLEDGE_CARDS } from '../data/diagnostics';
import { ERROR_CODES } from '../data/error-codes';
import { exportJsonFile, type AppPersistState } from '../services/storage';
import type { FontScale, ThemeMode } from '../types/knowledge';

interface SettingsPageProps {
  theme: ThemeMode;
  fontScale: FontScale;
  state: AppPersistState;
  onChangeTheme: (theme: ThemeMode) => void;
  onChangeFontScale: (scale: FontScale) => void;
  onResetAllData: () => void;
}

export function SettingsPage({
  theme,
  fontScale,
  state,
  onChangeTheme,
  onChangeFontScale,
  onResetAllData,
}: SettingsPageProps) {
  return (
    <div className="animate-view space-y-5">
      <div>
        <h1 className="text-xl font-extrabold text-primary-theme">Configurações</h1>
        <p className="text-xs text-muted-theme mt-0.5">
          Aparência, instalação PWA, gerenciamento de dados e transparência da base.
        </p>
      </div>

      {/* Aparência */}
      <section className="app-card rounded-2xl p-4 space-y-4">
        <div className="space-y-2">
          <p className="text-sm font-bold text-primary-theme">Tema da interface</p>
          <div className="grid grid-cols-2 gap-2">
            <button
              id="settings-theme-dark"
              type="button"
              onClick={() => onChangeTheme('dark')}
              className={`flex h-11 items-center justify-center gap-2 rounded-xl border text-xs font-bold ${
                theme === 'dark'
                  ? 'border-[#0EA5E9] bg-[#0EA5E9]/15 text-[#38BDF8]'
                  : 'border-theme text-secondary-theme'
              }`}
            >
              <Moon className="h-4 w-4" /> Escuro (campo)
            </button>
            <button
              id="settings-theme-light"
              type="button"
              onClick={() => onChangeTheme('light')}
              className={`flex h-11 items-center justify-center gap-2 rounded-xl border text-xs font-bold ${
                theme === 'light'
                  ? 'border-[#0EA5E9] bg-[#0EA5E9]/15 text-[#0EA5E9]'
                  : 'border-theme text-secondary-theme'
              }`}
            >
              <Sun className="h-4 w-4" /> Claro (sol/dia)
            </button>
          </div>
        </div>

        <div className="space-y-2 border-t border-theme pt-3">
          <p className="inline-flex items-center gap-1.5 text-sm font-bold text-primary-theme">
            <Type className="h-4 w-4 text-[#0EA5E9]" />
            Tamanho da fonte
          </p>
          <div className="grid grid-cols-2 gap-2">
            <button
              type="button"
              onClick={() => onChangeFontScale('normal')}
              className={`h-10 rounded-xl border text-xs font-bold ${
                fontScale === 'normal'
                  ? 'border-[#0EA5E9] bg-[#0EA5E9]/15 text-[#38BDF8]'
                  : 'border-theme text-secondary-theme'
              }`}
            >
              Padrão (100%)
            </button>
            <button
              type="button"
              onClick={() => onChangeFontScale('large')}
              className={`h-10 rounded-xl border text-xs font-bold ${
                fontScale === 'large'
                  ? 'border-[#0EA5E9] bg-[#0EA5E9]/15 text-[#38BDF8]'
                  : 'border-theme text-secondary-theme'
              }`}
            >
              Ampliada (112%)
            </button>
          </div>
        </div>
      </section>

      {/* Instalação PWA */}
      <section className="app-card rounded-2xl p-4 space-y-3">
        <div className="flex items-center gap-2">
          <Smartphone className="h-5 w-5 text-[#0EA5E9]" />
          <h2 className="text-sm font-bold text-primary-theme">Instalar na tela inicial (PWA)</h2>
        </div>
        <div className="grid gap-2 sm:grid-cols-2 text-xs leading-relaxed text-secondary-theme">
          <div className="rounded-xl border border-theme p-3">
            <p className="font-bold text-[#22C55E] inline-flex items-center gap-1">
              <Download className="h-3.5 w-3.5" /> Android (Chrome)
            </p>
            <p className="mt-1">Menu ⋮ → <strong>Instalar app</strong> ou <strong>Adicionar à tela inicial</strong>.</p>
          </div>
          <div className="rounded-xl border border-theme p-3">
            <p className="font-bold text-[#38BDF8] inline-flex items-center gap-1">
              <Share className="h-3.5 w-3.5" /> iPhone (Safari)
            </p>
            <p className="mt-1">Toque em <strong>Compartilhar</strong> → <strong>Adicionar à Tela de Início</strong>.</p>
          </div>
        </div>
      </section>

      {/* Gerenciamento de dados */}
      <section className="app-card rounded-2xl p-4 space-y-3">
        <h2 className="text-sm font-bold text-primary-theme">Dados locais</h2>
        <div className="flex flex-wrap gap-2">
          <button
            type="button"
            onClick={() => exportJsonFile('backup-split-pro-v2.json', state)}
            className="inline-flex h-10 items-center gap-1.5 rounded-xl bg-[#0EA5E9] px-4 text-xs font-bold text-[#091D30]"
          >
            <Download className="h-4 w-4" /> Exportar backup JSON
          </button>
          <button
            type="button"
            onClick={onResetAllData}
            className="inline-flex h-10 items-center gap-1.5 rounded-xl border border-[#DC2626]/50 bg-[#DC2626]/10 px-4 text-xs font-bold text-red-400"
          >
            <Trash2 className="h-4 w-4" /> Limpar dados locais
          </button>
        </div>
      </section>

      {/* Versão e termos */}
      <section className="app-card rounded-2xl p-4 space-y-2 text-xs leading-relaxed text-secondary-theme">
        <p>
          <strong className="text-primary-theme">Produto:</strong> {APP_CONFIG.nome} v{APP_CONFIG.versaoApp}
        </p>
        <p>
          <strong className="text-primary-theme">Base de conhecimento:</strong> {APP_CONFIG.versaoBase} ({KNOWLEDGE_CARDS.length} fichas reais, {ERROR_CODES.length} códigos auditados)
        </p>
        <p>
          <strong className="text-primary-theme">Termos e responsabilidade:</strong> ferramenta de apoio documental para consulta em campo. Não substitui capacitação profissional, manual oficial do fabricante nem normas de segurança (NR-10 / NR-35 / ABNT NBR 5410). Nenhum registro possui aprovação técnica fictícia.
        </p>
      </section>
    </div>
  );
}
