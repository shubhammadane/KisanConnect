import { Bookmark, BookmarkCheck, CalendarDays, MapPin, Truck } from 'lucide-react';
import type { MouseEvent } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import type { Listing, User } from '../../types';
import { useLang } from '../../context/LanguageContext';
import { useCurrentUser } from '../../hooks/useAuth';
import { userService } from '../../services';
import { AvailabilityBadge, GradeBadge, VerificationBadge } from '../common/Badges';
import ProductImage from '../common/ProductImage';
import { daysUntil, formatDate, formatINR, formatNumber } from '../../utils/helpers';

export function useWhenLabel() {
  const { t, lang } = useLang();
  return (date?: string) => {
    if (!date) return '—';
    const d = daysUntil(date);
    if (d === 0) return t('common.today');
    if (d === 1) return t('common.tomorrow');
    if (d > 1 && d <= 14) return t('common.inDays', { n: d });
    return formatDate(date, lang);
  };
}

export default function ProductCard({ listing, farmer }: { listing: Listing; farmer?: User }) {
  const { t, pn, lang } = useLang();
  const user = useCurrentUser();
  const navigate = useNavigate();
  const when = useWhenLabel();
  const saved = !!user?.savedListingIds.includes(listing.id);
  const name = pn(listing.productKey, listing.customName);
  const onSave = (e: MouseEvent) => {
    e.preventDefault();
    if (!user) return navigate('/login');
    userService.toggleSaved(user.id, listing.id);
  };
  return (
    <Link to={`/product/${listing.id}`} className="card group flex flex-col overflow-hidden transition duration-200 hover:-translate-y-1 hover:shadow-lift">
      <div className="relative aspect-[4/3] overflow-hidden">
        <ProductImage src={listing.images[0]} productKey={listing.productKey} label={name} className="transition duration-300 group-hover:scale-105" />
        <div className="absolute left-3 top-3"><AvailabilityBadge type={listing.availability} /></div>
        {user?.role === 'buyer' && (
          <button onClick={onSave} className="absolute right-3 top-3 rounded-full bg-white/95 p-2 text-brand shadow hover:bg-white" aria-label={saved ? t('market.savedProduct') : t('market.saveProduct')}>
            {saved ? <BookmarkCheck className="h-4 w-4 fill-brand text-brand" /> : <Bookmark className="h-4 w-4" />}
          </button>
        )}
      </div>
      <div className="flex flex-1 flex-col gap-2 p-4">
        <div className="flex items-start justify-between gap-2">
          <h3 className="font-display text-base font-semibold leading-tight text-ink">{name}</h3>
          <GradeBadge grade={listing.grade} />
        </div>
        <div className="flex items-baseline gap-1">
          <span className="text-lg font-bold text-brand-700">{formatINR(listing.price, lang)}</span>
          <span className="text-xs text-ink/60">/ {t(`units.${listing.unit}`)}</span>
          <span className="ml-auto text-[11px] text-ink/50">{t('market.farmerPrice')}</span>
        </div>
        <div className="grid grid-cols-2 gap-2 rounded-xl bg-brand-50 p-2.5 text-xs">
          <div>
            <p className="text-ink/55">{listing.availability === 'ready' ? t('market.availableQty') : t('market.expectedQty')}</p>
            <p className="font-semibold">{formatNumber(listing.quantity, lang)} {t(`units.${listing.unit}`)}</p>
          </div>
          <div>
            <p className="flex items-center gap-1 text-ink/55">{listing.availability === 'ready' ? <Truck className="h-3 w-3" /> : <CalendarDays className="h-3 w-3" />}{listing.availability === 'ready' ? t('market.dispatch') : t('market.harvestDate')}</p>
            <p className="font-semibold">{when(listing.availability === 'ready' ? listing.dispatchDate : listing.harvestDate)}</p>
          </div>
        </div>
        <div className="mt-auto flex items-center justify-between gap-2 pt-1">
          <div className="min-w-0">
            <p className="flex items-center gap-1 truncate text-sm font-medium text-ink">{farmer?.name ?? '—'} {farmer && <VerificationBadge status={farmer.verification} compact />}</p>
            <p className="flex items-center gap-1 truncate text-xs text-ink/60"><MapPin className="h-3 w-3 shrink-0" />{listing.location.taluka}, {listing.location.district}</p>
          </div>
        </div>
      </div>
    </Link>
  );
}
