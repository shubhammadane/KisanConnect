import type { BulkRequirement } from '../types';
import { getDB, updateDB } from '../store/useDB';
import { nowISO, uid } from '../utils/helpers';
import { pushNotification } from './notificationService';

export type RequirementInput = Omit<BulkRequirement, 'id' | 'buyerId' | 'status' | 'createdAt'>;

export const requirementService = {
  all: () => getDB().requirements,
  create: (buyerId: string, input: RequirementInput) => updateDB((d) => {
    const r: BulkRequirement = { ...input, id: uid('q'), buyerId, status: 'open', createdAt: nowISO() };
    d.requirements.unshift(r);
    // Notify farmers who have active listings of the same product
    const farmerIds = new Set(d.listings.filter((l) => l.productKey === r.productKey && l.status === 'active').map((l) => l.farmerId));
    farmerIds.forEach((f) => pushNotification(d, f, 'requirement', { product: r.productKey, business: r.businessName }, '/requirements'));
  }),
  toggleStatus: (id: string) => updateDB((d) => { const r = d.requirements.find((x) => x.id === id); if (r) r.status = r.status === 'open' ? 'closed' : 'open'; }),
  remove: (id: string) => updateDB((d) => { d.requirements = d.requirements.filter((x) => x.id !== id); }),
};
