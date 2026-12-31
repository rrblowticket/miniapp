import type {
  CustomerEquipmentRecord,
  CustomerRecord,
  MaintenanceReminderRecord,
  ServiceJobRecord,
} from '../types/crm';
import type {
  FontScale,
  KnowledgeCard,
  ManufacturerInfo,
  OfficialReference,
  ReviewStatus,
  ServiceRecord,
  ThemeMode,
} from '../types/knowledge';
import type { MaterialListRecord } from '../types/materials';
import type { QuotationRecord } from '../types/quotation';

export interface ReviewDecision {
  recordId: string;
  recordType: 'ficha' | 'codigo';
  status: Exclude<ReviewStatus, 'APROVADO PARA PUBLICAÇÃO'>;
  notaRevisao: string;
  atualizadoEm: string;
}

export interface AppPersistState {
  favorites: string[];
  checklists: Record<string, string[]>;
  notes: Record<string, string>;
  recentIds: string[];
  serviceRecords: ServiceRecord[];
  customers: CustomerRecord[];
  customerEquipments: CustomerEquipmentRecord[];
  serviceJobs: ServiceJobRecord[];
  materialLists: MaterialListRecord[];
  quotations: QuotationRecord[];
  maintenanceReminders: MaintenanceReminderRecord[];
  theme: ThemeMode;
  fontScale: FontScale;
  /** Rascunhos locais criados no painel de gestão (nunca sobrescrevem a base oficial sem commit). */
  customCards: KnowledgeCard[];
  customManufacturers: ManufacturerInfo[];
  customReferences: OfficialReference[];
  reviewDecisions: Record<string, ReviewDecision>;
}

const DB_NAME = 'split-pro-v2-db';
const DB_VERSION = 2;
const STORE_NAME = 'app_state';
const LEGACY_STATE_KEY = 'singleton';
const LEGACY_KEY = 'split-pro-v2:state';
const V3_KEY_PREFIX = 'split-pro-v3:user:';

export function getStorageKeyForUser(userId: string | null | undefined): string {
  const safeId = userId && userId.trim() ? userId.trim().replace(/[^a-zA-Z0-9_-]/g, '_') : 'local';
  return `${V3_KEY_PREFIX}${safeId}`;
}

export const DEFAULT_STATE: AppPersistState = {
  favorites: [],
  checklists: {},
  notes: {},
  recentIds: [],
  serviceRecords: [],
  customers: [],
  customerEquipments: [],
  serviceJobs: [],
  materialLists: [],
  quotations: [],
  maintenanceReminders: [],
  theme: 'dark',
  fontScale: 'normal',
  customCards: [],
  customManufacturers: [],
  customReferences: [],
  reviewDecisions: {},
};

function migrateLegacyServiceRecords(records: ServiceRecord[]): ServiceJobRecord[] {
  return records.map((r) => {
    const statusMap: Record<ServiceRecord['status'], ServiceJobRecord['status']> = {
      'Em análise': 'Em andamento',
      'Aguardando peça': 'Aguardando aprovação',
      Encaminhado: 'Aguardando aprovação',
      Concluído: 'Concluído',
    };
    const nowIso = new Date().toISOString();
    return {
      id: `job-mig-${r.id}`,
      clienteNome: r.cliente,
      equipamentoResumo: [r.fabricante, r.modelo].filter(Boolean).join(' — '),
      tipoServico: r.sintoma || 'Atendimento migrado v2',
      dataAgendadaIso: nowIso.slice(0, 10),
      status: statusMap[r.status] ?? 'Atendimento agendado',
      anotacoes: [r.codigoExibido && r.codigoExibido !== 'Nenhum' ? `Código: ${r.codigoExibido}` : '', r.observacoes]
        .filter(Boolean)
        .join(' | '),
      historico: [{ dataIso: nowIso, evento: `Migrado da ficha legada (${r.data})` }],
      criadoEm: nowIso,
      atualizadoEm: nowIso,
    };
  });
}

