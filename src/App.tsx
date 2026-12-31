import { useEffect, useState } from 'react';
import { AppShell } from './components/AppShell';
import { AccessPendingScreen } from './components/auth/AccessPendingScreen';
import { AccessRevokedScreen } from './components/auth/AccessRevokedScreen';
import { AuthLoginScreen } from './components/auth/AuthLoginScreen';
import { OfflineStatusBanner } from './components/OfflineStatusBanner';
import { PwaUpdateBanner } from './components/PwaUpdateBanner';
import { SectionSubNav, type SubNavTab } from './components/SectionSubNav';
import { AuthAccessProvider, useAuthAccess } from './context/AuthAccessContext';
import { AdminConsolePage } from './pages/AdminConsolePage';
import { CardDetailPage } from './pages/CardDetailPage';
import { ChecklistsPage } from './pages/ChecklistsPage';
import { DiagnosticsPage } from './pages/DiagnosticsPage';
import { ErrorCodesPage } from './pages/ErrorCodesPage';
import { HomePage } from './pages/HomePage';
import { InstallationPage } from './pages/InstallationPage';
import { LibraryPage } from './pages/LibraryPage';
import { MaterialListPage } from './pages/MaterialListPage';
import {
  PricingCalculatorPage,
  type PricingToQuotationDraft,
} from './pages/PricingCalculatorPage';
import { ProfilePage } from './pages/ProfilePage';
import { QuotationsPage } from './pages/QuotationsPage';
import { ReviewAdminPage } from './pages/ReviewAdminPage';
import { SavedHistoryPage } from './pages/SavedHistoryPage';
import { ScheduledReturnPage } from './pages/ScheduledReturnPage';
import { ServiceJobsPage } from './pages/ServiceJobsPage';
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
  CustomerEquipmentRecord,
  CustomerRecord,
  MaintenanceReminderRecord,
  ServiceJobRecord,
  ServiceJobStatus,
} from './types/crm';
import type {
  AppRoute,
  KnowledgeCard,
  ManufacturerInfo,
  OfficialReference,
  ServiceRecord,
} from './types/knowledge';
import type { MaterialListRecord } from './types/materials';
import type { QuotationRecord } from './types/quotation';

const CONSULTAS_TABS: SubNavTab[] = [
  { route: 'diagnosticos', label: 'Diagnóstico', matchRoutes: ['consultas', 'ficha'] },
  { route: 'instalacao', label: 'Instalação' },
  { route: 'codigos', label: 'Códigos' },
  { route: 'checklists', label: 'Checklists' },
  { route: 'biblioteca', label: 'Biblioteca' },
  { route: 'salvos', label: 'Salvos' },
];

const CALCULAR_TABS: SubNavTab[] = [
  { route: 'materiais', label: 'Materiais', matchRoutes: ['calcular'] },
  { route: 'precificacao', label: 'Precificação' },
  { route: 'ferramentas', label: 'BTUs / Legado' },
];

const SERVICOS_TABS: SubNavTab[] = [
  { route: 'orcamentos', label: 'Orçamentos', matchRoutes: ['servicos'] },
  { route: 'atendimentos', label: 'Meus Atendimentos' },
  { route: 'volta-programada', label: 'Volta Programada' },
];

