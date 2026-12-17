import { useDB } from '../store/useDB';
import type { Database } from '../types';

/** Subscribe to the whole prototype database (re-renders on any change). */
export const useDatabase = (): Database => useDB((s) => s.db);
