import { Eye, EyeOff, KeyRound, LogIn, ShieldCheck, Store, Tractor } from 'lucide-react';
import { useState } from 'react';
import { useForm } from 'react-hook-form';
import { Link, Navigate, useLocation, useNavigate } from 'react-router-dom';
import { useLang } from '../../context/LanguageContext';
import { useToast } from '../../context/ToastContext';
import { useCurrentUser } from '../../hooks/useAuth';
import { authService } from '../../services';
import { DEMO_ACCOUNTS } from '../../data/seed';
import { dashboardPath } from '../../utils/roles';
import Logo from '../../components/layout/Logo';

interface Form { identifier: string; password: string }

export default function LoginPage() {
  const { t } = useLang();
  const toast = useToast();
  const navigate = useNavigate();
  const location = useLocation();
  const user = useCurrentUser();
  const [show, setShow] = useState(false);
  const [error, setError] = useState('');
  const { register, handleSubmit, setValue, formState: { errors } } = useForm<Form>({ defaultValues: { identifier: '', password: '' } });
  const from = (location.state as { from?: string } | null)?.from;

  if (user) return <Navigate to={from ?? dashboardPath(user.role)} replace />;

  const onSubmit = (data: Form) => {
    const res = authService.login(data.identifier, data.password);
    if (!res.ok) { setError(t('validation.invalidCredentials')); return; }
    toast(t('auth.welcomeBack', { name: res.user.name }));
    navigate(from ?? dashboardPath(res.user.role), { replace: true });
  };
  const icons = { farmer: Tractor, buyer: Store, admin: ShieldCheck };

  return (
    <div className="container-kc grid items-start gap-8 py-10 lg:grid-cols-2 lg:py-16">
      <div className="card mx-auto w-full max-w-md p-7">
        <div className="mb-6"><Logo /></div>
        <h1 className="text-2xl font-bold text-brand-700">{t('auth.loginTitle')}</h1>
        <p className="mt-1 text-sm text-ink/70">{t('auth.loginSubtitle')}</p>
        <form onSubmit={handleSubmit(onSubmit)} className="mt-6 space-y-4" noValidate>
          <div>
            <label className="label" htmlFor="identifier">{t('auth.identifier')}</label>
            <input id="identifier" className={`input ${errors.identifier ? 'input-error' : ''}`} autoComplete="username" {...register('identifier', { required: t('validation.required') })} />
            {errors.identifier && <p className="field-error">{errors.identifier.message}</p>}
          </div>
          <div>
            <label className="label" htmlFor="password">{t('auth.password')}</label>
            <div className="relative">
              <input id="password" type={show ? 'text' : 'password'} className={`input pr-10 ${errors.password ? 'input-error' : ''}`} autoComplete="current-password" {...register('password', { required: t('validation.required') })} />
              <button type="button" onClick={() => setShow((s) => !s)} className="absolute right-3 top-1/2 -translate-y-1/2 text-ink/50" aria-label="toggle password">{show ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}</button>
            </div>
            {errors.password && <p className="field-error">{errors.password.message}</p>}
          </div>
          {error && <p className="rounded-xl bg-red-50 px-3 py-2 text-sm text-red-600">{error}</p>}
          <button className="btn-primary w-full"><LogIn className="h-4 w-4" />{t('auth.loginBtn')}</button>
        </form>
        <p className="mt-5 text-center text-sm text-ink/70">{t('auth.noAccount')} <Link to="/register" className="font-semibold text-brand hover:underline">{t('auth.createAccount')}</Link></p>
      </div>
      <div className="mx-auto w-full max-w-md">
        <div className="rounded-3xl bg-brand-fresh p-6">
          <h2 className="flex items-center gap-2 font-semibold text-brand-700"><KeyRound className="h-5 w-5" />{t('auth.demoTitle')}</h2>
          <p className="mt-1 text-sm text-ink/70">{t('auth.demoHint')}</p>
          <div className="mt-4 space-y-3">
            {DEMO_ACCOUNTS.map((a) => {
              const I = icons[a.role];
              return (
                <button key={a.role} type="button" onClick={() => { setValue('identifier', a.email); setValue('password', a.password); setError(''); }}
                  className="card flex w-full items-center gap-3 p-4 text-left transition hover:-translate-y-0.5 hover:shadow-lift">
                  <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-brand text-white"><I className="h-5 w-5" /></div>
                  <div className="min-w-0 flex-1">
                    <p className="text-xs font-semibold uppercase tracking-wide text-accent-dark">{t(`roles.${a.role}`)}</p>
                    <p className="truncate text-sm font-semibold">{a.name}</p>
                    <p className="truncate font-mono text-xs text-ink/60">{a.email} · {a.password}</p>
                  </div>
                </button>
              );
            })}
          </div>
          <p className="mt-4 text-xs text-ink/60">{t('app.prototypeNote')}</p>
        </div>
      </div>
    </div>
  );
}
