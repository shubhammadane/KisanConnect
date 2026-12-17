import { Star } from 'lucide-react';
import { useState } from 'react';
import { Link } from 'react-router-dom';
import { useLang } from '../../context/LanguageContext';
import { useToast } from '../../context/ToastContext';
import { useCurrentUser } from '../../hooks/useAuth';
import { useDatabase } from '../../hooks/useData';
import { reviewService } from '../../services';
import { PageHeader, SectionCard } from '../../components/common/UI';
import { StarInput, Stars } from '../../components/common/Stars';
import Avatar from '../../components/common/Avatar';
import Modal from '../../components/common/Modal';
import { formatDate, formatINR } from '../../utils/helpers';
import type { Order } from '../../types';

export default function ReviewsPage() {
  const { t, pn, lang } = useLang();
  const toast = useToast();
  const user = useCurrentUser()!;
  const db = useDatabase();
  const [target, setTarget] = useState<Order | null>(null);
  const [rating, setRating] = useState(0);
  const [comment, setComment] = useState('');
  const received = db.reviews.filter((r) => r.toUserId === user.id);
  const given = db.reviews.filter((r) => r.fromUserId === user.id);
  const avg = received.length ? received.reduce((s, r) => s + r.rating, 0) / received.length : 0;
  const pending = db.orders.filter((o) => o.status === 'delivered' && (o.farmerId === user.id || o.buyerId === user.id) && !db.reviews.some((r) => r.orderId === o.id && r.fromUserId === user.id));
  const dist = [5, 4, 3, 2, 1].map((s) => ({ s, n: received.filter((r) => r.rating === s).length }));
  const u = (id: string) => db.users.find((x) => x.id === id);

  return (
    <div>
      <PageHeader title={t('reviews.title')} subtitle={t('reviews.subtitle')} />
      <div className="grid gap-6 lg:grid-cols-3">
        <SectionCard title={t('reviews.average')}>
          <p className="font-display text-5xl font-bold text-brand-700">{avg ? avg.toFixed(1) : '—'}</p>
          <Stars value={avg} size={18} />
          <p className="mt-1 text-sm text-ink/60">{t('reviews.basedOn', { n: received.length })}</p>
          <div className="mt-4 space-y-1.5">
            {dist.map(({ s, n }) => (
              <div key={s} className="flex items-center gap-2 text-xs"><span className="w-4">{s}★</span><div className="h-2 flex-1 overflow-hidden rounded-full bg-brand-50"><div className="h-full rounded-full bg-accent" style={{ width: `${received.length ? (n / received.length) * 100 : 0}%` }} /></div><span className="w-5 text-right">{n}</span></div>
            ))}
          </div>
        </SectionCard>
        <SectionCard title={t('reviews.toReview')} className="lg:col-span-2">
          {pending.length === 0 ? <p className="text-sm text-ink/60">{t('reviews.none')}</p> : (
            <ul className="divide-y divide-brand-50">
              {pending.map((o) => { const cp = u(o.farmerId === user.id ? o.buyerId : o.farmerId); return (
                <li key={o.id} className="flex items-center gap-3 py-3">
                  <Avatar name={cp?.name ?? '?'} size={38} />
                  <div className="min-w-0 flex-1"><p className="truncate text-sm font-semibold">{cp?.businessName} · {pn(o.productKey, o.productName)}</p><p className="text-xs text-ink/55"><Link to={`/orders/${o.id}`} className="font-mono text-brand">{o.id}</Link> · {formatINR(o.total, lang)} · {formatDate(o.deliveryDate, lang)}</p></div>
                  <button className="btn-accent btn-sm" onClick={() => { setTarget(o); setRating(0); setComment(''); }}><Star className="h-3.5 w-3.5" />{t('reviews.write')}</button>
                </li>
              ); })}
            </ul>
          )}
        </SectionCard>
      </div>
      <div className="mt-6 grid gap-6 lg:grid-cols-2">
        {[{ title: t('reviews.received'), list: received, who: (r: typeof received[number]) => u(r.fromUserId) }, { title: t('reviews.given'), list: given, who: (r: typeof received[number]) => u(r.toUserId) }].map((blk) => (
          <SectionCard key={blk.title} title={`${blk.title} (${blk.list.length})`}>
            {blk.list.length === 0 ? <p className="text-sm text-ink/60">{t('reviews.none')}</p> : (
              <ul className="space-y-4">
                {blk.list.map((r) => { const p = blk.who(r); return (
                  <li key={r.id} className="flex gap-3">
                    <Avatar name={p?.name ?? '?'} src={p?.photo} size={36} />
                    <div><p className="text-sm font-semibold">{p?.name} <span className="font-normal text-ink/55">· {p?.businessName}</span></p><Stars value={r.rating} size={12} /><p className="mt-1 text-sm text-ink/75">{r.comment}</p><p className="text-[11px] text-ink/45">{formatDate(r.createdAt, lang)} · <Link to={`/orders/${r.orderId}`} className="font-mono">{r.orderId}</Link></p></div>
                  </li>
                ); })}
              </ul>
            )}
          </SectionCard>
        ))}
      </div>
      <Modal open={!!target} onClose={() => setTarget(null)} title={t('reviews.write')}>
        <p className="label">{t('reviews.rating')}</p>
        <StarInput value={rating} onChange={setRating} />
        <label className="label mt-4">{t('reviews.comment')}</label>
        <textarea rows={3} className="input" placeholder={t('reviews.commentPh')} value={comment} onChange={(e) => setComment(e.target.value)} />
        <div className="mt-4 flex justify-end gap-2">
          <button className="btn-outline" onClick={() => setTarget(null)}>{t('common.cancel')}</button>
          <button className="btn-primary" disabled={!rating} onClick={() => { if (!target) return; reviewService.add(target.id, user.id, target.farmerId === user.id ? target.buyerId : target.farmerId, rating, comment.trim()); setTarget(null); toast(t('reviews.thanks')); }}>{t('reviews.submit')}</button>
        </div>
      </Modal>
    </div>
  );
}
