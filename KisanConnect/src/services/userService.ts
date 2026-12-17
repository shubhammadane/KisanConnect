import type { User } from '../types';
import { getDB, updateDB } from '../store/useDB';
import { nowISO, uid } from '../utils/helpers';

export const userService = {
  getById: (id: string) => getDB().users.find((u) => u.id === id),
  farmers: () => getDB().users.filter((u) => u.role === 'farmer'),
  buyers: () => getDB().users.filter((u) => u.role === 'buyer'),
  updateProfile: (id: string, patch: Partial<Pick<User, 'name' | 'mobile' | 'businessName' | 'businessType' | 'location' | 'address' | 'photo' | 'documentName'>>) =>
    updateDB((d) => { const u = d.users.find((x) => x.id === id); if (u) Object.assign(u, patch); }),
  toggleSaved: (userId: string, listingId: string) =>
    updateDB((d) => {
      const u = d.users.find((x) => x.id === userId); if (!u) return;
      u.savedListingIds = u.savedListingIds.includes(listingId) ? u.savedListingIds.filter((x) => x !== listingId) : [listingId, ...u.savedListingIds];
    }),
  addRecentlyViewedFarmer: (userId: string, farmerId: string) =>
    updateDB((d) => {
      const u = d.users.find((x) => x.id === userId); if (!u || u.role !== 'buyer') return;
      u.recentlyViewedFarmerIds = [farmerId, ...u.recentlyViewedFarmerIds.filter((x) => x !== farmerId)].slice(0, 8);
    }),
  submitContact: (name: string, email: string, message: string) =>
    updateDB((d) => { d.contacts.unshift({ id: uid('ct'), name, email, message, createdAt: nowISO() }); }),
  submitComplaint: (fromUserId: string, subject: string, message: string, againstUserId?: string, listingId?: string) =>
    updateDB((d) => { d.complaints.unshift({ id: uid('cp'), fromUserId, subject, message, againstUserId, listingId, status: 'open', createdAt: nowISO() }); }),
  reportListing: (listingId: string, byUserId: string, reason: string) =>
    updateDB((d) => { d.reports.unshift({ id: uid('rp'), listingId, byUserId, reason, status: 'open', createdAt: nowISO() }); }),
};
