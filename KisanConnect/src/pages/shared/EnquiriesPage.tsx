import { Check, Inbox, MessageSquare, X } from 'lucide-react';
import { useState } from 'react';
import { Link } from 'react-router-dom';
import { useLang } from '../../context/LanguageContext';
import { useCurrentUser } from '../../hooks/useAuth';
import { useDatabase } from '../../hooks/useData';
import { chatService } from '../../services';
import { EmptyState, PageHeader } from '../../components/common/UI';
import Avatar from '../../components/common/Avatar';
import ProductImage from '../../components/common/ProductImage';
import { Pill } from '../../components/common/Badges';
import { formatDateTime, formatINR } from '../../utils/helpers';
import type { EnquiryStatus } from '../../types';

export default function EnquiriesPage() {
  const { t, pn, lang } = useLang();
  const user = useCurrentUser()!;
  const db = useDatabase();
  const [tab, setTab] = useState<'' | EnquiryStatus>('');
  const isFarmer = user.role === 'farmer';
  const all = db.conversations.filter((c) => (isFarmer ? c.farmerId : c.buyerId) === user.id).sort((a, b) => b.createdAt.localeCompare(a.createdAt));
  const list = all.filter((c) => !tab || c.enquiryStatus === tab);
  const tone = (s: EnquiryStatus) => (s === 'pending' ? 'orange' : s === 'accepted' ? 'green' : 'red') as 'orange' | 'green' | 'red';
  return (
    <div>
      <PageHeader title={t('enquiries.title')} subtitle={isFarmer ? t('enquiries.subtitleFarmer') : t('enquiries.subtitleBuyer')} actions={!isFarmer ? <Link to="/marketplace" className="btn-primary">{t('enquiries.browseMarket')}</Link> : undefined} />
      <div className="mb-5 flex flex-wrap gap-2">
        {([['', t('common.all')], ['pending', t('enquiryStatus.pending')], ['accepted', t('enquiryStatus.accepted')], ['rejected', t('enquiryStatus.rejected')]] as const).map(([k, l]) => (
          <button key={k} onClick={() => setTab(k)} className={`rounded-xl px-4 py-2 text-sm font-semibold ${tab === k ? 'bg-brand text-white' : 'bg-white text-ink/70 shadow-card hover:text-brand'}`}>{l} ({all.filter((c) => !k || c.enquiryStatus === k).length})</button>
        ))}
      </div>
      {list.length === 0 ? <EmptyState icon={Inbox} title={t('enquiries.empty')} /> : (
        <div className="space-y-3">
          {list.map((c) => {
            const l = db.listings.find((x) => x.id === c.listingId);
            const o = db.users.find((u) => u.id === (isFarmer ? c.buyerId : c.farmerId));
            const first = c.messages.find((m) => m.kind === 'text');
            const firstOffer = c.messages.find((m) => m.offer)?.offer;
            return (
              <div key={c.id} className="card flex flex-col gap-4 p-4 md:flex-row md:items-center">
                <div className="flex min-w-0 flex-1 items-start gap-3">
                  <Avatar name={o?.name ?? '?'} src={o?.photo} size={44} />
                  <div className="min-w-0 flex-1">
                    <div className="flex flex-wrap items-center gap-2"><p className="font-semibold">{isFarmer ? o?.businessName : o?.name}</p>{o?.businessType && <Pill tone="blue">{t(`businessTypes.${o.businessType}`)}</Pill>}<Pill tone={tone(c.enquiryStatus)}>{t(`enquiryStatus.${c.enquiryStatus}`)}</Pill><Pill>{t(`negotiationStatus.${c.negotiationStatus}`)}</Pill></div>
                    <p className="mt-0.5 text-xs text-ink/55">{o?.name} · {o?.location.district} · {formatDateTime(c.createdAt, lang)}</p>
                    {first && <p className="mt-1.5 line-clamp-2 text-sm text-ink/80">“{first.text}”</p>}
                    {firstOffer && <p className="mt-1 text-xs font-semibold text-accent-dark">{t('negotiations.initialOffer')}: {formatINR(firstOffer.price, lang)} × {firstOffer.quantity}</p>}
                  </div>
                </div>
                {l && (
                  <Link to={`/product/${l.id}`} className="flex items-center gap-2 rounded-xl bg-brand-50 p-2 pr-3 md:w-56">
                    <div className="h-10 w-10 shrink-0 overflow-hidden rounded-lg"><ProductImage productKey={l.productKey} src={l.images[0]} size="sm" /></div>
                    <div className="min-w-0 text-xs"><p className="truncate font-semibold">{pn(l.productKey, l.customName)}</p><p className="text-ink/60">{formatINR(l.price, lang)}/{t(`units.${l.unit}`)}</p></div>
                  </Link>
                )}
                <div className="flex flex-wrap gap-2 md:justify-end">
                  {isFarmer && c.enquiryStatus === 'pending' && <>
                    <button className="btn-primary btn-sm" onClick={() => chatService.setEnquiryStatus(c.id, 'accepted')}><Check className="h-3.5 w-3.5" />{t('enquiries.accept')}</button>
                    <button className="btn-danger btn-sm" onClick={() => chatService.setEnquiryStatus(c.id, 'rejected')}><X className="h-3.5 w-3.5" />{t('enquiries.reject')}</button>
                  </>}
                  <Link to={`/messages/${c.id}`} className="btn-outline btn-sm"><MessageSquare className="h-3.5 w-3.5" />{isFarmer && c.enquiryStatus !== 'rejected' ? t('enquiries.respond') : t('enquiries.openChat')}{(c.unread[user.id] ?? 0) > 0 && <span className="rounded-full bg-accent px-1.5 text-[10px] text-white">{c.unread[user.id]}</span>}</Link>
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}
