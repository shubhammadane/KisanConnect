import { Navigate, Outlet, useLocation } from 'react-router-dom';
import { ShieldAlert } from 'lucide-react';
import { useCurrentUser } from '../hooks/useAuth';
import { useLang } from '../context/LanguageContext';
import type { Role } from '../types';
import { dashboardPath } from '../utils/roles';
import { Link } from 'react-router-dom';

/** Guards routes by login state and (optionally) by role. */
export default function ProtectedRoute({ roles }: { roles?: Role[] }) {
  const user = useCurrentUser();
  const location = useLocation();
  const { t } = useLang();
  if (!user) return <Navigate to="/login" replace state={{ from: location.pathname + location.search }} />;
  if (roles && !roles.includes(user.role)) {
    return (
      <div className="card mx-auto mt-10 max-w-md p-8 text-center">
        <ShieldAlert className="mx-auto h-10 w-10 text-accent" />
        <h1 className="mt-3 text-xl font-bold text-brand-700">{t('common.accessDenied')}</h1>
        <p className="mt-1 text-sm text-ink/70">{t('common.accessDeniedText')}</p>
        <Link to={dashboardPath(user.role)} className="btn-primary mt-5">{t('nav.dashboard')}</Link>
      </div>
    );
  }
  return <Outlet />;
}
