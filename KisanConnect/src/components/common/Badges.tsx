import type { ReactNode } from 'react';
import { BadgeCheck, CalendarClock, Clock, PackageCheck, XCircle } from 'lucide-react';
import type { AvailabilityType, OrderStatus, VerificationStatus } from '../../types';
import { useLang } from '../../context/LanguageContext';
import { classNames } from '../../utils/helpers';

export function AvailabilityBadge({ type, className = '' }: { type: AvailabilityType; className?: string }) {
  const { t } = useLang();
  return type === 'ready' ? (
    <span className={classNames('chip bg-brand text-white', className)}><PackageCheck className="h-3.5 w-3.5" />{t('availability.ready')}</span>
  ) : (
    <span className={classNames('chip bg-accent text-white', className)}><CalendarClock className="h-3.5 w-3.5" />{t('availability.upcoming')}</span>
  );
}

export function VerificationBadge({ status, compact = false }: { status: VerificationStatus; compact?: boolean }) {
  const { t } = useLang();
  if (status === 'verified') return <span className="chip bg-brand-100 text-brand-700" title={t('verification.verified')}><BadgeCheck className="h-3.5 w-3.5" />{!compact && t('verification.verified')}</span>;
  if (status === 'pending') return <span className="chip bg-amber-50 text-amber-700" title={t('verification.pending')}><Clock className="h-3.5 w-3.5" />{!compact && t('verification.pending')}</span>;
  return <span className="chip bg-red-50 text-red-600" title={t('verification.rejected')}><XCircle className="h-3.5 w-3.5" />{!compact && t('verification.rejected')}</span>;
}

const orderColors: Record<OrderStatus, string> = {
  pending: 'bg-gray-100 text-gray-700', negotiation: 'bg-sky-50 text-sky-700', confirmed: 'bg-brand-100 text-brand-700', preparing: 'bg-amber-50 text-amber-700',
  readyForDispatch: 'bg-orange-50 text-orange-700', delivered: 'bg-emerald-600 text-white', cancelled: 'bg-red-50 text-red-600',
};
export function OrderStatusBadge({ status }: { status: OrderStatus }) {
  const { t } = useLang();
  return <span className={classNames('chip', orderColors[status])}>{t(`orderStatus.${status}`)}</span>;
}

export function GradeBadge({ grade }: { grade: string }) {
  const { t } = useLang();
  const c = grade === 'A' ? 'bg-emerald-50 text-emerald-700 border-emerald-200' : grade === 'B' ? 'bg-amber-50 text-amber-700 border-amber-200' : 'bg-gray-50 text-gray-600 border-gray-200';
  return <span className={classNames('chip border', c)}>{t(`grades.${grade}`)}</span>;
}

export function Pill({ children, tone = 'gray' }: { children: ReactNode; tone?: 'gray' | 'green' | 'orange' | 'red' | 'blue' }) {
  const map = { gray: 'bg-gray-100 text-gray-700', green: 'bg-brand-100 text-brand-700', orange: 'bg-accent-light text-accent-dark', red: 'bg-red-50 text-red-600', blue: 'bg-sky-50 text-sky-700' };
  return <span className={classNames('chip', map[tone])}>{children}</span>;
}
