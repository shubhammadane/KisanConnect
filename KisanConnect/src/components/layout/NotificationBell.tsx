import { Bell, CheckCheck, Trash2 } from 'lucide-react';
import { useEffect, useRef, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useLang } from '../../context/LanguageContext';
import { useDB } from '../../store/useDB';
import { notificationService } from '../../services';
import { notificationText } from '../../utils/notificationText';
import { formatDateTime } from '../../utils/helpers';

export default function NotificationBell({ userId }: { userId: string }) {
  const { t, pn, lang } = useLang();
  const navigate = useNavigate();
  const all = useDB((s) => s.db.notifications);
  const list = all.filter((n) => n.userId === userId);
  const unread = list.filter((n) => !n.read).length;
  const [open, setOpen] = useState(false);
  const ref = useRef<HTMLDivElement>(null);
  useEffect(() => {
    const h = (e: MouseEvent) => { if (ref.current && !ref.current.contains(e.target as Node)) setOpen(false); };
    document.addEventListener('mousedown', h);
    return () => document.removeEventListener('mousedown', h);
  }, []);
  return (
    <div className="relative" ref={ref}>
      <button onClick={() => setOpen((o) => !o)} className="relative rounded-xl p-2 text-brand-700 hover:bg-brand-50" aria-label={t('nav.notifications')}>
        <Bell className="h-5 w-5" />
        {unread > 0 && <span className="absolute -right-0.5 -top-0.5 flex h-5 min-w-5 items-center justify-center rounded-full bg-accent px-1 text-[10px] font-bold text-white">{unread > 9 ? '9+' : unread}</span>}
      </button>
      {open && (
        <div className="animate-fadeUp absolute right-0 z-50 mt-2 w-[22rem] max-w-[calc(100vw-2rem)] overflow-hidden rounded-2xl border border-brand-100 bg-white shadow-lift">
          <div className="flex items-center justify-between border-b border-brand-100 px-4 py-3">
            <p className="font-semibold text-brand-700">{t('notifications.title')} {unread > 0 && <span className="text-xs font-normal text-ink/60">· {t('notifications.unreadCount', { n: unread })}</span>}</p>
            <div className="flex gap-1">
              <button onClick={() => notificationService.markAllRead(userId)} className="rounded-lg p-1.5 text-brand hover:bg-brand-50" title={t('notifications.markAll')} aria-label={t('notifications.markAll')}><CheckCheck className="h-4 w-4" /></button>
              <button onClick={() => notificationService.clearAll(userId)} className="rounded-lg p-1.5 text-red-500 hover:bg-red-50" title={t('notifications.clear')} aria-label={t('notifications.clear')}><Trash2 className="h-4 w-4" /></button>
            </div>
          </div>
          <div className="max-h-96 overflow-y-auto">
            {list.length === 0 && <p className="px-4 py-8 text-center text-sm text-ink/60">{t('notifications.empty')}</p>}
            {list.slice(0, 12).map((n) => (
              <button key={n.id} onClick={() => { notificationService.markRead(n.id); setOpen(false); if (n.link) navigate(n.link); }}
                className={`flex w-full gap-3 border-b border-gray-50 px-4 py-3 text-left hover:bg-brand-50 ${n.read ? '' : 'bg-brand-fresh/60'}`}>
                <span className={`mt-1.5 h-2 w-2 shrink-0 rounded-full ${n.read ? 'bg-transparent' : 'bg-accent'}`} />
                <span className="flex-1">
                  <span className="block text-sm text-ink">{notificationText(n, t, pn)}</span>
                  <span className="text-[11px] text-ink/50">{formatDateTime(n.createdAt, lang)}</span>
                </span>
              </button>
            ))}
          </div>
          <Link to="/notifications" onClick={() => setOpen(false)} className="block bg-brand-50 py-2.5 text-center text-sm font-semibold text-brand hover:bg-brand-100">{t('common.viewAll')}</Link>
        </div>
      )}
    </div>
  );
}
