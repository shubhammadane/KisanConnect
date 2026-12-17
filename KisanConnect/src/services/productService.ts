// Product listing CRUD + marketplace query. Replace bodies with REST calls (/api/listings) later.
import type { AvailabilityType, Category, Grade, Listing } from '../types';
import { getDB, updateDB } from '../store/useDB';
import { nowISO, toKg, uid } from '../utils/helpers';
import { pushNotification } from './notificationService';

export type ListingInput = Omit<Listing, 'id' | 'farmerId' | 'status' | 'createdAt' | 'views'>;

export interface MarketFilters {
  search: string; category: Category | ''; district: string; taluka: string;
  minPrice: string; maxPrice: string; minQtyKg: string; availability: AvailabilityType | '';
  grade: Grade | ''; sort: 'newest' | 'priceAsc' | 'priceDesc' | 'harvestSoon';
}
export const EMPTY_FILTERS: MarketFilters = {
  search: '', category: '', district: '', taluka: '', minPrice: '', maxPrice: '', minQtyKg: '', availability: '', grade: '', sort: 'newest',
};

export const productService = {
  getById: (id: string) => getDB().listings.find((l) => l.id === id),
  byFarmer: (farmerId: string) => getDB().listings.filter((l) => l.farmerId === farmerId && l.status !== 'removed'),
  create(farmerId: string, input: ListingInput): Listing {
    const db = getDB();
    const farmer = db.users.find((u) => u.id === farmerId);
    // Verified farmers publish instantly; unverified farmers' listings go to admin moderation.
    const status = farmer?.verification === 'verified' ? 'active' : 'pendingApproval';
    const listing: Listing = { ...input, id: uid('l'), farmerId, status, createdAt: nowISO(), views: 0 };
    updateDB((d) => {
      d.listings.unshift(listing);
      if (status === 'pendingApproval') d.users.filter((u) => u.role === 'admin').forEach((a) =>
        pushNotification(d, a.id, 'listingApproved', { product: listing.productKey, pending: 1 }, '/admin?tab=listings'));
      // Notify buyers whose open requirements match this product
      d.requirements.filter((r) => r.status === 'open' && r.productKey === listing.productKey && status === 'active')
        .forEach((r) => pushNotification(d, r.buyerId, 'requirement', { product: listing.productKey, business: farmer?.name ?? '' }, `/product/${listing.id}`));
    });
    return listing;
  },
  update: (id: string, input: Partial<ListingInput>) => updateDB((d) => { const l = d.listings.find((x) => x.id === id); if (l) Object.assign(l, input); }),
  remove: (id: string) => updateDB((d) => { d.listings = d.listings.filter((x) => x.id !== id); }),
  toggleActive: (id: string) => updateDB((d) => {
    const l = d.listings.find((x) => x.id === id);
    if (l && (l.status === 'active' || l.status === 'inactive')) l.status = l.status === 'active' ? 'inactive' : 'active';
  }),
  switchAvailability: (id: string) => updateDB((d) => {
    const l = d.listings.find((x) => x.id === id); if (!l) return;
    if (l.availability === 'upcoming') { l.availability = 'ready'; l.dispatchDate = new Date().toISOString().slice(0, 10); l.cropStage = 'harvestReady'; }
    else { l.availability = 'upcoming'; l.harvestDate = l.harvestDate ?? new Date(Date.now() + 7 * 86400000).toISOString().slice(0, 10); }
  }),
  incrementViews: (id: string) => updateDB((d) => { const l = d.listings.find((x) => x.id === id); if (l) l.views += 1; }),
  query(listings: Listing[], f: MarketFilters, nameOf: (l: Listing) => string[], farmerNameOf: (id: string) => string): Listing[] {
    const s = f.search.trim().toLowerCase();
    const res = listings.filter((l) => {
      if (l.status !== 'active') return false;
      if (s) {
        const hay = [...nameOf(l), farmerNameOf(l.farmerId), l.location.district, l.location.taluka, l.location.village, l.description].join(' ').toLowerCase();
        if (!hay.includes(s)) return false;
      }
      if (f.category && l.category !== f.category) return false;
      if (f.district && l.location.district !== f.district) return false;
      if (f.taluka && l.location.taluka !== f.taluka) return false;
      const perKg = l.price / (toKg(1, l.unit));
      if (f.minPrice && perKg < Number(f.minPrice)) return false;
      if (f.maxPrice && perKg > Number(f.maxPrice)) return false;
      if (f.minQtyKg && toKg(l.quantity, l.unit) < Number(f.minQtyKg)) return false;
      if (f.availability && l.availability !== f.availability) return false;
      if (f.grade && l.grade !== f.grade) return false;
      return true;
    });
    const perKg = (l: Listing) => l.price / toKg(1, l.unit);
    const eta = (l: Listing) => (l.availability === 'ready' ? l.dispatchDate : l.harvestDate) ?? '9999';
    res.sort((a, b) => {
      switch (f.sort) {
        case 'priceAsc': return perKg(a) - perKg(b);
        case 'priceDesc': return perKg(b) - perKg(a);
        case 'harvestSoon': return eta(a).localeCompare(eta(b));
        default: return b.createdAt.localeCompare(a.createdAt);
      }
    });
    return res;
  },
};