function AuthenticatedWorkspace() {
  const { userId, role, accessState, hasAppAccess } = useAuthAccess();

  const [state, setState] = useState<AppPersistState>(() => loadAppStateSync(userId));
  const [hydrated, setHydrated] = useState(false);
  const [route, setRoute] = useState<AppRoute>('inicio');
  const [selectedCard, setSelectedCard] = useState<KnowledgeCard | null>(null);
  const [globalQuery, setGlobalQuery] = useState('');
  const [initialDiagCategory, setInitialDiagCategory] = useState('todos');

  const [importedMaterialsCost, setImportedMaterialsCost] = useState<{
    value: number;
    label: string;
  } | null>(null);
  const [quotationDraftFromPricing, setQuotationDraftFromPricing] =
    useState<PricingToQuotationDraft | null>(null);

  useEffect(() => {
    if (!hasAppAccess) return;
    let active = true;
    void loadAppStateAsync(userId).then((loaded) => {
      if (!active) return;
      setState(loaded);
      setHydrated(true);
    });
    return () => {
      active = false;
    };
  }, [hasAppAccess, userId]);

  useEffect(() => {
    if (!hydrated || !hasAppAccess) return;
    void saveAppStateAsync(state, userId);
  }, [state, hydrated, hasAppAccess, userId]);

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

  // Portão obrigatório de autorização (fail-closed)
  if (accessState === 'backend_unconfigured') {
    return <AuthLoginScreen mode="backend_unconfigured" />;
  }
  if (accessState === 'checking') {
    return (
      <div className="min-h-screen app-surface flex items-center justify-center p-6 text-center">
        <p className="text-sm font-semibold text-secondary-theme">
          Validando autenticação e licença no servidor...
        </p>
      </div>
    );
  }
  if (accessState === 'offline_unverified') {
    return <AuthLoginScreen mode="offline" />;
  }
  if (accessState === 'unauthenticated') {
    return <AuthLoginScreen mode="login" />;
  }
  if (accessState === 'basic_plan_only') {
    return <AccessPendingScreen basicPlanOnly />;
  }
  if (accessState === 'pending_purchase') {
    return <AccessPendingScreen />;
  }
  if (accessState === 'revoked') {
    return <AccessRevokedScreen />;
  }

  const isStaff = role === 'admin' || role === 'specialist_reviewer' || role === 'content_editor';

  const navigate = (nextRoute: AppRoute) => {
    setRoute(nextRoute);
    if (nextRoute !== 'ficha') {
      setSelectedCard(null);
    }
    window.scrollTo({ top: 0, behavior: 'instant' });
  };

  const effectiveRoute: AppRoute =
    route === 'consultas'
      ? 'diagnosticos'
      : route === 'calcular'
        ? 'materiais'
        : route === 'servicos'
          ? 'orcamentos'
          : route;

  const isConsultasGroup = CONSULTAS_TABS.some(
    (t) => t.route === effectiveRoute || t.matchRoutes?.includes(effectiveRoute)
  );
  const isCalcularGroup = CALCULAR_TABS.some(
    (t) => t.route === effectiveRoute || t.matchRoutes?.includes(effectiveRoute)
  );
  const isServicosGroup = SERVICOS_TABS.some(
    (t) => t.route === effectiveRoute || t.matchRoutes?.includes(effectiveRoute)
  );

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
      return { ...prev, checklists: { ...prev.checklists, [cardId]: updated } };
    });
  };

  const handleResetChecklist = (cardId: string) => {
    setState((prev) => ({
      ...prev,
      checklists: { ...prev.checklists, [cardId]: [] },
    }));
  };

  const handleChangeNote = (cardId: string, text: string) => {
    setState((prev) => ({ ...prev, notes: { ...prev.notes, [cardId]: text } }));
  };

  const handleAddServiceRecord = (record: ServiceRecord) => {
    setState((prev) => ({ ...prev, serviceRecords: [record, ...prev.serviceRecords] }));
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

  const handleSaveMaterialList = (list: MaterialListRecord) => {
    setState((prev) => {
      const exists = prev.materialLists.some((l) => l.id === list.id);
      return {
        ...prev,
        materialLists: exists
          ? prev.materialLists.map((l) => (l.id === list.id ? list : l))
          : [list, ...prev.materialLists],
      };
    });
  };

  const handleDeleteMaterialList = (id: string) => {
    setState((prev) => ({
      ...prev,
      materialLists: prev.materialLists.filter((l) => l.id !== id),
    }));
  };

  const handleSaveQuotation = (quote: QuotationRecord) => {
    setState((prev) => {
      const exists = prev.quotations.some((q) => q.id === quote.id);
      return {
        ...prev,
        quotations: exists
          ? prev.quotations.map((q) => (q.id === quote.id ? quote : q))
          : [quote, ...prev.quotations],
      };
    });
  };

  const handleDeleteQuotation = (id: string) => {
    setState((prev) => ({
      ...prev,
      quotations: prev.quotations.filter((q) => q.id !== id),
    }));
  };

  const handleAddCustomer = (customer: CustomerRecord) => {
    setState((prev) => ({ ...prev, customers: [customer, ...prev.customers] }));
  };

  const handleAddEquipment = (eq: CustomerEquipmentRecord) => {
    setState((prev) => ({
      ...prev,
      customerEquipments: [eq, ...prev.customerEquipments],
    }));
  };

  const handleAddServiceJob = (job: ServiceJobRecord) => {
    setState((prev) => ({ ...prev, serviceJobs: [job, ...prev.serviceJobs] }));
  };

  const handleUpdateJobStatus = (id: string, status: ServiceJobStatus) => {
    setState((prev) => ({
      ...prev,
      serviceJobs: prev.serviceJobs.map((j) =>
        j.id === id
          ? {
              ...j,
              status,
              atualizadoEm: new Date().toISOString(),
              historico: [
                { dataIso: new Date().toISOString(), evento: `Status alterado para ${status}` },
                ...j.historico,
              ],
            }
          : j
      ),
    }));
  };

  const handleDeleteJob = (id: string) => {
    setState((prev) => ({ ...prev, serviceJobs: prev.serviceJobs.filter((j) => j.id !== id) }));
  };

  const handleAddReminder = (reminder: MaintenanceReminderRecord) => {
    setState((prev) => ({
      ...prev,
      maintenanceReminders: [reminder, ...prev.maintenanceReminders],
    }));
  };

  const handleUpdateReminderMessage = (id: string, message: string) => {
    setState((prev) => ({
      ...prev,
      maintenanceReminders: prev.maintenanceReminders.map((r) =>
        r.id === id ? { ...r, mensagemAcompanhamento: message } : r
      ),
    }));
  };

  const handleToggleCompleteReminder = (id: string) => {
    setState((prev) => ({
      ...prev,
      maintenanceReminders: prev.maintenanceReminders.map((r) =>
        r.id === id
          ? { ...r, concluidoEm: r.concluidoEm ? undefined : new Date().toISOString() }
          : r
      ),
    }));
  };

  const handleDeleteReminder = (id: string) => {
    setState((prev) => ({
      ...prev,
      maintenanceReminders: prev.maintenanceReminders.filter((r) => r.id !== id),
    }));
  };

  const handleAddCustomCard = (card: KnowledgeCard) => {
    setState((prev) => ({ ...prev, customCards: [card, ...prev.customCards] }));
  };

  const handleAddCustomManufacturer = (m: ManufacturerInfo) => {
    setState((prev) => ({ ...prev, customManufacturers: [m, ...prev.customManufacturers] }));
  };

  const handleAddCustomReference = (ref: OfficialReference) => {
    setState((prev) => ({ ...prev, customReferences: [ref, ...prev.customReferences] }));
  };

  const handleSaveReviewDecision = (decision: ReviewDecision) => {
    setState((prev) => ({
      ...prev,
      reviewDecisions: { ...prev.reviewDecisions, [decision.recordId]: decision },
    }));
  };

  return (
    <>
      <OfflineStatusBanner />
      <AppShell
        activeRoute={effectiveRoute}
        onNavigate={navigate}
        favoritesCount={state.favorites.length}
        theme={state.theme}
        onToggleTheme={() =>
          setState((prev) => ({ ...prev, theme: prev.theme === 'dark' ? 'light' : 'dark' }))
        }
        isStaff={isStaff}
      >
        {isConsultasGroup && effectiveRoute !== 'ficha' && (
          <SectionSubNav
            activeRoute={effectiveRoute}
            tabs={CONSULTAS_TABS}
            onNavigate={navigate}
          />
        )}
        {isCalcularGroup && (
          <SectionSubNav
            activeRoute={effectiveRoute}
            tabs={CALCULAR_TABS}
            onNavigate={navigate}
          />
        )}
        {isServicosGroup && (
          <SectionSubNav
            activeRoute={effectiveRoute}
            tabs={SERVICOS_TABS}
            onNavigate={navigate}
          />
        )}

        {effectiveRoute === 'inicio' && (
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

        {effectiveRoute === 'diagnosticos' && (
          <DiagnosticsPage
            initialQuery={globalQuery}
            initialCategory={initialDiagCategory}
            favorites={state.favorites}
            checklists={state.checklists}
            onSelectCard={handleSelectCard}
            onToggleFavorite={handleToggleFavorite}
          />
        )}

        {effectiveRoute === 'ficha' && selectedCard && (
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

        {effectiveRoute === 'instalacao' && (
          <InstallationPage onImportApprovedSpecToMaterials={() => navigate('materiais')} />
        )}

        {effectiveRoute === 'codigos' && <ErrorCodesPage />}

        {effectiveRoute === 'checklists' && (
          <ChecklistsPage
            checklists={state.checklists}
            onToggleCheck={handleToggleCheck}
            onResetChecklist={handleResetChecklist}
            onSelectCard={handleSelectCard}
          />
        )}

        {effectiveRoute === 'biblioteca' && <LibraryPage />}

        {effectiveRoute === 'salvos' && (
          <SavedHistoryPage
            favorites={state.favorites}
            recentIds={state.recentIds}
            checklists={state.checklists}
            serviceRecords={state.serviceRecords}
            onSelectCard={handleSelectCard}
            onToggleFavorite={handleToggleFavorite}
          />
        )}

        {effectiveRoute === 'materiais' && (
          <MaterialListPage
            materialLists={state.materialLists}
            onSaveList={handleSaveMaterialList}
            onDeleteList={handleDeleteMaterialList}
            onSendCostToPricing={(value, label) => {
              setImportedMaterialsCost({ value, label });
              navigate('precificacao');
            }}
          />
        )}

        {effectiveRoute === 'precificacao' && (
          <PricingCalculatorPage
            key={importedMaterialsCost ? `${importedMaterialsCost.label}-${importedMaterialsCost.value}` : 'precificacao-default'}
            materialLists={state.materialLists}
            importedMaterialsCost={importedMaterialsCost}
            onClearImportedCost={() => setImportedMaterialsCost(null)}
            onSendToQuotation={(draft) => {
              setQuotationDraftFromPricing(draft);
              navigate('orcamentos');
            }}
          />
        )}

        {effectiveRoute === 'ferramentas' && (
          <ToolsPage
            serviceRecords={state.serviceRecords}
            onAddServiceRecord={handleAddServiceRecord}
            onUpdateServiceStatus={handleUpdateServiceStatus}
            onRemoveServiceRecord={handleRemoveServiceRecord}
          />
        )}

        {effectiveRoute === 'orcamentos' && (
          <QuotationsPage
            key={quotationDraftFromPricing ? `${quotationDraftFromPricing.descricaoServico}-${quotationDraftFromPricing.valorMaoDeObra}` : 'orcamentos-default'}
            quotations={state.quotations}
            onSaveQuotation={handleSaveQuotation}
            onDeleteQuotation={handleDeleteQuotation}
            draftFromPricing={quotationDraftFromPricing}
            onClearDraft={() => setQuotationDraftFromPricing(null)}
          />
        )}

        {effectiveRoute === 'atendimentos' && (
          <ServiceJobsPage
            customers={state.customers}
            equipments={state.customerEquipments}
            serviceJobs={state.serviceJobs}
            quotations={state.quotations}
            materialLists={state.materialLists}
            onAddCustomer={handleAddCustomer}
            onAddEquipment={handleAddEquipment}
            onAddServiceJob={handleAddServiceJob}
            onUpdateJobStatus={handleUpdateJobStatus}
            onDeleteJob={handleDeleteJob}
          />
        )}

        {effectiveRoute === 'volta-programada' && (
          <ScheduledReturnPage
            customers={state.customers}
            equipments={state.customerEquipments}
            reminders={state.maintenanceReminders}
            onAddReminder={handleAddReminder}
            onUpdateReminderMessage={handleUpdateReminderMessage}
            onToggleCompleteReminder={handleToggleCompleteReminder}
            onDeleteReminder={handleDeleteReminder}
          />
        )}

        {effectiveRoute === 'perfil' && <ProfilePage onNavigate={navigate} />}

        {effectiveRoute === 'configuracoes' && (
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

        {effectiveRoute === 'admin' && <AdminConsolePage />}

        {effectiveRoute === 'revisao' && (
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

export function App() {
  return (
    <AuthAccessProvider>
      <AuthenticatedWorkspace />
    </AuthAccessProvider>
  );
}

export default App;
