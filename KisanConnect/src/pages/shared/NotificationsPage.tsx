import { Bell, CheckCheck, Trash2, X } from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import { useLang } from '../../context/LanguageContext';
import { useCurrentUser } from '../../hooks/useAuth';
import { useDatabase } from '../../hooks/useData';
import { notificationService } from '../../services';
import { EmptyState, PageHeader } from '../../components/common/UI';
import { notificationText } from '../../utils/notificationText';
import { formatDateTime } from '../../utils/helpers';

export default function NotificationsPage() {
  const { t, pn, lang } = useLang();
  const user = useCurrentUser()!;
  const db = useDatabase();
  const navigate = useNavigate();
  const list = db.notifications.filter((n) => n.userId === user.id);
  const unread = list.filter((n) => !n.read).length;
  return (
    <div>
      <PageHeader title={t('notifications.title')} subtitle={`${t('notifications.subtitle')} · ${t('notifications.unreadCount', { n: unread })}`}
        actions={list.length > 0 ? <>
          <button className="btn-outline" onClick={() => notificationService.markAllRead(user.id)} disabled={!unread}><CheckCheck className="h-4 w-4" />{t('notifications.markAll')}</button>
          <button className="btn-danger" onClick={() => notificationService.clearAll(user.id)}><Trash2 className="h-4 w-4" />{t('notifications.clear')}</button>
        </> : undefined} />
      {list.length === 0 ? <EmptyState icon={Bell} title={t('notifications.empty')} /> : (
        <ul className="card divide-y divide-brand-50 overflow-hidden">
          {list.map((n) => (
            <li key={n.id} className={`flex items-start gap-3 p-4 ${n.read ? '' : 'bg-brand-fresh/50'}`}>
              <span className={`mt-1.5 h-2.5 w-2.5 shrink-0 rounded-full ${n.read ? 'bg-gray-200' : 'bg-accent'}`} />
              <button className="flex-1 text-left" onClick={() => { notificationService.markRead(n.id); if (n.link) navigate(n.link); }}>
                <p className={`text-sm ${n.read ? 'text-ink/75' : 'font-semibold text-ink'}`}>{notificationText(n, t, pn)}</p>
                <p className="text-xs text-ink/50">{formatDateTime(n.createdAt, lang)}</p>
              </button>
              {!n.read && <button className="btn-ghost btn-sm" onClick={() => notificationService.markRead(n.id)}>{t('notifications.markRead')}</button>}
              <button className="rounded-lg p-1.5 text-ink/40 hover:bg-red-50 hover:text-red-500" onClick={() => notificationService.remove(n.id)} aria-label={t('common.delete')}><X className="h-4 w-4" /></button>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
