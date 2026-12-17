import { getDB, updateDB } from '../store/useDB';
import { nowISO, uid } from '../utils/helpers';
import { pushNotification } from './notificationService';

export const reviewService = {
  forUser: (userId: string) => getDB().reviews.filter((r) => r.toUserId === userId).sort((a, b) => b.createdAt.localeCompare(a.createdAt)),
  average: (userId: string) => {
    const rs = getDB().reviews.filter((r) => r.toUserId === userId);
    return { avg: rs.length ? rs.reduce((s, r) => s + r.rating, 0) / rs.length : 0, count: rs.length };
  },
  hasReviewed: (orderId: string, fromUserId: string) => getDB().reviews.some((r) => r.orderId === orderId && r.fromUserId === fromUserId),
  add: (orderId: string, fromUserId: string, toUserId: string, rating: number, comment: string) => updateDB((d) => {
    if (d.reviews.some((r) => r.orderId === orderId && r.fromUserId === fromUserId)) return;
    d.reviews.unshift({ id: uid('r'), orderId, fromUserId, toUserId, rating, comment, createdAt: nowISO() });
    pushNotification(d, toUserId, 'review', { name: d.users.find((u) => u.id === fromUserId)?.name ?? '', rating }, '/reviews');
  }),
};
