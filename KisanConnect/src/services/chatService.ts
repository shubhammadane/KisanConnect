// Enquiries, direct chat and price negotiation. Swap for WebSocket/REST endpoints later.
import type { Conversation, Database, Offer, Order } from '../types';
import { getDB, updateDB } from '../store/useDB';
import { nowISO, uid } from '../utils/helpers';
import { pushNotification } from './notificationService';

const other = (c: Conversation, userId: string) => (userId === c.farmerId ? c.buyerId : c.farmerId);
const nameOf = (d: Database, id: string) => d.users.find((u) => u.id === id)?.name ?? '';
const productOf = (d: Database, c: Conversation) => d.listings.find((l) => l.id === c.listingId)?.productKey ?? '';

export const nextOrderId = (d: Database) => {
  const max = d.orders.reduce((m, o) => Math.max(m, Number(o.id.split('-').pop()) || 0), 100);
  return `KC-${new Date().getFullYear()}-${String(max + 1).padStart(4, '0')}`;
};

export const chatService = {
  forUser: (userId: string) => getDB().conversations
    .filter((c) => c.farmerId === userId || c.buyerId === userId)
    .sort((a, b) => b.updatedAt.localeCompare(a.updatedAt)),

  /** Buyer starts (or continues) an enquiry on a listing. Returns conversation id. */
  startEnquiry(listingId: string, buyerId: string, text: string, offer?: Omit<Offer, 'id' | 'byUserId' | 'status'>): string {
    const db = getDB();
    const listing = db.listings.find((l) => l.id === listingId);
    if (!listing) throw new Error('listing-not-found');
    const existing = db.conversations.find((c) => c.listingId === listingId && c.buyerId === buyerId && c.negotiationStatus !== 'dealConfirmed');
    const convId = existing?.id ?? uid('c');
    updateDB((d) => {
      let c = d.conversations.find((x) => x.id === convId);
      if (!c) {
        c = { id: convId, listingId, farmerId: listing.farmerId, buyerId, messages: [], enquiryStatus: 'pending', negotiationStatus: 'open',
          unread: { [listing.farmerId]: 0, [buyerId]: 0 }, createdAt: nowISO(), updatedAt: nowISO() };
        d.conversations.unshift(c);
        pushNotification(d, listing.farmerId, 'enquiry', { name: nameOf(d, buyerId), product: listing.productKey }, `/messages/${convId}`);
      }
      if (text.trim()) c.messages.push({ id: uid('m'), senderId: buyerId, kind: 'text', text: text.trim(), createdAt: nowISO() });
      if (offer) {
        c.messages.forEach((m) => { if (m.offer && m.offer.status === 'pending') m.offer.status = 'countered'; });
        c.messages.push({ id: uid('m'), senderId: buyerId, kind: 'offer', text: '', createdAt: nowISO(), offer: { ...offer, id: uid('o'), byUserId: buyerId, status: 'pending' } });
      }
      c.unread[listing.farmerId] = (c.unread[listing.farmerId] ?? 0) + 1;
      c.updatedAt = nowISO();
    });
    return convId;
  },

  /** Farmer offers a matching listing to a buyer's bulk requirement (opens a conversation). */
  farmerRespondToRequirement(farmerId: string, buyerId: string, listingId: string, text: string, offer?: { price: number; quantity: number; deliveryDate: string }): string {
    const db = getDB();
    const existing = db.conversations.find((c) => c.listingId === listingId && c.buyerId === buyerId && c.negotiationStatus !== 'dealConfirmed');
    const convId = existing?.id ?? uid('c');
    updateDB((d) => {
      let c = d.conversations.find((x) => x.id === convId);
      if (!c) {
        c = { id: convId, listingId, farmerId, buyerId, messages: [], enquiryStatus: 'accepted', negotiationStatus: 'open', unread: { [farmerId]: 0, [buyerId]: 0 }, createdAt: nowISO(), updatedAt: nowISO() };
        d.conversations.unshift(c);
      }
      if (text.trim()) c.messages.push({ id: uid('m'), senderId: farmerId, kind: 'text', text: text.trim(), createdAt: nowISO() });
      if (offer) {
        c.messages.forEach((m) => { if (m.offer && m.offer.status === 'pending') m.offer.status = 'countered'; });
        c.messages.push({ id: uid('m'), senderId: farmerId, kind: 'offer', text: '', createdAt: nowISO(), offer: { ...offer, id: uid('o'), byUserId: farmerId, status: 'pending' } });
      }
      c.unread[buyerId] = (c.unread[buyerId] ?? 0) + 1;
      c.updatedAt = nowISO();
      const l = d.listings.find((x) => x.id === listingId);
      pushNotification(d, buyerId, offer ? 'counterOffer' : 'reply', { name: nameOf(d, farmerId), product: l?.productKey ?? '', price: offer?.price ?? 0 }, `/messages/${convId}`);
    });
    return convId;
  },

  sendMessage: (convId: string, senderId: string, text: string) => updateDB((d) => {
    const c = d.conversations.find((x) => x.id === convId); if (!c || !text.trim()) return;
    c.messages.push({ id: uid('m'), senderId, kind: 'text', text: text.trim(), createdAt: nowISO() });
    const to = other(c, senderId);
    c.unread[to] = (c.unread[to] ?? 0) + 1;
    c.updatedAt = nowISO();
    // A farmer replying to a pending enquiry implicitly accepts it.
    if (senderId === c.farmerId && c.enquiryStatus === 'pending') c.enquiryStatus = 'accepted';
    const recent = d.notifications.find((n) => n.userId === to && n.type === 'reply' && !n.read && n.link === `/messages/${convId}`);
    if (!recent) pushNotification(d, to, 'reply', { name: nameOf(d, senderId), product: productOf(d, c) }, `/messages/${convId}`);
  }),

  makeOffer: (convId: string, byUserId: string, price: number, quantity: number, deliveryDate: string) => updateDB((d) => {
    const c = d.conversations.find((x) => x.id === convId); if (!c) return;
    c.messages.forEach((m) => { if (m.offer && m.offer.status === 'pending') m.offer.status = 'countered'; });
    c.messages.push({ id: uid('m'), senderId: byUserId, kind: 'offer', text: '', createdAt: nowISO(), offer: { id: uid('o'), byUserId, price, quantity, deliveryDate, status: 'pending' } });
    c.negotiationStatus = 'open';
    c.agreedOfferId = undefined;
    if (byUserId === c.farmerId && c.enquiryStatus === 'pending') c.enquiryStatus = 'accepted';
    const to = other(c, byUserId);
    c.unread[to] = (c.unread[to] ?? 0) + 1;
    c.updatedAt = nowISO();
    pushNotification(d, to, 'counterOffer', { name: nameOf(d, byUserId), product: productOf(d, c), price }, `/messages/${convId}`);
  }),

  respondOffer: (convId: string, offerId: string, userId: string, accept: boolean) => updateDB((d) => {
    const c = d.conversations.find((x) => x.id === convId); if (!c) return;
    const msg = c.messages.find((m) => m.offer?.id === offerId);
    if (!msg?.offer || msg.offer.status !== 'pending' || msg.offer.byUserId === userId) return;
    msg.offer.status = accept ? 'accepted' : 'rejected';
    c.messages.push({ id: uid('m'), senderId: 'system', kind: 'system', text: accept ? 'offerAccepted' : 'offerRejected', createdAt: nowISO() });
    if (accept) { c.negotiationStatus = 'agreed'; c.agreedOfferId = offerId; }
    const to = other(c, userId);
    c.unread[to] = (c.unread[to] ?? 0) + 1;
    c.updatedAt = nowISO();
    pushNotification(d, to, accept ? 'offerAccepted' : 'offerRejected', { name: nameOf(d, userId), product: productOf(d, c) }, `/messages/${convId}`);
  }),

  setEnquiryStatus: (convId: string, status: 'accepted' | 'rejected') => updateDB((d) => {
    const c = d.conversations.find((x) => x.id === convId); if (!c) return;
    c.enquiryStatus = status;
    if (status === 'rejected') c.negotiationStatus = 'rejected';
    c.messages.push({ id: uid('m'), senderId: 'system', kind: 'system', text: status === 'accepted' ? 'enquiryAccepted' : 'enquiryRejected', createdAt: nowISO() });
    c.updatedAt = nowISO();
    c.unread[c.buyerId] = (c.unread[c.buyerId] ?? 0) + 1;
    pushNotification(d, c.buyerId, 'reply', { name: nameOf(d, c.farmerId), product: productOf(d, c) }, `/messages/${convId}`);
  }),

  markRead: (convId: string, userId: string) => {
    const c = getDB().conversations.find((x) => x.id === convId);
    if (c && (c.unread[userId] ?? 0) > 0) updateDB((d) => { const cc = d.conversations.find((x) => x.id === convId); if (cc) cc.unread[userId] = 0; });
  },

  /** Create a confirmed order from the agreed offer. Total = quantity × final agreed price. */
  confirmDeal(convId: string): string | null {
    const db = getDB();
    const c = db.conversations.find((x) => x.id === convId);
    if (!c || c.negotiationStatus !== 'agreed' || !c.agreedOfferId) return null;
    const offer = c.messages.find((m) => m.offer?.id === c.agreedOfferId)?.offer;
    const listing = db.listings.find((l) => l.id === c.listingId);
    if (!offer || !listing) return null;
    const orderId = nextOrderId(db);
    const order: Order = {
      id: orderId, conversationId: c.id, listingId: listing.id, farmerId: c.farmerId, buyerId: c.buyerId,
      productKey: listing.productKey, productName: listing.customName, quantity: offer.quantity, unit: listing.unit,
      price: offer.price, total: Math.round(offer.quantity * offer.price * 100) / 100, deliveryDate: offer.deliveryDate,
      status: 'confirmed', createdAt: nowISO(), history: [{ status: 'pending', at: c.createdAt }, { status: 'negotiation', at: c.createdAt }, { status: 'confirmed', at: nowISO() }],
    };
    updateDB((d) => {
      d.orders.unshift(order);
      const cc = d.conversations.find((x) => x.id === convId)!;
      cc.negotiationStatus = 'dealConfirmed'; cc.orderId = orderId; cc.updatedAt = nowISO();
      cc.messages.push({ id: uid('m'), senderId: 'system', kind: 'system', text: 'dealConfirmed', createdAt: nowISO() });
      [c.farmerId, c.buyerId].forEach((u) => pushNotification(d, u, 'dealConfirmed', { orderId }, `/orders/${orderId}`));
    });
    return orderId;
  },
};
