import type { LucideIcon } from 'lucide-react';
import type { ReactNode } from 'react';
import { Link } from 'react-router-dom';
import { classNames } from '../../utils/helpers';

export function PageHeader({ title, subtitle, actions }: { title: string; subtitle?: string; actions?: ReactNode }) {
  return (
    <div className="mb-6 flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
      <div>
        <h1 className="font-display text-2xl font-bold text-brand-700 sm:text-[28px]">{title}</h1>
        {subtitle && <p className="mt-1 text-sm text-ink/70">{subtitle}</p>}
      </div>
      {actions && <div className="flex flex-wrap gap-2 no-print">{actions}</div>}
    </div>
  );
}

export function StatCard({ icon: Icon, label, value, tone = 'green', to, hint }: { icon: LucideIcon; label: string; value: ReactNode; tone?: 'green' | 'orange' | 'blue' | 'gray'; to?: string; hint?: string }) {
  const tones = { green: 'bg-brand-100 text-brand-700', orange: 'bg-accent-light text-accent-dark', blue: 'bg-sky-50 text-sky-700', gray: 'bg-gray-100 text-gray-700' };
  const body = (
    <div className={classNames('card flex items-center gap-4 p-4 transition', to && 'hover:-translate-y-0.5 hover:shadow-lift')}>
      <div className={classNames('flex h-11 w-11 shrink-0 items-center justify-center rounded-xl', tones[tone])}><Icon className="h-5 w-5" /></div>
      <div className="min-w-0">
        <p className="text-xs font-medium leading-tight text-ink/60">{label}</p>
        <p className="font-display text-xl font-bold text-ink">{value}</p>
        {hint && <p className="truncate text-[11px] text-ink/50">{hint}</p>}
      </div>
    </div>
  );
  return to ? <Link to={to}>{body}</Link> : body;
}

export function EmptyState({ icon: Icon, title, text, action }: { icon: LucideIcon; title: string; text?: string; action?: ReactNode }) {
  return (
    <div className="card flex flex-col items-center justify-center px-6 py-12 text-center">
      <div className="mb-3 flex h-14 w-14 items-center justify-center rounded-2xl bg-brand-fresh text-brand"><Icon className="h-7 w-7" /></div>
      <p className="font-semibold text-ink">{title}</p>
      {text && <p className="mt-1 max-w-sm text-sm text-ink/60">{text}</p>}
      {action && <div className="mt-4">{action}</div>}
    </div>
  );
}

export function SectionCard({ title, action, children, className = '' }: { title: string; action?: ReactNode; children: ReactNode; className?: string }) {
  return (
    <section className={classNames('card p-5', className)}>
      <div className="mb-4 flex items-center justify-between gap-2">
        <h2 className="font-display text-base font-semibold text-brand-700">{title}</h2>
        {action}
      </div>
      {children}
    </section>
  );
}

export function Field({ label, error, children, hint, required }: { label: string; error?: string; children: ReactNode; hint?: string; required?: boolean }) {
  return (
    <div>
      <label className="label">{label}{required && <span className="text-red-500"> *</span>}</label>
      {children}
      {hint && !error && <p className="mt-1 text-xs text-ink/50">{hint}</p>}
      {error && <p className="field-error">{error}</p>}
    </div>
  );
}

export function PrototypeNotice({ text }: { text: string }) {
  return <div className="rounded-xl border border-accent/30 bg-accent-light px-3 py-2 text-xs text-accent-dark">{text}</div>;
}
