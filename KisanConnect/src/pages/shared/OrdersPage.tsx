import { Package, Search } from 'lucide-react';
import { useState } from 'react';
import { Link } from 'react-router-dom';
import { useLang } from '../../context/LanguageContext';
import { useCurrentUser } from '../../hooks/useAuth';
import { useDatabase } from '../../hooks/useData';
import { EmptyState, PageHeader, StatCard } from '../../components/common/UI';
import { OrderStatusBadge } from '../../components/common/Badges';
import { formatDate, formatINR, formatNumber } from '../../utils/helpers';
import type { OrderStatus } from '../../types';
import { IndianRupee, PackageCheck, Truck } from 'lucide-react';

const STATUSES: OrderStatus[] = ['confirmed', 'preparing', 'readyForDispatch', 'delivered', 'cancelled'];

export default function OrdersPage() {
  const { t, pn, lang } = useLang();
  const user = useCurrentUser()!;
  const db = useDatabase();
  const [status, setStatus] = useState<'' | OrderStatus>('');
  const [q, setQ] = useState('');
  const mine = db.orders.filter((o) => user.role === 'admin' || o.farmerId === user.id || o.buyerId === user.id).sort((a, b) => b.createdAt.localeCompare(a.createdAt));
  const name = (id: string) => db.users.find((u) => u.id === id);
  const list = mine.filter((o) => (!status || o.status === status) && (!q.trim() || [o.id, pn(o.productKey, o.productName), name(o.farmerId)?.name, name(o.buyerId)?.businessName].join(' ').toLowerCase().includes(q.toLowerCase())));
  const live = mine.filter((o) => o.status !== 'cancelled');
  return (
    <div>
      <PageHeader title={t('orders.title')} subtitle={t('orders.subtitle')} />
      <div className="mb-6 grid gap-4 sm:grid-cols-3">
        <StatCard icon={PackageCheck} label={t('farmer.confirmedDeals')} value={live.length} />
        <StatCard icon={Truck} label={t('orderStatus.readyForDispatch')} value={mine.filter((o) => o.status === 'readyForDispatch' || o.status === 'preparing').length} tone="orange" />
        <StatCard icon={IndianRupee} label={t('orders.total')} value={formatINR(live.reduce((s, o) => s + o.total, 0), lang)} />
      </div>
      <div className="mb-4 flex flex-col gap-3 sm:flex-row">
        <div className="relative flex-1"><Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-ink/40" /><input className="input pl-9" placeholder={t('common.search')} value={q} onChange={(e) => setQ(e.target.value)} /></div>
        <select className="input sm:w-56" value={status} onChange={(e) => setStatus(e.target.value as OrderStatus | '')}>
          <option value="">{t('orders.filterAll')}</option>
          {STATUSES.map((s) => <option key={s} value={s}>{t(`orderStatus.${s}`)}</option>)}
        </select>
      </div>
      {list.length === 0 ? <EmptyState icon={Package} title={t('orders.empty')} /> : (
        <div className="card overflow-x-auto">
          <table className="w-full min-w-[820px] text-sm">
            <thead className="bg-brand-50 text-left text-xs text-ink/60">
              <tr><th className="p-3">{t('orders.orderId')}</th><th className="p-3">{t('orders.product')}</th><th className="p-3">{user.role === 'buyer' ? t('orders.farmer') : t('orders.buyer')}</th>{user.role === 'admin' && <th className="p-3">{t('orders.farmer')}</th>}<th className="p-3 text-right">{t('orders.quantity')}</th><th className="p-3 text-right">{t('orders.rate')}</th><th className="p-3 text-right">{t('orders.total')}</th><th className="p-3">{t('orders.delivery')}</th><th className="p-3">{t('common.status')}</th></tr>
            </thead>
            <tbody>
              {list.map((o) => {
                const u = t(`units.${o.unit}`); const cp = user.role === 'buyer' ? name(o.farmerId) : name(o.buyerId);
                return (
                  <tr key={o.id} className="border-t border-brand-50 hover:bg-brand-50/40">
                    <td className="p-3"><Link to={`/orders/${o.id}`} className="font-mono text-xs font-semibold text-brand hover:underline">{o.id}</Link><p className="text-[11px] text-ink/50">{formatDate(o.createdAt, lang)}</p></td>
                    <td className="p-3 font-medium">{pn(o.productKey, o.productName)}</td>
                    <td className="p-3">{user.role === 'buyer' ? cp?.name : cp?.businessName}</td>
                    {user.role === 'admin' && <td className="p-3">{name(o.farmerId)?.name}</td>}
                    <td className="p-3 text-right">{formatNumber(o.quantity, lang)} {u}</td>
                    <td className="p-3 text-right">{formatINR(o.price, lang)}/{u}</td>
                    <td className="p-3 text-right font-semibold">{formatINR(o.total, lang)}</td>
                    <td className="p-3">{formatDate(o.deliveryDate, lang)}</td>
                    <td className="p-3"><OrderStatusBadge status={o.status} /></td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}
