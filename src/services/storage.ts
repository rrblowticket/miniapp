import type { FontScale, ServiceRecord, ThemeMode } from '../types/knowledge';

export interface AppPersistState {
  favorites: string[];
  checklists: Record<string, string[]>;
  notes: Record<string, string>;
  recentIds: string[];
  serviceRecords: ServiceRecord[];
  theme: ThemeMode;
  fontScale: FontScale;
}

const STORAGE_KEY = 'split-pro-v2:state';

export const DEFAULT_STATE: AppPersistState = {
  favorites: [],
  checklists: {},
  notes: {},
  recentIds: [],
  serviceRecords: [],
  theme: 'dark',
  fontScale: 'normal',
};

export function loadAppState(): AppPersistState {
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (!raw) {
      // Migra favoritos legados da v1.0 se existirem
      const legacySaved = window.localStorage.getItem('dsp:saved-diagnostics');
      if (legacySaved) {
        return { ...DEFAULT_STATE, favorites: [] };
      }
      return DEFAULT_STATE;
    }
    const parsed = JSON.parse(raw) as Partial<AppPersistState>;
    return {
      ...DEFAULT_STATE,
      ...parsed,
    };
  } catch {
    return DEFAULT_STATE;
  }
}

export function saveAppState(state: AppPersistState) {
  try {
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
  } catch {
    // Silencioso caso armazenamento esteja bloqueado ou cheio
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
