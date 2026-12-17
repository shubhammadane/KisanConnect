import type { Role } from '../types';
export const dashboardPath = (role: Role) => (role === 'farmer' ? '/farmer' : role === 'buyer' ? '/buyer' : '/admin');