function normalizeState(raw: Partial<AppPersistState> | null | undefined): AppPersistState {
  if (!raw || typeof raw !== 'object') return DEFAULT_STATE;
  const serviceRecords = Array.isArray(raw.serviceRecords) ? raw.serviceRecords : [];
  const rawJobs = Array.isArray(raw.serviceJobs) ? raw.serviceJobs : [];
  const serviceJobs =
    rawJobs.length > 0 || serviceRecords.length === 0
      ? rawJobs
      : migrateLegacyServiceRecords(serviceRecords);

  return {
    favorites: Array.isArray(raw.favorites) ? raw.favorites : [],
    checklists: raw.checklists && typeof raw.checklists === 'object' ? raw.checklists : {},
    notes: raw.notes && typeof raw.notes === 'object' ? raw.notes : {},
    recentIds: Array.isArray(raw.recentIds) ? raw.recentIds : [],
    serviceRecords,
    customers: Array.isArray(raw.customers) ? raw.customers : [],
    customerEquipments: Array.isArray(raw.customerEquipments) ? raw.customerEquipments : [],
    serviceJobs,
    materialLists: Array.isArray(raw.materialLists) ? raw.materialLists : [],
    quotations: Array.isArray(raw.quotations) ? raw.quotations : [],
    maintenanceReminders: Array.isArray(raw.maintenanceReminders) ? raw.maintenanceReminders : [],
    theme: raw.theme === 'light' ? 'light' : 'dark',
    fontScale: raw.fontScale === 'large' ? 'large' : 'normal',
    customCards: Array.isArray(raw.customCards) ? raw.customCards : [],
    customManufacturers: Array.isArray(raw.customManufacturers) ? raw.customManufacturers : [],
    customReferences: Array.isArray(raw.customReferences) ? raw.customReferences : [],
    reviewDecisions:
      raw.reviewDecisions && typeof raw.reviewDecisions === 'object' ? raw.reviewDecisions : {},
  };
}

function openDatabase(): Promise<IDBDatabase | null> {
  if (typeof window === 'undefined' || !('indexedDB' in window)) {
    return Promise.resolve(null);
  }
  return new Promise((resolve) => {
    try {
      const request = window.indexedDB.open(DB_NAME, DB_VERSION);
      request.onupgradeneeded = () => {
        const db = request.result;
        if (!db.objectStoreNames.contains(STORE_NAME)) {
          db.createObjectStore(STORE_NAME);
        }
      };
      request.onsuccess = () => resolve(request.result);
      request.onerror = () => resolve(null);
    } catch {
      resolve(null);
    }
  });
}

export async function loadAppStateAsync(userId: string | null = null): Promise<AppPersistState> {
  const userKey = getStorageKeyForUser(userId);

  // 1. Tenta IndexedDB isolado por usuário
  const db = await openDatabase();
  if (db) {
    try {
      const idbData = await new Promise<Partial<AppPersistState> | undefined>((resolve) => {
        const tx = db.transaction(STORE_NAME, 'readonly');
        const req = tx.objectStore(STORE_NAME).get(userKey);
        req.onsuccess = () => resolve(req.result as Partial<AppPersistState> | undefined);
        req.onerror = () => resolve(undefined);
      });
      if (idbData) {
        return normalizeState(idbData);
      }

      // Migração não destrutiva de estado legado (somente se não houver escopo de outro usuário)
      if (!userId) {
        const legacyIdbData = await new Promise<Partial<AppPersistState> | undefined>((resolve) => {
          const tx = db.transaction(STORE_NAME, 'readonly');
          const req = tx.objectStore(STORE_NAME).get(LEGACY_STATE_KEY);
          req.onsuccess = () => resolve(req.result as Partial<AppPersistState> | undefined);
          req.onerror = () => resolve(undefined);
        });
        if (legacyIdbData) {
          const normalized = normalizeState(legacyIdbData);
          await saveAppStateAsync(normalized, null);
          return normalized;
        }
      }
    } catch {
      // Fallback para localStorage
    } finally {
      db.close();
    }
  }

  // 2. Fallback no localStorage isolado por usuário
  try {
    const rawUser = window.localStorage.getItem(userKey);
    if (rawUser) {
      const parsed = normalizeState(JSON.parse(rawUser) as Partial<AppPersistState>);
      await saveAppStateAsync(parsed, userId);
      return parsed;
    }

    // Não vaza dados legados sem dono para uma conta autenticada diferente
    if (userId) return DEFAULT_STATE;

    const raw = window.localStorage.getItem(LEGACY_KEY);
    if (raw) {
      const parsed = normalizeState(JSON.parse(raw) as Partial<AppPersistState>);
      await saveAppStateAsync(parsed, null);
      return parsed;
    }

    const legacySavedRaw = window.localStorage.getItem('dsp:saved-diagnostics');
    const legacyChecklistRaw = window.localStorage.getItem('dsp:checklist-progress');
    if (legacySavedRaw || legacyChecklistRaw) {
      const migratedFavorites = legacySavedRaw ? (JSON.parse(legacySavedRaw) as unknown) : [];
      const migratedChecklists: Record<string, string[]> = {};
      if (legacyChecklistRaw) {
        const parsedChecks = JSON.parse(legacyChecklistRaw) as Record<string, number[]>;
        if (parsedChecks && typeof parsedChecks === 'object') {
          for (const [k, indices] of Object.entries(parsedChecks)) {
            if (Array.isArray(indices)) {
              migratedChecklists[k] = indices.map((idx) => `legacy-${idx}`);
            }
          }
        }
      }
      const migrated = normalizeState({
        favorites: Array.isArray(migratedFavorites) ? (migratedFavorites as string[]) : [],
        checklists: migratedChecklists,
      });
      await saveAppStateAsync(migrated, null);
      return migrated;
    }
  } catch {
    // Ignora falha de parse sem apagar chaves originais
  }

  return DEFAULT_STATE;
}

