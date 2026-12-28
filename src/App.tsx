import { useEffect, useState } from 'react';
import { AppShell } from './components/AppShell';
import { PwaUpdateBanner } from './components/PwaUpdateBanner';
import { CardDetailPage } from './pages/CardDetailPage';
import { DiagnosticsPage } from './pages/DiagnosticsPage';
import { ErrorCodesPage } from './pages/ErrorCodesPage';
import { HomePage } from './pages/HomePage';
import { LibraryPage } from './pages/LibraryPage';
import { ReviewAdminPage } from './pages/ReviewAdminPage';
import { SavedHistoryPage } from './pages/SavedHistoryPage';
import { SettingsPage } from './pages/SettingsPage';
import { ToolsPage } from './pages/ToolsPage';
import {
  DEFAULT_STATE,
  loadAppStateAsync,
  loadAppStateSync,
  saveAppStateAsync,
  type AppPersistState,
  type ReviewDecision,
} from './services/storage';
import type {
  AppRoute,
  KnowledgeCard,
  ManufacturerInfo,
  OfficialReference,
  ServiceRecord,
} from './types/knowledge';

export function App() {
  const [state, setState] = useState<AppPersistState>(loadAppStateSync);
  const [hydrated, setHydrated] = useState(false);
  const [route, setRoute] = useState<AppRoute>('inicio');
  const [selectedCard, setSelectedCard] = useState<KnowledgeCard | null>(null);
  const [globalQuery, setGlobalQuery] = useState('');
  const [initialDiagCategory, setInitialDiagCategory] = useState('todos');

  // Hidrata do IndexedDB (preservando dados de versões anteriores via migração automática)
  useEffect(() => {
    let active = true;
    void loadAppStateAsync().then((loaded) => {
      if (!active) return;
      setState(loaded);
      setHydrated(true);
    });
    return () => {
      active = false;
    };
  }, []);

  useEffect(() => {
    if (!hydrated) return;
    void saveAppStateAsync(state);
  }, [state, hydrated]);

  useEffect(() => {
    document.documentElement.setAttribute('data-theme', state.theme);
    const metaTheme = document.querySelector('meta[name="theme-color"]');
    if (metaTheme) {
      metaTheme.setAttribute('content', state.theme === 'dark' ? '#091D30' : '#F3F6FA');
    }
  }, [state.theme]);

  useEffect(() => {
    document.documentElement.setAttribute('data-font-scale', state.fontScale);
  }, [state.fontScale]);

  const navigate = (nextRoute: AppRoute) => {
    setRoute(nextRoute);
    if (nextRoute !== 'ficha') {
      setSelectedCard(null);
    }
    window.scrollTo({ top: 0, behavior: 'instant' });
  };

  const handleSelectCard = (card: KnowledgeCard) => {
    setSelectedCard(card);
    setRoute('ficha');
    setState((prev) => ({
      ...prev,
      recentIds: [card.id, ...prev.recentIds.filter((id) => id !== card.id)].slice(0, 8),
    }));
    window.scrollTo({ top: 0, behavior: 'instant' });
  };

  const handleToggleFavorite = (id: string) => {
    setState((prev) => ({
      ...prev,
      favorites: prev.favorites.includes(id)
        ? prev.favorites.filter((item) => item !== id)
        : [...prev.favorites, id],
    }));
  };

  const handleToggleCheck = (cardId: string, itemId: string) => {
    setState((prev) => {
      const current = prev.checklists[cardId] ?? [];
      const updated = current.includes(itemId)
        ? current.filter((i) => i !== itemId)
        : [...current, itemId];
      return {
        ...prev,
        checklists: { ...prev.checklists, [cardId]: updated },
      };
    });
  };

  const handleResetChecklist = (cardId: string) => {
    setState((prev) => ({
      ...prev,
      checklists: { ...prev.checklists, [cardId]: [] },
    }));
  };

  const handleChangeNote = (cardId: string, text: string) => {
    setState((prev) => ({
      ...prev,
      notes: { ...prev.notes, [cardId]: text },
    }));
  };

  const handleAddServiceRecord = (record: ServiceRecord) => {
    setState((prev) => ({
      ...prev,
      serviceRecords: [record, ...prev.serviceRecords],
    }));
  };

  const handleUpdateServiceStatus = (id: string, status: ServiceRecord['status']) => {
    setState((prev) => ({
      ...prev,
      serviceRecords: prev.serviceRecords.map((r) => (r.id === id ? { ...r, status } : r)),
    }));
  };

  const handleRemoveServiceRecord = (id: string) => {
    setState((prev) => ({
      ...prev,
      serviceRecords: prev.serviceRecords.filter((r) => r.id !== id),
    }));
  };

  const handleToggleTheme = () => {
    setState((prev) => ({
      ...prev,
      theme: prev.theme === 'dark' ? 'light' : 'dark',
    }));
  };

  const handleSaveReviewDecision = (decision: ReviewDecision) => {
    setState((prev) => ({
      ...prev,
      reviewDecisions: {
        ...prev.reviewDecisions,
        [decision.recordId]: decision,
      },
    }));
  };

  const handleAddCustomCard = (card: KnowledgeCard) => {
    setState((prev) => ({ ...prev, customCards: [card, ...prev.customCards] }));
  };

  const handleAddCustomManufacturer = (m: ManufacturerInfo) => {
    setState((prev) => ({
      ...prev,
      customManufacturers: [...prev.customManufacturers, m],
    }));
  };

  const handleAddCustomReference = (ref: OfficialReference) => {
    setState((prev) => ({
      ...prev,
      customReferences: [...prev.customReferences, ref],
    }));
  };

  return (
    <>
      <AppShell
        activeRoute={route === 'revisao' ? 'configuracoes' : route}
        onNavigate={navigate}
        favoritesCount={state.favorites.length}
        theme={state.theme}
        onToggleTheme={handleToggleTheme}
      >
        {route === 'inicio' && (
          <HomePage
            globalQuery={globalQuery}
            onGlobalQueryChange={setGlobalQuery}
            onSubmitSearch={() => {
              setInitialDiagCategory('todos');
              navigate('diagnosticos');
            }}
            onSelectCategory={(catId) => {
              setGlobalQuery('');
              setInitialDiagCategory(catId);
              navigate('diagnosticos');
            }}
            onSelectCard={handleSelectCard}
            onNavigate={navigate}
            recentIds={state.recentIds}
            favorites={state.favorites}
          />
        )}

        {route === 'diagnosticos' && (
          <DiagnosticsPage
            initialQuery={globalQuery}
            initialCategory={initialDiagCategory}
            favorites={state.favorites}
            checklists={state.checklists}
            onSelectCard={handleSelectCard}
            onToggleFavorite={handleToggleFavorite}
          />
        )}

        {route === 'ficha' && selectedCard && (
          <CardDetailPage
            card={selectedCard}
            checkedIds={state.checklists[selectedCard.id] ?? []}
            note={state.notes[selectedCard.id] ?? ''}
            isFavorite={state.favorites.includes(selectedCard.id)}
            onBack={() => navigate('diagnosticos')}
            onToggleCheck={(itemId) => handleToggleCheck(selectedCard.id, itemId)}
            onResetChecklist={() => handleResetChecklist(selectedCard.id)}
            onChangeNote={(text) => handleChangeNote(selectedCard.id, text)}
            onToggleFavorite={() => handleToggleFavorite(selectedCard.id)}
          />
        )}

        {route === 'codigos' && <ErrorCodesPage />}
        {route === 'biblioteca' && <LibraryPage />}
        {route === 'ferramentas' && (
          <ToolsPage
            serviceRecords={state.serviceRecords}
            onAddServiceRecord={handleAddServiceRecord}
            onUpdateServiceStatus={handleUpdateServiceStatus}
            onRemoveServiceRecord={handleRemoveServiceRecord}
          />
        )}
        {route === 'salvos' && (
          <SavedHistoryPage
            favorites={state.favorites}
            recentIds={state.recentIds}
            checklists={state.checklists}
            serviceRecords={state.serviceRecords}
            onSelectCard={handleSelectCard}
            onToggleFavorite={handleToggleFavorite}
          />
        )}
        {route === 'configuracoes' && (
          <SettingsPage
            theme={state.theme}
            fontScale={state.fontScale}
            state={state}
            onChangeTheme={(theme) => setState((prev) => ({ ...prev, theme }))}
            onChangeFontScale={(fontScale) => setState((prev) => ({ ...prev, fontScale }))}
            onRestoreBackup={(restored) => setState(restored)}
            onResetAllData={() => setState({ ...DEFAULT_STATE, theme: state.theme })}
            onNavigate={navigate}
          />
        )}
        {route === 'revisao' && (
          <ReviewAdminPage
            customCards={state.customCards}
            customManufacturers={state.customManufacturers}
            customReferences={state.customReferences}
            reviewDecisions={state.reviewDecisions}
            onAddCustomCard={handleAddCustomCard}
            onAddCustomManufacturer={handleAddCustomManufacturer}
            onAddCustomReference={handleAddCustomReference}
            onSaveReviewDecision={handleSaveReviewDecision}
          />
        )}
      </AppShell>
      <PwaUpdateBanner />
    </>
  );
}

export default App;
