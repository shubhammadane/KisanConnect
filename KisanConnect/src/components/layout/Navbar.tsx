import { ChevronDown, LayoutDashboard, LogOut, Menu, User as UserIcon, X } from 'lucide-react';
import { useEffect, useRef, useState } from 'react';
import { Link, NavLink, useLocation, useNavigate } from 'react-router-dom';
import Logo from './Logo';
import LanguageSwitcher from './LanguageSwitcher';
import NotificationBell from './NotificationBell';
import Avatar from '../common/Avatar';
import { useLang } from '../../context/LanguageContext';
import { useCurrentUser } from '../../hooks/useAuth';
import { authService } from '../../services';
import { useToast } from '../../context/ToastContext';
import { dashboardPath } from '../../utils/roles';
import { sidebarFor } from './navConfig';

const publicLinks = [
  { to: '/', label: 'nav.home', end: true },
  { to: '/marketplace', label: 'nav.marketplace' },
  { to: '/about', label: 'nav.about' },
  { to: '/contact', label: 'nav.contact' },
];

export default function Navbar() {
  const { t } = useLang();
  const user = useCurrentUser();
  const navigate = useNavigate();
  const toast = useToast();
  const location = useLocation();
  const [mobile, setMobile] = useState(false);
  const [menu, setMenu] = useState(false);
  const menuRef = useRef<HTMLDivElement>(null);

  useEffect(() => { setMobile(false); setMenu(false); }, [location.pathname]);
  useEffect(() => {
    const h = (e: MouseEvent) => { if (menuRef.current && !menuRef.current.contains(e.target as Node)) setMenu(false); };
    document.addEventListener('mousedown', h);
    return () => document.removeEventListener('mousedown', h);
  }, []);

  const logout = () => { authService.logout(); toast(t('auth.loggedOut'), 'info'); navigate('/'); };
  const linkCls = ({ isActive }: { isActive: boolean }) =>
    `rounded-lg px-3 py-2 text-sm font-medium transition ${isActive ? 'bg-brand-fresh text-brand-700' : 'text-ink/75 hover:bg-brand-50 hover:text-brand-700'}`;

  return (
    <header className="sticky top-0 z-40 border-b border-brand-100 bg-white/90 backdrop-blur no-print">
      <div className="container-kc flex h-16 items-center gap-3">
        <Logo />
        <nav className="ml-6 hidden items-center gap-1 lg:flex" aria-label={t('nav.mainMenu')}>
          {publicLinks.map((l) => <NavLink key={l.to} to={l.to} end={l.end} className={linkCls}>{t(l.label)}</NavLink>)}
          {user && <NavLink to={dashboardPath(user.role)} className={linkCls}>{t('nav.dashboard')}</NavLink>}
        </nav>
        <div className="ml-auto flex items-center gap-2">
          <LanguageSwitcher className="hidden sm:flex" />
          {user ? (
            <>
              <NotificationBell userId={user.id} />
              <div className="relative" ref={menuRef}>
                <button onClick={() => setMenu((m) => !m)} className="flex items-center gap-2 rounded-xl p-1 pr-2 hover:bg-brand-50" aria-label={t('nav.account')}>
                  <Avatar name={user.name} src={user.photo} size={34} />
                  <span className="hidden max-w-[9rem] truncate text-sm font-semibold text-ink md:block">{user.name}</span>
                  <ChevronDown className="hidden h-4 w-4 text-ink/60 md:block" />
                </button>
                {menu && (
                  <div className="animate-fadeUp absolute right-0 z-50 mt-2 w-60 overflow-hidden rounded-2xl border border-brand-100 bg-white py-1 shadow-lift">
                    <div className="border-b border-brand-50 px-4 py-3">
                      <p className="truncate text-sm font-semibold">{user.name}</p>
                      <p className="truncate text-xs text-ink/60">{t(`roles.${user.role}`)} · {user.businessName}</p>
                    </div>
                    <Link to={dashboardPath(user.role)} className="flex items-center gap-2 px-4 py-2.5 text-sm hover:bg-brand-50"><LayoutDashboard className="h-4 w-4 text-brand" />{t('nav.dashboard')}</Link>
                    <Link to="/profile" className="flex items-center gap-2 px-4 py-2.5 text-sm hover:bg-brand-50"><UserIcon className="h-4 w-4 text-brand" />{t('nav.profile')}</Link>
                    <button onClick={logout} className="flex w-full items-center gap-2 px-4 py-2.5 text-sm text-red-600 hover:bg-red-50"><LogOut className="h-4 w-4" />{t('nav.logout')}</button>
                  </div>
                )}
              </div>
            </>
          ) : (
            <div className="hidden items-center gap-2 sm:flex">
              <Link to="/login" className="btn-ghost">{t('nav.login')}</Link>
              <Link to="/register" className="btn-primary">{t('nav.register')}</Link>
            </div>
          )}
          <button onClick={() => setMobile((m) => !m)} className="rounded-xl p-2 text-brand-700 hover:bg-brand-50 lg:hidden" aria-label={t('nav.menu')}>
            {mobile ? <X className="h-6 w-6" /> : <Menu className="h-6 w-6" />}
          </button>
        </div>
      </div>
      {mobile && (
        <div className="animate-fadeUp border-t border-brand-100 bg-white lg:hidden">
          <div className="container-kc flex flex-col gap-1 py-3">
            <LanguageSwitcher className="mb-2 sm:hidden" />
            {publicLinks.map((l) => <NavLink key={l.to} to={l.to} end={l.end} className={linkCls}>{t(l.label)}</NavLink>)}
            {user && sidebarFor(user.role).map((l) => <NavLink key={l.to} to={l.to} end className={linkCls}>{t(l.label)}</NavLink>)}
            {!user && (
              <div className="mt-2 grid grid-cols-2 gap-2">
                <Link to="/login" className="btn-outline">{t('nav.login')}</Link>
                <Link to="/register" className="btn-primary">{t('nav.register')}</Link>
              </div>
            )}
            {user && <button onClick={logout} className="btn-danger mt-2">{t('nav.logout')}</button>}
          </div>
        </div>
      )}
    </header>
  );
}
