import type { AppNotification } from '../types';
import { CATALOG } from '../data/catalog';

/** Render a notification message in the current language. */
export const notificationText = (n: AppNotification, t: (k: string, v?: Record<string, string | number>) => string, pn: (k: string) => string) => {
  const p: Record<string, string | number> = { ...n.params };
  if (typeof p.product === 'string' && CATALOG.some((c) => c.key === p.product)) p.product = pn(p.product);
  if (typeof p.status === 'string') {
    p.status = n.type === 'verification' ? t(`verification.${p.status}`) : t(`orderStatus.${p.status}`);
  }
  return t(`notifications.${n.type}`, p);
};
