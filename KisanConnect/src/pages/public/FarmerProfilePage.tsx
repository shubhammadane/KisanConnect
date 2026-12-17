import { MapPin, Package, UserX } from 'lucide-react';
import { Link, useParams } from 'react-router-dom';
import { useLang } from '../../context/LanguageContext';
import { useDatabase } from '../../hooks/useData';
import Avatar from '../../components/common/Avatar';
import { Stars } from '../../components/common/Stars';
import { VerificationBadge } from '../../components/common/Badges';
import { EmptyState } from '../../components/common/UI';
import ProductCard from '../../components/marketplace/ProductCard';
import { formatDate, formatMonthYear } from '../../utils/helpers';

export default function FarmerProfilePage() {
  const { id = '' } = useParams();
  const { t, lang } = useLang();
  const db = useDatabase();
  const farmer = db.users.find((u) => u.id === id && u.role === 'farmer');
  if (!farmer) return <div className="container-kc py-12"><EmptyState icon={UserX} title={t('common.notFound')} action={<Link className="btn-primary" to="/marketplace">{t('nav.marketplace')}</Link>} /></div>;
  const listings = db.listings.filter((l) => l.farmerId === farmer.id && l.status === 'active');
  const reviews = db.reviews.filter((r) => r.toUserId === farmer.id);
  const avg = reviews.length ? reviews.reduce((s, r) => s + r.rating, 0) / reviews.length : 0;
  const deals = db.orders.filter((o) => o.farmerId === farmer.id && o.status === 'delivered').length;
  return (
    <div className="container-kc py-8">
      <div className="card overflow-hidden">
        <div className="h-28 bg-gradient-to-r from-brand-700 via-brand to-accent" />
        <div className="flex flex-col gap-4 px-6 pb-6 sm:flex-row sm:items-end">
          <Avatar name={farmer.name} src={farmer.photo} size={96} className="-mt-12 ring-4" />
          <div className="flex-1">
            <h1 className="flex flex-wrap items-center gap-2 text-2xl font-bold">{farmer.name}<VerificationBadge status={farmer.verification} /></h1>
            <p className="text-ink/70">{farmer.businessName}</p>
            <p className="mt-1 flex items-center gap-1 text-sm text-ink/60"><MapPin className="h-4 w-4" />{farmer.location.village}, {t('location.taluka')} {farmer.location.taluka}, {t('location.district')} {farmer.location.district}</p>
          </div>
          <div className="grid grid-cols-3 gap-3 text-center text-sm">
            <div><p className="font-display text-xl font-bold text-brand-700">{avg ? avg.toFixed(1) : '—'}</p><Stars value={avg} size={11} /></div>
            <div><p className="font-display text-xl font-bold text-brand-700">{deals}</p><p className="text-xs text-ink/60">{t('product.pastDeals')}</p></div>
            <div><p className="font-display text-xl font-bold text-brand-700">{formatMonthYear(farmer.createdAt, lang)}</p><p className="text-xs text-ink/60">{t('product.memberSince')}</p></div>
          </div>
        </div>
      </div>
      <h2 className="mb-4 mt-8 text-xl font-bold text-brand-700">{t('nav.listings')} ({listings.length})</h2>
      {listings.length === 0 ? <EmptyState icon={Package} title={t('common.noResults')} /> :
        <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">{listings.map((l) => <ProductCard key={l.id} listing={l} farmer={farmer} />)}</div>}
      <h2 className="mb-4 mt-10 text-xl font-bold text-brand-700">{t('product.reviewsTitle')} ({reviews.length})</h2>
      {reviews.length === 0 ? <p className="text-sm text-ink/60">{t('product.noReviews')}</p> : (
        <div className="grid gap-4 md:grid-cols-2">
          {reviews.map((r) => { const f = db.users.find((u) => u.id === r.fromUserId); return (
            <div key={r.id} className="card flex gap-3 p-4"><Avatar name={f?.name ?? '?'} src={f?.photo} size={36} />
              <div><p className="text-sm font-semibold">{f?.businessName}</p><Stars value={r.rating} size={12} /><p className="mt-1 text-sm text-ink/75">{r.comment}</p><p className="text-[11px] text-ink/45">{formatDate(r.createdAt, lang)}</p></div></div>
          ); })}
        </div>
      )}
    </div>
  );
}
