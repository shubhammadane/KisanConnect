// Single persisted prototype "database" held in Zustand and saved to LocalStorage.
// Service modules in src/services read and mutate it; components subscribe via hooks.
// To connect a real backend later, replace the service function bodies with API calls.
import { create } from 'zustand';
import { persist, createJSONStorage } from 'zustand/middleware';
import type { Database } from '../types';
import { createSeedDatabase, DB_VERSION } from '../data/seed';

interface DBState {
  db: Database;
  update: (mutator: (draft: Database) => void) => void;
  reset: () => void;
}

const safeStorage = createJSONStorage(() => ({
  getItem: (k: string) => localStorage.getItem(k),
  setItem: (k: string, v: string) => {
    try {
      localStorage.setItem(k, v);
    } catch {
      // Quota exceeded (usually from many large images). Keep app running; data stays in memory.
      console.warn('KisanConnect: LocalStorage is full – recent changes are kept for this session only.');
    }
  },
  removeItem: (k: string) => localStorage.removeItem(k),
}));

export const useDB = create<DBState>()(
  persist(
    (set) => ({
      db: createSeedDatabase(),
      update: (mutator) =>
        set((state) => {
          const draft = structuredClone(state.db);
          mutator(draft);
          return { db: draft };
        }),
      reset: () => set({ db: createSeedDatabase() }),
    }),
    {
      name: 'kisanconnect-db',
      storage: safeStorage,
      version: DB_VERSION,
      migrate: () => ({ db: createSeedDatabase() }) as unknown as DBState,
      partialize: (s) => ({ db: s.db }) as unknown as DBState,
    },
  ),
);

export const getDB = () => useDB.getState().db;
export const updateDB = (mutator: (draft: Database) => void) => useDB.getState().update(mutator);
