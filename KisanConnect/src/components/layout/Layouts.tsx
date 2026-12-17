import { NavLink, Outlet } from 'react-router-dom';
import Navbar from './Navbar';
import Footer from './Footer';
import { useLang } from '../../context/LanguageContext';
import { useCurrentUser } from '../../hooks/useAuth';
import { useDB } from '../../store/useDB';
import { sidebarFor } from './navConfig';
import Avatar from '../common/Avatar';
import { VerificationBadge } from '../common/Badges';

export function PublicLayout() {
  return (
    <div className="flex min-h-screen flex-col">
      <Navbar />
      <main className="flex-1"><Outlet /></main>
      <Footer />
    </div>
  );
}

export function AppLayout() {
  const { t } = useLang();
  const user = useCurrentUser();
  const db = useDB((s) => s.db);
  if (!user) return null;
  const counts = {
    messages: db.conversations.reduce((s, c) => s + (c.farmerId === user.id || c.buyerId === user.id ? c.unread[user.id] ?? 0 : 0), 0),
    enquiries: db.conversations.filter((c) => c.farmerId === user.id && c.enquiryStatus === 'pending').length,
    notifications: db.notifications.filter((n) => n.userId === user.id && !n.read).length,
  };
  return (
    <div className="flex min-h-screen flex-col">
      <Navbar />
      <div className="container-kc flex flex-1 gap-6 py-6">
        <aside className="sticky top-20 hidden h-[calc(100vh-6rem)] w-60 shrink-0 flex-col overflow-y-auto lg:flex no-print">
          <div className="card mb-3 flex items-center gap-3 p-3">
            <Avatar name={user.name} src={user.photo} size={40} />
            <div className="min-w-0">
              <p className="truncate text-sm font-semibold">{user.name}</p>
              <p className="truncate text-xs text-ink/60">{t(`roles.${user.role}`)}</p>
              {user.role !== 'admin' && <div className="mt-1"><VerificationBadge status={user.verification} /></div>}
            </div>
          </div>
          <nav className="card flex flex-col gap-0.5 p-2" aria-label={t('nav.menu')}>
            {sidebarFor(user.role).map((item) => {
              const n = item.badge ? counts[item.badge] : 0;
              return (
                <NavLink key={item.to} to={item.to} end
                  className={({ isActive }) => `flex items-center gap-3 rounded-xl px-3 py-2.5 text-sm font-medium transition ${isActive ? 'bg-brand text-white shadow-sm' : 'text-ink/75 hover:bg-brand-50 hover:text-brand-700'}`}>
                  {({ isActive }) => (<>
                    <item.icon className="h-4 w-4 shrink-0" />
                    <span className="flex-1 truncate">{t(item.label)}</span>
                    {n > 0 && <span className={`rounded-full px-1.5 text-[10px] font-bold ${isActive ? 'bg-white text-brand' : 'bg-accent text-white'}`}>{n}</span>}
                  </>)}
                </NavLink>
              );
            })}
          </nav>
          <p className="mt-3 px-2 text-[11px] text-ink/50">{t('app.prototypeNote')}</p>
        </aside>
        <main className="min-w-0 flex-1 animate-fadeUp"><Outlet /></main>
      </div>
    </div>
  );
}
