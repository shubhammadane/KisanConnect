import type { VerificationStatus } from '../types';
import { updateDB, useDB } from '../store/useDB';
import { pushNotification } from './notificationService';

export const adminService = {
  setVerification: (userId: string, status: VerificationStatus) => updateDB((d) => {
    const u = d.users.find((x) => x.id === userId); if (!u) return;
    u.verification = status;
    pushNotification(d, u.id, 'verification', { name: u.name, status }, '/profile');
    if (status === 'verified') d.listings.forEach((l) => {
      if (l.farmerId === u.id && l.status === 'pendingApproval') { l.status = 'active'; pushNotification(d, u.id, 'listingApproved', { product: l.productKey }, '/farmer/listings'); }
    });
  }),
  approveListing: (listingId: string) => updateDB((d) => {
    const l = d.listings.find((x) => x.id === listingId); if (!l) return;
    l.status = 'active';
    pushNotification(d, l.farmerId, 'listingApproved', { product: l.productKey }, '/farmer/listings');
  }),
  removeListing: (listingId: string) => updateDB((d) => {
    const l = d.listings.find((x) => x.id === listingId); if (!l) return;
    l.status = 'removed';
    d.reports.forEach((r) => { if (r.listingId === listingId) r.status = 'resolved'; });
    pushNotification(d, l.farmerId, 'listingRemoved', { product: l.productKey }, '/farmer/listings');
  }),
  restoreListing: (listingId: string) => updateDB((d) => { const l = d.listings.find((x) => x.id === listingId); if (l) l.status = 'active'; }),
  resolveReport: (id: string) => updateDB((d) => { const r = d.reports.find((x) => x.id === id); if (r) r.status = 'resolved'; }),
  setComplaintStatus: (id: string, status: 'open' | 'resolved' | 'dismissed') =>
    updateDB((d) => { const c = d.complaints.find((x) => x.id === id); if (c) c.status = status; }),
  resetDemoData: () => useDB.getState().reset(),
};
