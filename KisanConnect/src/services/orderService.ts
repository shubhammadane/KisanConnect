import type { OrderStatus } from '../types';
import { getDB, updateDB } from '../store/useDB';
import { nowISO } from '../utils/helpers';
import { pushNotification } from './notificationService';

export const ORDER_FLOW: OrderStatus[] = ['pending', 'negotiation', 'confirmed', 'preparing', 'readyForDispatch', 'delivered'];

export const orderService = {
  forUser: (userId: string) => getDB().orders.filter((o) => o.farmerId === userId || o.buyerId === userId)
    .sort((a, b) => b.createdAt.localeCompare(a.createdAt)),
  getById: (id: string) => getDB().orders.find((o) => o.id === id),
  nextStatus: (s: OrderStatus): OrderStatus | null => {
    const i = ORDER_FLOW.indexOf(s);
    return i >= 0 && i < ORDER_FLOW.length - 1 ? ORDER_FLOW[i + 1] : null;
  },
  setStatus: (id: string, status: OrderStatus, byUserId: string) => updateDB((d) => {
    const o = d.orders.find((x) => x.id === id); if (!o) return;
    o.status = status; o.history.push({ status, at: nowISO() });
    const to = byUserId === o.farmerId ? o.buyerId : o.farmerId;
    pushNotification(d, to, 'orderStatus', { orderId: o.id, status }, `/orders/${o.id}`);
    if (byUserId !== o.farmerId && byUserId !== o.buyerId) pushNotification(d, o.farmerId, 'orderStatus', { orderId: o.id, status }, `/orders/${o.id}`);
  }),
};
