import { useRef, useState } from 'react';
import {
  CheckCircle2,
  Download,
  Moon,
  Share,
  Smartphone,
  Sun,
  Trash2,
  Type,
  Upload,
} from 'lucide-react';
import { APP_CONFIG } from '../config/app.config';
import { usePwaInstall } from '../hooks/usePwaInstall';
import {
  exportJsonFile,
  validateBackupPayload,
  type AppPersistState,
} from '../services/storage';
import type { FontScale, ThemeMode } from '../types/knowledge';

interface SettingsPageProps {
  theme: ThemeMode;
  fontScale: FontScale;
  state: AppPersistState;
  onChangeTheme: (theme: ThemeMode) => void;
  onChangeFontScale: (scale: FontScale) => void;
  onRestoreBackup: (restored: AppPersistState) => void;
  onResetAllData: () => void;
}

export function SettingsPage({
  theme,
  fontScale,
  state,
  onChangeTheme,
  onChangeFontScale,
  onRestoreBackup,
  onResetAllData,
}: SettingsPageProps) {
  const { canPromptInstall, isInstalled, promptInstall } = usePwaInstall();
  const fileInputRef = useRef<HTMLInputElement>(null);
  const [feedback, setFeedback] = useState<string | null>(null);

  const handleImportFile = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    try {
      const text = await file.text();
      const valid = validateBackupPayload(text);
      if (!valid) {
        setFeedback('Arquivo inválido. Use um backup JSON gerado pelo Diagnóstico Split Pro.');
        return;
      }
      onRestoreBackup(valid);
      setFeedback('Backup restaurado com sucesso!');
    } catch {
      setFeedback('Não foi possível ler o arquivo selecionado.');
    } finally {
      if (fileInputRef.current) fileInputRef.current.value = '';
    }
  };

  return (
    <div className="animate-view space-y-5">
      <div>
        <h1 className="text-xl font-extrabold text-primary-theme">Configurações</h1>
        <p className="text-xs text-muted-theme mt-0.5">
          Aparência, instalação no celular e backup dos seus dados.
        </p>
      </div>

      {feedback && (
        <div
          role="status"
          className="rounded-xl border border-[#0EA5E9]/40 bg-[#0EA5E9]/10 px-3.5 py-2.5 text-xs font-semibold text-[#38BDF8]"
        >
          {feedback}
        </div>
      )}

      {/* Aparência */}
      <section className="app-card rounded-2xl p-4 space-y-4">
        <div className="space-y-2">
          <p className="text-sm font-bold text-primary-theme">Tema</p>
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
              <Moon className="h-4 w-4" /> Escuro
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
              <Sun className="h-4 w-4" /> Claro
            </button>
          </div>
        </div>

        <div className="space-y-2 border-t border-theme pt-3">
          <p className="inline-flex items-center gap-1.5 text-sm font-bold text-primary-theme">
            <Type className="h-4 w-4 text-[#0EA5E9]" /> Tamanho da fonte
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
              Padrão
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
              Ampliada
            </button>
          </div>
        </div>
      </section>

      {/* Instalação PWA */}
      <section className="app-card rounded-2xl p-4 space-y-3">
        <div className="flex items-center justify-between gap-2">
          <div className="flex items-center gap-2">
            <Smartphone className="h-5 w-5 text-[#0EA5E9]" />
            <h2 className="text-sm font-bold text-primary-theme">Instalar na tela inicial</h2>
          </div>
          {isInstalled && (
            <span className="inline-flex items-center gap-1 text-[11px] font-bold text-[#22C55E]">
              <CheckCircle2 className="h-4 w-4" /> Instalado
            </span>
          )}
        </div>

        {canPromptInstall && (
          <button
            type="button"
            onClick={() => void promptInstall()}
            className="inline-flex h-10 w-full items-center justify-center gap-2 rounded-xl bg-[#22C55E] text-xs font-bold text-[#091D30]"
          >
            <Download className="h-4 w-4" /> Instalar app agora
          </button>
        )}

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

      {/* Backup */}
      <section className="app-card rounded-2xl p-4 space-y-3">
        <h2 className="text-sm font-bold text-primary-theme">Seus dados neste aparelho</h2>
        <div className="flex flex-wrap gap-2">
          <button
            type="button"
            onClick={() => {
              exportJsonFile('backup-split-pro.json', state);
              setFeedback('Backup JSON exportado.');
            }}
            className="inline-flex h-10 items-center gap-1.5 rounded-xl bg-[#0EA5E9] px-4 text-xs font-bold text-[#091D30]"
          >
            <Download className="h-4 w-4" /> Exportar backup
          </button>

          <button
            type="button"
            onClick={() => fileInputRef.current?.click()}
            className="inline-flex h-10 items-center gap-1.5 rounded-xl border border-theme px-4 text-xs font-bold text-primary-theme"
          >
            <Upload className="h-4 w-4" /> Restaurar backup
          </button>
          <input
            ref={fileInputRef}
            type="file"
            accept="application/json"
            onChange={(e) => void handleImportFile(e)}
            className="hidden"
          />

          <button
            type="button"
            onClick={() => {
              onResetAllData();
              setFeedback('Dados locais limpos.');
            }}
            className="inline-flex h-10 items-center gap-1.5 rounded-xl border border-[#DC2626]/50 bg-[#DC2626]/10 px-4 text-xs font-bold text-red-400"
          >
            <Trash2 className="h-4 w-4" /> Limpar dados
          </button>
        </div>
      </section>

      {/* Sobre */}
      <section className="app-card rounded-2xl p-4 space-y-1.5 text-xs leading-relaxed text-secondary-theme">
        <p className="font-bold text-primary-theme">
          {APP_CONFIG.nome} — Versão {APP_CONFIG.versaoApp}
        </p>
        <p>
          Guia visual de apoio para consulta rápida em campo. Confira sempre as especificações do manual oficial do fabricante e siga as normas de segurança aplicáveis (NR-10, NR-35 e ABNT NBR 5410).
        </p>
      </section>
    </div>
  );
}
