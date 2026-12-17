import type { AppNotification, Database, NotificationType } from '../types';
import { getDB, updateDB } from '../store/useDB';
import { nowISO, uid } from '../utils/helpers';

/** Push a notification into a draft DB (used inside other service mutations). */
export const pushNotification = (
  draft: Database, userId: string, type: NotificationType, params: AppNotification['params'] = {}, link?: string,
) => {
  draft.notifications.unshift({ id: uid('n'), userId, type, params, link, read: false, createdAt: nowISO() });
};

export const notificationService = {
  listFor: (userId: string) => getDB().notifications.filter((n) => n.userId === userId),
  markRead: (id: string) => updateDB((d) => { const n = d.notifications.find((x) => x.id === id); if (n) n.read = true; }),
  markAllRead: (userId: string) => updateDB((d) => d.notifications.forEach((n) => { if (n.userId === userId) n.read = true; })),
  clearAll: (userId: string) => updateDB((d) => { d.notifications = d.notifications.filter((n) => n.userId !== userId); }),
  remove: (id: string) => updateDB((d) => { d.notifications = d.notifications.filter((n) => n.id !== id); }),
};
