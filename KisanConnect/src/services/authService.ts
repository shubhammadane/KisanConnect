// Prototype authentication: hard-coded demo accounts + locally registered users.
// Session (user id) is stored in LocalStorage. Replace with FastAPI JWT auth later.
import { create } from 'zustand';
import { persist } from 'zustand/middleware';
import type { BusinessType, Location, Role, User } from '../types';
import { getDB, updateDB } from '../store/useDB';
import { nowISO, uid } from '../utils/helpers';
import { pushNotification } from './notificationService';

interface SessionState { userId: string | null; setUserId: (id: string | null) => void; }
export const useSession = create<SessionState>()(
  persist((set) => ({ userId: null, setUserId: (userId) => set({ userId }) }), { name: 'kisanconnect-session' }),
);

export interface RegisterInput {
  name: string; mobile: string; email: string; password: string; role: Exclude<Role, 'admin'>;
  businessName: string; businessType?: BusinessType; location: Location; address: string;
  photo?: string; documentName?: string;
}

export const authService = {
  login(identifier: string, password: string): { ok: true; user: User } | { ok: false; error: 'invalidCredentials' } {
    const id = identifier.trim().toLowerCase();
    const user = getDB().users.find((u) => (u.email.toLowerCase() === id || u.mobile === id) && u.password === password);
    if (!user) return { ok: false, error: 'invalidCredentials' };
    useSession.getState().setUserId(user.id);
    return { ok: true, user };
  },
  logout() { useSession.getState().setUserId(null); },
  emailExists: (email: string) => getDB().users.some((u) => u.email.toLowerCase() === email.trim().toLowerCase()),
  mobileExists: (mobile: string) => getDB().users.some((u) => u.mobile === mobile.trim()),
  register(input: RegisterInput): User {
    const user: User = {
      id: uid(input.role === 'farmer' ? 'f' : 'b'), ...input, email: input.email.trim().toLowerCase(),
      verification: 'pending', createdAt: nowISO(), savedListingIds: [], recentlyViewedFarmerIds: [],
    };
    updateDB((d) => {
      d.users.push(user);
      d.users.filter((u) => u.role === 'admin').forEach((a) =>
        pushNotification(d, a.id, 'verification', { name: user.name, status: 'pending' }, '/admin?tab=verification'));
      pushNotification(d, user.id, 'verification', { name: user.name, status: 'pending' }, '/profile');
    });
    useSession.getState().setUserId(user.id);
    return user;
  },
};
