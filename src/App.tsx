import { useState } from 'react';
import { BottomNav } from './components/BottomNav';
import { CalculatorsTab } from './components/CalculatorsTab';
import { DiagnosticDetail } from './components/DiagnosticDetail';
import { DiagnosticsTab } from './components/DiagnosticsTab';
import { ErrorCodesTab } from './components/ErrorCodesTab';
import { Header } from './components/Header';
import { SavedTab } from './components/SavedTab';
import { useLocalStorage } from './hooks/useLocalStorage';
import type { AppTab, DiagnosticItem } from './types';

const TAB_SUBTITLES: Record<AppTab, string> = {
  diagnosticos: 'Sintomas e checklists de campo',
  codigos: 'Códigos Split e Inverter',
  calculadoras: 'BTUs e referência elétrica',
  salvos: 'Favoritos e instalação PWA',
};

export function App() {
  const [activeTab, setActiveTab] = useState<AppTab>('diagnosticos');
  const [selectedDiagnostic, setSelectedDiagnostic] =
    useState<DiagnosticItem | null>(null);
  const [savedIds, setSavedIds] = useLocalStorage<string[]>(
    'dsp:saved-diagnostics',
    []
  );
  const [checkProgress, setCheckProgress] = useLocalStorage<
    Record<string, number[]>
  >('dsp:checklist-progress', {});

  const handleToggleSave = (id: string) => {
    setSavedIds((prev) =>
      prev.includes(id) ? prev.filter((item) => item !== id) : [...prev, id]
    );
  };

  const handleToggleCheck = (diagnosticId: string, index: number) => {
    setCheckProgress((prev) => {
      const current = prev[diagnosticId] ?? [];
      const updated = current.includes(index)
        ? current.filter((i) => i !== index)
        : [...current, index].sort((a, b) => a - b);
      return { ...prev, [diagnosticId]: updated };
    });
  };

  const handleClearChecks = (diagnosticId: string) => {
    setCheckProgress((prev) => ({
      ...prev,
      [diagnosticId]: [],
    }));
  };

  const handleChangeTab = (tab: AppTab) => {
    setSelectedDiagnostic(null);
    setActiveTab(tab);
    window.scrollTo({ top: 0, behavior: 'instant' });
  };

  const handleSelectDiagnostic = (item: DiagnosticItem) => {
    setSelectedDiagnostic(item);
    window.scrollTo({ top: 0, behavior: 'instant' });
  };

  return (
    <div className="min-h-screen bg-[#060A13] flex justify-center">
      {/* Container mobile-first centralizado no desktop */}
      <div className="relative flex min-h-screen w-full max-w-md flex-col bg-[#0B1220] shadow-2xl shadow-black/60 md:border-x md:border-slate-800/80">
        {selectedDiagnostic ? (
          <main className="flex-1">
            <DiagnosticDetail
              item={selectedDiagnostic}
              checkedIndices={checkProgress[selectedDiagnostic.id] ?? []}
              isSaved={savedIds.includes(selectedDiagnostic.id)}
              onBack={() => setSelectedDiagnostic(null)}
              onToggleCheck={(index) =>
                handleToggleCheck(selectedDiagnostic.id, index)
              }
              onClearChecks={() => handleClearChecks(selectedDiagnostic.id)}
              onToggleSave={() => handleToggleSave(selectedDiagnostic.id)}
            />
          </main>
        ) : (
          <>
            <Header
              title="Diagnóstico Split Pro"
              subtitle={TAB_SUBTITLES[activeTab]}
            />
            <main className="flex-1">
              {activeTab === 'diagnosticos' && (
                <DiagnosticsTab
                  savedIds={savedIds}
                  checkProgress={checkProgress}
                  onSelectDiagnostic={handleSelectDiagnostic}
                  onToggleSave={handleToggleSave}
                />
              )}
              {activeTab === 'codigos' && <ErrorCodesTab />}
              {activeTab === 'calculadoras' && <CalculatorsTab />}
              {activeTab === 'salvos' && (
                <SavedTab
                  savedIds={savedIds}
                  checkProgress={checkProgress}
                  onSelectDiagnostic={handleSelectDiagnostic}
                  onToggleSave={handleToggleSave}
                  onExploreDiagnostics={() => handleChangeTab('diagnosticos')}
                />
              )}
            </main>
          </>
        )}

        <BottomNav
          activeTab={activeTab}
          onChangeTab={handleChangeTab}
          savedCount={savedIds.length}
        />
      </div>
    </div>
  );
}

export default App;
