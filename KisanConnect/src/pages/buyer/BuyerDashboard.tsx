import { CalendarClock, ClipboardList, Handshake, IndianRupee, Inbox, MapPin, PackageCheck, Search, Store } from 'lucide-react';
import { Link } from 'react-router-dom';
import { useLang } from '../../context/LanguageContext';
import { useCurrentUser } from '../../hooks/useAuth';
import { useDatabase } from '../../hooks/useData';
import { PageHeader, PrototypeNotice, SectionCard, StatCard } from '../../components/common/UI';
import Avatar from '../../components/common/Avatar';
import { OrderStatusBadge, VerificationBadge } from '../../components/common/Badges';
import ProductCard from '../../components/marketplace/ProductCard';
import { formatDate, formatINR, formatNumber } from '../../utils/helpers';

export default function BuyerDashboard() {
  const { t, pn, lang } = useLang();
  const user = useCurrentUser()!;
  const db = useDatabase();
  const convs = db.conversations.filter((c) => c.buyerId === user.id);
  const orders = db.orders.filter((o) => o.buyerId === user.id);
  const live = orders.filter((o) => o.status !== 'cancelled');
  const saved = user.savedListingIds.map((id) => db.listings.find((l) => l.id === id)).filter((l): l is NonNullable<typeof l> => !!l && l.status === 'active');
  const recent = user.recentlyViewedFarmerIds.map((id) => db.users.find((u) => u.id === id)).filter((u): u is NonNullable<typeof u> => !!u);
  const upcoming = db.listings.filter((l) => l.status === 'active' && l.availability === 'upcoming').sort((a, b) => (a.harvestDate ?? '').localeCompare(b.harvestDate ?? '')).slice(0, 3);
  const myReqs = db.requirements.filter((r) => r.buyerId === user.id).slice(0, 3);
  const farmerById = (id: string) => db.users.find((u) => u.id === id);

  return (
    <div>
      <PageHeader title={t('buyer.welcome', { name: user.name.split(' ')[0] })} subtitle={t('buyer.welcomeText')}
        actions={<>
          <Link to="/marketplace" className="btn-primary"><Search className="h-4 w-4" />{t('buyer.findProduce')}</Link>
          <Link to="/requirements?new=1" className="btn-accent"><ClipboardList className="h-4 w-4" />{t('market.postRequirement')}</Link>
        </>} />
      {user.verification !== 'verified' && <div className="mb-5"><PrototypeNotice text={t('verification.simulated')} /></div>}
      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <StatCard icon={Inbox} label={t('buyer.activeEnquiries')} value={convs.filter((c) => c.negotiationStatus !== 'dealConfirmed' && c.enquiryStatus !== 'rejected').length} tone="blue" to="/enquiries" />
        <StatCard icon={Handshake} label={t('buyer.pendingNegotiations')} value={convs.filter((c) => c.negotiationStatus === 'open' || c.negotiationStatus === 'agreed').length} tone="orange" to="/negotiations" />
        <StatCard icon={PackageCheck} label={t('buyer.confirmedOrders')} value={live.length} to="/orders" />
        <StatCard icon={IndianRupee} label={t('buyer.spend')} value={formatINR(live.reduce((s, o) => s + o.total, 0), lang)} to="/orders" />
      </div>

      <div className="mt-6 grid gap-6 xl:grid-cols-3">
        <div className="space-y-6 xl:col-span-2">
          <SectionCard title={t('buyer.savedProducts')} action={<Link to="/marketplace" className="text-sm font-semibold text-brand hover:underline">{t('nav.marketplace')}</Link>}>
            {saved.length === 0 ? <p className="text-sm text-ink/60">{t('buyer.noSaved')}</p> : (
              <div className="grid gap-4 sm:grid-cols-2">{saved.slice(0, 4).map((l) => <ProductCard key={l.id} listing={l} farmer={farmerById(l.farmerId)} />)}</div>
            )}
          </SectionCard>
          <SectionCard title={t('buyer.upcomingForYou')} action={<Link to="/marketplace?availability=upcoming" className="text-sm font-semibold text-brand hover:underline">{t('common.viewAll')}</Link>}>
            <div className="grid gap-4 sm:grid-cols-3">{upcoming.map((l) => <ProductCard key={l.id} listing={l} farmer={farmerById(l.farmerId)} />)}</div>
          </SectionCard>
          <SectionCard title={t('nav.orders')} action={<Link to="/orders" className="text-sm font-semibold text-brand hover:underline">{t('common.viewAll')}</Link>}>
            <div className="overflow-x-auto">
              <table className="w-full text-sm">
                <thead><tr className="text-left text-xs text-ink/55"><th className="pb-2">{t('orders.orderId')}</th><th className="pb-2">{t('orders.product')}</th><th className="pb-2">{t('orders.farmer')}</th><th className="pb-2 text-right">{t('orders.total')}</th><th className="pb-2 text-right">{t('common.status')}</th></tr></thead>
                <tbody>{orders.slice(0, 5).map((o) => (
                  <tr key={o.id} className="border-t border-brand-50">
                    <td className="py-2.5"><Link to={`/orders/${o.id}`} className="font-mono text-xs font-semibold text-brand hover:underline">{o.id}</Link></td>
                    <td>{pn(o.productKey, o.productName)}</td><td>{farmerById(o.farmerId)?.name}</td>
                    <td className="text-right font-semibold">{formatINR(o.total, lang)}</td><td className="text-right"><OrderStatusBadge status={o.status} /></td>
                  </tr>))}</tbody>
              </table>
              {orders.length === 0 && <p className="text-sm text-ink/60">{t('orders.empty')}</p>}
            </div>
          </SectionCard>
        </div>
        <div className="space-y-6">
          <SectionCard title={t('buyer.businessProfile')} action={<Link to="/profile" className="text-sm font-semibold text-brand hover:underline">{t('common.edit')}</Link>}>
            <div className="flex items-center gap-3">
              <Avatar name={user.name} src={user.photo} size={56} />
              <div className="min-w-0"><p className="font-semibold">{user.businessName}</p><p className="truncate text-xs text-ink/60">{user.name}{user.businessType && ` · ${t(`businessTypes.${user.businessType}`)}`}</p><div className="mt-1"><VerificationBadge status={user.verification} /></div></div>
            </div>
            <p className="mt-3 flex items-start gap-1 text-xs text-ink/65"><MapPin className="mt-0.5 h-3.5 w-3.5 shrink-0" />{user.location.village}, {user.location.taluka}, {user.location.district}</p>
          </SectionCard>
          <SectionCard title={t('buyer.recentFarmers')}>
            {recent.length === 0 ? <p className="text-sm text-ink/60">{t('buyer.noRecent')}</p> : (
              <ul className="space-y-3">{recent.slice(0, 5).map((f) => (
                <li key={f.id}><Link to={`/farmers/${f.id}`} className="flex items-center gap-3 hover:text-brand">
                  <Avatar name={f.name} src={f.photo} size={36} />
                  <div className="min-w-0"><p className="truncate text-sm font-semibold">{f.name}</p><p className="truncate text-xs text-ink/60">{f.location.taluka}, {f.location.district}</p></div>
                </Link></li>))}</ul>
            )}
          </SectionCard>
          <SectionCard title={t('buyer.myRequirements')} action={<Link to="/requirements" className="text-sm font-semibold text-brand hover:underline">{t('common.viewAll')}</Link>}>
            {myReqs.length === 0 ? <p className="text-sm text-ink/60">{t('requirements.empty')}</p> : (
              <ul className="space-y-3">{myReqs.map((r) => (
                <li key={r.id} className="rounded-xl bg-brand-50 p-3 text-sm">
                  <p className="font-semibold">{pn(r.productKey, r.customName)} · {formatNumber(r.quantity, lang)} {t(`units.${r.unit}`)}</p>
                  <p className="text-xs text-ink/60">≤ {formatINR(r.maxPrice, lang)}/{t(`units.${r.unit}`)} · {formatDate(r.deliveryDate, lang)} · {r.status === 'open' ? t('common.open') : t('common.closed')}</p>
                </li>))}</ul>
            )}
          </SectionCard>
          <div className="grid grid-cols-2 gap-3">
            <Link to="/marketplace?availability=ready" className="btn-outline"><Store className="h-4 w-4" />{t('availability.ready')}</Link>
            <Link to="/marketplace?availability=upcoming" className="btn-outline"><CalendarClock className="h-4 w-4" />{t('availability.upcoming')}</Link>
          </div>
        </div>
      </div>
    </div>
  );
}