export function loadAppStateSync(userId: string | null = null): AppPersistState {
  if (typeof window === 'undefined') return DEFAULT_STATE;
  const userKey = getStorageKeyForUser(userId);
  try {
    const rawUser = window.localStorage.getItem(userKey);
    if (rawUser) return normalizeState(JSON.parse(rawUser) as Partial<AppPersistState>);
    if (!userId) {
      const raw = window.localStorage.getItem(LEGACY_KEY);
      if (raw) return normalizeState(JSON.parse(raw) as Partial<AppPersistState>);
    }
  } catch {
    // Ignora
  }
  return DEFAULT_STATE;
}

export async function saveAppStateAsync(
  state: AppPersistState,
  userId: string | null = null
): Promise<void> {
  if (typeof window === 'undefined') return;
  const userKey = getStorageKeyForUser(userId);
  try {
    window.localStorage.setItem(userKey, JSON.stringify(state));
  } catch {
    // Ignora
  }

  const db = await openDatabase();
  if (!db) return;
  try {
    await new Promise<void>((resolve) => {
      const tx = db.transaction(STORE_NAME, 'readwrite');
      tx.objectStore(STORE_NAME).put(state, userKey);
      tx.oncomplete = () => resolve();
      tx.onerror = () => resolve();
    });
  } catch {
    // Silencioso
  } finally {
    db.close();
  }
}

/**
 * Limpa dados privados em sessão/cache ao sair da conta ou trocar de usuário
 * e solicita limpeza de caches privados ao Service Worker.
 */
export async function purgePrivateLocalSessionData(userId?: string | null): Promise<void> {
  if (typeof window === 'undefined') return;
  try {
    window.sessionStorage.clear();
    if (userId) {
      window.localStorage.removeItem(getStorageKeyForUser(userId));
    }
  } catch {
    // Ignora
  }

  if (userId) {
    const db = await openDatabase();
    if (db) {
      try {
        await new Promise<void>((resolve) => {
          const tx = db.transaction(STORE_NAME, 'readwrite');
          tx.objectStore(STORE_NAME).delete(getStorageKeyForUser(userId));
          tx.oncomplete = () => resolve();
          tx.onerror = () => resolve();
        });
      } catch {
        // Ignora
      } finally {
        db.close();
      }
    }
  }

  try {
    if ('serviceWorker' in navigator && navigator.serviceWorker.controller) {
      navigator.serviceWorker.controller.postMessage({ type: 'CLEAR_PRIVATE_CACHES' });
    }
  } catch {
    // Ignora
  }
}

export function validateBackupPayload(rawText: string): AppPersistState | null {
  try {
    const parsed = JSON.parse(rawText) as unknown;
    if (!parsed || typeof parsed !== 'object') return null;
    const obj = parsed as Partial<AppPersistState>;
    if (
      !('favorites' in obj) &&
      !('checklists' in obj) &&
      !('serviceRecords' in obj) &&
      !('serviceJobs' in obj) &&
      !('materialLists' in obj) &&
      !('quotations' in obj)
    ) {
      return null;
    }
    return normalizeState(obj);
  } catch {
    return null;
  }
}

export function exportJsonFile(filename: string, data: unknown) {
  const blob = new Blob([JSON.stringify(data, null, 2)], { type: 'application/json;charset=utf-8' });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = filename;
  a.click();
  URL.revokeObjectURL(url);
}

export function exportTextFile(filename: string, content: string, mime = 'text/markdown;charset=utf-8') {
  const blob = new Blob([content], { type: mime });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = filename;
  a.click();
  URL.revokeObjectURL(url);
}
