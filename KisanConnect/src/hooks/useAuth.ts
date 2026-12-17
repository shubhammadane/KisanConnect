import { useDB } from '../store/useDB';
import { useSession } from '../services/authService';
import type { User } from '../types';

/** Currently logged-in user (reactive). */
export const useCurrentUser = (): User | null => {
  const userId = useSession((s) => s.userId);
  return useDB((s) => (userId ? s.db.users.find((u) => u.id === userId) ?? null : null));
};
