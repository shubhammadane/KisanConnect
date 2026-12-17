import { CalendarClock, ClipboardList, Handshake, IndianRupee, Inbox, ListChecks, MapPin, MessageSquare, PackageCheck, PlusCircle, Star, ArrowRight } from 'lucide-react';
import { Link } from 'react-router-dom';
import { useLang } from '../../context/LanguageContext';
import { useCurrentUser } from '../../hooks/useAuth';
import { useDatabase } from '../../hooks/useData';
import { PageHeader, PrototypeNotice, SectionCard, StatCard } from '../../components/common/UI';
import Avatar from '../../components/common/Avatar';
import { OrderStatusBadge, VerificationBadge, AvailabilityBadge } from '../../components/common/Badges';
import { Stars } from '../../components/common/Stars';
import ProductImage from '../../components/common/ProductImage';
import { formatDate, formatDateTime, formatINR, formatNumber } from '../../utils/helpers';
import { notificationText } from '../../utils/notificationText';

export default function FarmerDashboard() {
  const { t, pn, lang } = useLang();
  const user = useCurrentUser()!;
  const db = useDatabase();
  const mine = db.listings.filter((l) => l.farmerId === user.id && l.status !== 'removed');
  const active = mine.filter((l) => l.status === 'active');
  const convs = db.conversations.filter((c) => c.farmerId === user.id);
  const orders = db.orders.filter((o) => o.farmerId === user.id);
  const confirmed = orders.filter((o) => o.status !== 'cancelled');
  const reviews = db.reviews.filter((r) => r.toUserId === user.id);
  const avg = reviews.length ? reviews.reduce((s, r) => s + r.rating, 0) / reviews.length : 0;
  const myProducts = new Set(active.map((l) => l.productKey));
  const matching = db.requirements.filter((r) => r.status === 'open' && myProducts.has(r.productKey)).slice(0, 4);
  const activity = db.notifications.filter((n) => n.userId === user.id).slice(0, 6);
  const enquiriesRecent = convs.slice().sort((a, b) => b.updatedAt.localeCompare(a.updatedAt)).slice(0, 4);

  return (
    <div>
      <PageHeader title={t('farmer.welcome', { name: user.name.split(' ')[0] })} subtitle={t('farmer.welcomeText')}
        actions={<>
          <Link to="/farmer/add-product?type=ready" className="btn-primary"><PlusCircle className="h-4 w-4" />{t('farmer.addReady')}</Link>
          <Link to="/farmer/add-product?type=upcoming" className="btn-accent"><CalendarClock className="h-4 w-4" />{t('farmer.addUpcoming')}</Link>
        </>} />
      {user.verification !== 'verified' && <div className="mb-5"><PrototypeNotice text={t('farmer.pendingVerificationNote')} /></div>}

      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <StatCard icon={ListChecks} label={t('farmer.activeListings')} value={active.length} to="/farmer/listings" />
        <StatCard icon={PackageCheck} label={t('farmer.readyListings')} value={active.filter((l) => l.availability === 'ready').length} to="/farmer/listings" />
        <StatCard icon={CalendarClock} label={t('farmer.upcomingListings')} value={active.filter((l) => l.availability === 'upcoming').length} tone="orange" to="/farmer/listings" />
        <StatCard icon={Inbox} label={t('farmer.enquiries')} value={convs.length} tone="blue" to="/enquiries" hint={`${convs.filter((c) => c.enquiryStatus === 'pending').length} ${t('enquiryStatus.pending')}`} />
        <StatCard icon={Handshake} label={t('farmer.pendingNegotiations')} value={convs.filter((c) => c.negotiationStatus === 'open' || c.negotiationStatus === 'agreed').length} tone="orange" to="/negotiations" />
        <StatCard icon={PackageCheck} label={t('farmer.confirmedDeals')} value={confirmed.length} to="/orders" />
        <StatCard icon={IndianRupee} label={t('farmer.revenue')} value={formatINR(confirmed.reduce((s, o) => s + o.total, 0), lang)} to="/orders" />
        <StatCard icon={Star} label={t('farmer.avgRating')} value={avg ? `${avg.toFixed(1)} ★` : '—'} tone="orange" to="/reviews" hint={t('reviews.basedOn', { n: reviews.length })} />
      </div>

      <div className="mt-6 grid gap-6 xl:grid-cols-3">
        <div className="space-y-6 xl:col-span-2">
          <SectionCard title={t('farmer.enquiries')} action={<Link to="/enquiries" className="text-sm font-semibold text-brand hover:underline">{t('common.viewAll')}</Link>}>
            {enquiriesRecent.length === 0 ? <p className="text-sm text-ink/60">{t('enquiries.empty')}</p> : (
              <ul className="divide-y divide-brand-50">
                {enquiriesRecent.map((c) => {
                  const b = db.users.find((u) => u.id === c.buyerId); const l = db.listings.find((x) => x.id === c.listingId);
                  const last = c.messages[c.messages.length - 1];
                  return (
                    <li key={c.id}>
                      <Link to={`/messages/${c.id}`} className="flex items-center gap-3 py-3 hover:bg-brand-50/50">
                        <Avatar name={b?.name ?? '?'} src={b?.photo} size={40} />
                        <div className="min-w-0 flex-1">
                          <p className="truncate text-sm font-semibold">{b?.businessName} <span className="font-normal text-ink/55">· {l && pn(l.productKey, l.customName)}</span></p>
                          <p className="truncate text-xs text-ink/60">{last?.kind === 'offer' && last.offer ? `${t('chat.offer')}: ${formatINR(last.offer.price, lang)} × ${formatNumber(last.offer.quantity, lang)}` : last?.kind === 'system' ? t(`chat.sys_${last.text}`) : last?.text}</p>
                        </div>
                        <span className={`chip ${c.enquiryStatus === 'pending' ? 'bg-accent text-white' : 'bg-brand-100 text-brand-700'}`}>{c.enquiryStatus === 'pending' ? t('enquiryStatus.pending') : t(`negotiationStatus.${c.negotiationStatus}`)}</span>
                        {(c.unread[user.id] ?? 0) > 0 && <span className="h-2 w-2 rounded-full bg-accent" />}
                      </Link>
                    </li>
                  );
                })}
              </ul>
            )}
          </SectionCard>

          <SectionCard title={t('nav.listings')} action={<Link to="/farmer/listings" className="text-sm font-semibold text-brand hover:underline">{t('common.viewAll')}</Link>}>
            <div className="grid gap-3 sm:grid-cols-2">
              {mine.slice(0, 4).map((l) => (
                <Link key={l.id} to={`/product/${l.id}`} className="flex items-center gap-3 rounded-xl border border-brand-100 p-3 hover:shadow-card">
                  <div className="h-14 w-14 shrink-0 overflow-hidden rounded-lg"><ProductImage src={l.images[0]} productKey={l.productKey} size="sm" /></div>
                  <div className="min-w-0 flex-1">
                    <p className="truncate font-semibold">{pn(l.productKey, l.customName)}</p>
                    <p className="text-xs text-ink/60">{formatNumber(l.quantity, lang)} {t(`units.${l.unit}`)} · {formatINR(l.price, lang)}/{t(`units.${l.unit}`)}</p>
                    <div className="mt-1"><AvailabilityBadge type={l.availability} /></div>
                  </div>
                </Link>
              ))}
              {mine.length === 0 && <p className="text-sm text-ink/60">{t('manage.empty')}</p>}
            </div>
          </SectionCard>

          <SectionCard title={t('nav.orders')} action={<Link to="/orders" className="text-sm font-semibold text-brand hover:underline">{t('common.viewAll')}</Link>}>
            <div className="overflow-x-auto">
              <table className="w-full text-sm">
                <thead><tr className="text-left text-xs text-ink/55"><th className="pb-2">{t('orders.orderId')}</th><th className="pb-2">{t('orders.product')}</th><th className="pb-2">{t('orders.buyer')}</th><th className="pb-2 text-right">{t('orders.total')}</th><th className="pb-2 text-right">{t('common.status')}</th></tr></thead>
                <tbody>
                  {orders.slice(0, 5).map((o) => (
                    <tr key={o.id} className="border-t border-brand-50">
                      <td className="py-2.5"><Link to={`/orders/${o.id}`} className="font-mono text-xs font-semibold text-brand hover:underline">{o.id}</Link></td>
                      <td>{pn(o.productKey, o.productName)}</td>
                      <td className="truncate">{db.users.find((u) => u.id === o.buyerId)?.businessName}</td>
                      <td className="text-right font-semibold">{formatINR(o.total, lang)}</td>
                      <td className="text-right"><OrderStatusBadge status={o.status} /></td>
                    </tr>
                  ))}
                </tbody>
              </table>
              {orders.length === 0 && <p className="text-sm text-ink/60">{t('orders.empty')}</p>}
            </div>
          </SectionCard>
        </div>

        <div className="space-y-6">
          <SectionCard title={t('farmer.profileCard')} action={<Link to="/profile" className="text-sm font-semibold text-brand hover:underline">{t('common.edit')}</Link>}>
            <div className="flex items-center gap-3">
              <Avatar name={user.name} src={user.photo} size={56} />
              <div className="min-w-0"><p className="font-semibold">{user.name}</p><p className="truncate text-xs text-ink/60">{user.businessName}</p><div className="mt-1"><VerificationBadge status={user.verification} /></div></div>
            </div>
            <p className="mt-3 flex items-start gap-1 text-xs text-ink/65"><MapPin className="mt-0.5 h-3.5 w-3.5 shrink-0" />{user.location.village}, {user.location.taluka}, {user.location.district}</p>
            <div className="mt-2"><Stars value={avg} showValue count={reviews.length} /></div>
          </SectionCard>

          <SectionCard title={t('farmer.matchingRequirements')} action={<Link to="/requirements" className="text-sm font-semibold text-brand hover:underline">{t('common.viewAll')}</Link>}>
            {matching.length === 0 ? <p className="text-sm text-ink/60">{t('requirements.empty')}</p> : (
              <ul className="space-y-3">
                {matching.map((r) => (
                  <li key={r.id} className="rounded-xl border border-accent/30 bg-accent-light/50 p-3 text-sm">
                    <p className="font-semibold"><ClipboardList className="mr-1 inline h-4 w-4 text-accent-dark" />{pn(r.productKey, r.customName)} · {formatNumber(r.quantity, lang)} {t(`units.${r.unit}`)}</p>
                    <p className="text-xs text-ink/65">{r.businessName} · {r.district}</p>
                    <p className="text-xs text-ink/65">{t('requirements.budget')}: ≤ {formatINR(r.maxPrice, lang)}/{t(`units.${r.unit}`)} · {formatDate(r.deliveryDate, lang)}</p>
                  </li>
                ))}
              </ul>
            )}
          </SectionCard>

          <SectionCard title={t('farmer.recentActivity')} action={<Link to="/notifications" className="text-sm font-semibold text-brand hover:underline">{t('common.viewAll')}</Link>}>
            {activity.length === 0 ? <p className="text-sm text-ink/60">{t('farmer.noActivity')}</p> : (
              <ul className="space-y-3">
                {activity.map((n) => (
                  <li key={n.id} className="flex gap-2 text-sm">
                    <MessageSquare className="mt-0.5 h-4 w-4 shrink-0 text-brand" />
                    <Link to={n.link ?? '/notifications'} className="hover:text-brand"><span className="block">{notificationText(n, t, pn)}</span><span className="text-[11px] text-ink/50">{formatDateTime(n.createdAt, lang)}</span></Link>
                  </li>
                ))}
              </ul>
            )}
          </SectionCard>
          <Link to="/analytics" className="btn-outline w-full">{t('nav.analytics')}<ArrowRight className="h-4 w-4" /></Link>
        </div>
      </div>
    </div>
  );
}
