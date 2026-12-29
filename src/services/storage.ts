import type {
  FontScale,
  KnowledgeCard,
  ManufacturerInfo,
  OfficialReference,
  ReviewStatus,
  ServiceRecord,
  ThemeMode,
} from '../types/knowledge';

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
  theme: ThemeMode;
  fontScale: FontScale;
  /** Rascunhos locais criados no painel de gestão (nunca sobrescrevem a base oficial sem commit). */
  customCards: KnowledgeCard[];
  customManufacturers: ManufacturerInfo[];
  customReferences: OfficialReference[];
  reviewDecisions: Record<string, ReviewDecision>;
}

const DB_NAME = 'split-pro-v2-db';
const DB_VERSION = 1;
const STORE_NAME = 'app_state';
const STATE_KEY = 'singleton';
const LEGACY_KEY = 'split-pro-v2:state';

export const DEFAULT_STATE: AppPersistState = {
  favorites: [],
  checklists: {},
  notes: {},
  recentIds: [],
  serviceRecords: [],
  theme: 'dark',
  fontScale: 'normal',
  customCards: [],
  customManufacturers: [],
  customReferences: [],
  reviewDecisions: {},
};

function normalizeState(raw: Partial<AppPersistState> | null | undefined): AppPersistState {
  if (!raw || typeof raw !== 'object') return DEFAULT_STATE;
  return {
    favorites: Array.isArray(raw.favorites) ? raw.favorites : [],
    checklists: raw.checklists && typeof raw.checklists === 'object' ? raw.checklists : {},
    notes: raw.notes && typeof raw.notes === 'object' ? raw.notes : {},
    recentIds: Array.isArray(raw.recentIds) ? raw.recentIds : [],
    serviceRecords: Array.isArray(raw.serviceRecords) ? raw.serviceRecords : [],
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

export async function loadAppStateAsync(): Promise<AppPersistState> {
  // 1. Tenta IndexedDB primeiro
  const db = await openDatabase();
  if (db) {
    try {
      const idbData = await new Promise<Partial<AppPersistState> | undefined>((resolve) => {
        const tx = db.transaction(STORE_NAME, 'readonly');
        const req = tx.objectStore(STORE_NAME).get(STATE_KEY);
        req.onsuccess = () => resolve(req.result as Partial<AppPersistState> | undefined);
        req.onerror = () => resolve(undefined);
      });
      if (idbData) {
        return normalizeState(idbData);
      }
    } catch {
      // Fallback para localStorage
    } finally {
      db.close();
    }
  }

  // 2. Migra dados existentes do localStorage (v2 e legado v1.0 sem perda de dados)
  try {
    const raw = window.localStorage.getItem(LEGACY_KEY);
    if (raw) {
      const parsed = normalizeState(JSON.parse(raw) as Partial<AppPersistState>);
      await saveAppStateAsync(parsed);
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
      await saveAppStateAsync(migrated);
      return migrated;
    }
  } catch {
    // Ignora falha de parse sem apagar chaves originais
  }

  return DEFAULT_STATE;
}

export function loadAppStateSync(): AppPersistState {
  try {
    const raw = window.localStorage.getItem(LEGACY_KEY);
    if (raw) return normalizeState(JSON.parse(raw) as Partial<AppPersistState>);
  } catch {
    // Ignora
  }
  return DEFAULT_STATE;
}

export async function saveAppStateAsync(state: AppPersistState): Promise<void> {
  // Espelha no localStorage para carregamento inicial instantâneo e compatibilidade
  try {
    window.localStorage.setItem(LEGACY_KEY, JSON.stringify(state));
  } catch {
    // Ignora
  }

  const db = await openDatabase();
  if (!db) return;
  try {
    await new Promise<void>((resolve) => {
      const tx = db.transaction(STORE_NAME, 'readwrite');
      tx.objectStore(STORE_NAME).put(state, STATE_KEY);
      tx.oncomplete = () => resolve();
      tx.onerror = () => resolve();
    });
  } catch {
    // Silencioso
  } finally {
    db.close();
  }
}

export function validateBackupPayload(rawText: string): AppPersistState | null {
  try {
    const parsed = JSON.parse(rawText) as unknown;
    if (!parsed || typeof parsed !== 'object') return null;
    const obj = parsed as Partial<AppPersistState>;
    // Validação mínima de formato esperado
    if (!('favorites' in obj) && !('checklists' in obj) && !('serviceRecords' in obj)) {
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
