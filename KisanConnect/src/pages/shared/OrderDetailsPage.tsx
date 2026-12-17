import { ArrowLeft, CheckCircle2, Circle, MessageSquare, PackageX, Printer, Star, XCircle } from 'lucide-react';
import { useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import { useLang } from '../../context/LanguageContext';
import { useToast } from '../../context/ToastContext';
import { useCurrentUser } from '../../hooks/useAuth';
import { useDatabase } from '../../hooks/useData';
import { orderService, reviewService } from '../../services';
import { EmptyState, PrototypeNotice } from '../../components/common/UI';
import { OrderStatusBadge, VerificationBadge } from '../../components/common/Badges';
import Logo from '../../components/layout/Logo';
import Modal from '../../components/common/Modal';
import { StarInput, Stars } from '../../components/common/Stars';
import { formatDate, formatDateTime, formatINR, formatNumber } from '../../utils/helpers';
import type { OrderStatus } from '../../types';

const FLOW: OrderStatus[] = ['confirmed', 'preparing', 'readyForDispatch', 'delivered'];

export default function OrderDetailsPage() {
  const { id = '' } = useParams();
  const { t, pn, lang } = useLang();
  const toast = useToast();
  const navigate = useNavigate();
  const user = useCurrentUser()!;
  const db = useDatabase();
  const [reviewOpen, setReviewOpen] = useState(false);
  const [rating, setRating] = useState(0);
  const [comment, setComment] = useState('');
  const [err, setErr] = useState('');
  const order = db.orders.find((o) => o.id === id);
  if (!order || (user.role !== 'admin' && order.farmerId !== user.id && order.buyerId !== user.id)) return <EmptyState icon={PackageX} title={t('orders.notFound')} action={<Link to="/orders" className="btn-primary">{t('nav.orders')}</Link>} />;

  const farmer = db.users.find((u) => u.id === order.farmerId)!;
  const buyer = db.users.find((u) => u.id === order.buyerId)!;
  const listing = db.listings.find((l) => l.id === order.listingId);
  const unit = t(`units.${order.unit}`);
  const next = orderService.nextStatus(order.status);
  const isFarmer = user.id === order.farmerId;
  const canAdvance = next && order.status !== 'cancelled' && (user.role === 'admin' || isFarmer || (next === 'delivered' && user.id === order.buyerId));
  const canCancel = (order.status === 'confirmed' || order.status === 'preparing') && user.role !== 'admin';
  const counterpart = isFarmer ? buyer : farmer;
  const reviewed = reviewService.hasReviewed(order.id, user.id);
  const canReview = order.status === 'delivered' && user.role !== 'admin' && !reviewed;
  const reviewsForOrder = db.reviews.filter((r) => r.orderId === order.id);
  const reached = (s: OrderStatus) => order.history.some((h) => h.status === s);

  const submitReview = () => {
    if (!rating) return setErr(t('validation.rating'));
    reviewService.add(order.id, user.id, counterpart.id, rating, comment.trim());
    setReviewOpen(false); toast(t('reviews.thanks'));
  };

  return (
    <div>
      <div className="mb-4 flex flex-wrap items-center gap-2 no-print">
        <button onClick={() => navigate(-1)} className="btn-ghost -ml-3"><ArrowLeft className="h-4 w-4" />{t('common.back')}</button>
        <div className="ml-auto flex flex-wrap gap-2">
          {order.conversationId && user.role !== 'admin' && <Link to={`/messages/${order.conversationId}`} className="btn-outline"><MessageSquare className="h-4 w-4" />{t('product.chat')}</Link>}
          {canAdvance && next && <button className="btn-primary" onClick={() => { orderService.setStatus(order.id, next, user.id); toast(t('common.saved')); }}><CheckCircle2 className="h-4 w-4" />{t('orders.advance', { status: t(`orderStatus.${next}`) })}</button>}
          {canCancel && <button className="btn-danger" onClick={() => { if (window.confirm(t('orders.confirmCancel'))) orderService.setStatus(order.id, 'cancelled', user.id); }}><XCircle className="h-4 w-4" />{t('orders.cancel')}</button>}
          {canReview && <button className="btn-accent" onClick={() => { setRating(0); setComment(''); setErr(''); setReviewOpen(true); }}><Star className="h-4 w-4" />{t('orders.leaveReview')}</button>}
          <button className="btn-outline" onClick={() => window.print()}><Printer className="h-4 w-4" />{t('common.print')}</button>
        </div>
      </div>

      <div className="card print-area p-6 sm:p-8">
        <div className="flex flex-wrap items-start justify-between gap-4 border-b border-brand-100 pb-5">
          <div><Logo /><p className="mt-2 text-xs text-ink/55">{t('orders.printable')}</p></div>
          <div className="text-right">
            <p className="text-xs text-ink/55">{t('orders.orderId')}</p>
            <p className="font-mono text-xl font-bold text-brand-700">{order.id}</p>
            <div className="mt-1"><OrderStatusBadge status={order.status} /></div>
          </div>
        </div>

        <div className="grid gap-6 py-6 sm:grid-cols-2">
          {[{ label: t('orders.farmer'), u: farmer }, { label: t('orders.buyer'), u: buyer }].map(({ label, u }) => (
            <div key={u.id} className="rounded-2xl bg-brand-50 p-4">
              <p className="text-xs font-semibold uppercase tracking-wide text-accent-dark">{label}</p>
              <p className="mt-1 flex items-center gap-2 font-semibold">{u.name}<VerificationBadge status={u.verification} compact /></p>
              <p className="text-sm text-ink/70">{u.businessName}{u.businessType ? ` · ${t(`businessTypes.${u.businessType}`)}` : ''}</p>
              <p className="text-sm text-ink/70">{u.location.village}, {u.location.taluka}, {u.location.district}</p>
              <p className="text-sm text-ink/70">+91 {u.mobile} · {u.email}</p>
            </div>
          ))}
        </div>

        <table className="w-full text-sm">
          <thead><tr className="border-y border-brand-100 bg-brand-50 text-left text-xs text-ink/60"><th className="p-3">{t('orders.product')}</th><th className="p-3 text-right">{t('orders.quantity')}</th><th className="p-3 text-right">{t('orders.price')}</th><th className="p-3 text-right">{t('orders.total')}</th></tr></thead>
          <tbody>
            <tr className="border-b border-brand-100">
              <td className="p-3"><p className="font-semibold">{pn(order.productKey, order.productName)}</p>{listing && <p className="text-xs text-ink/55">{t(`grades.${listing.grade}`)} · {t(`availability.${listing.availability}`)} · {listing.location.district}</p>}</td>
              <td className="p-3 text-right">{formatNumber(order.quantity, lang)} {unit}</td>
              <td className="p-3 text-right">{formatINR(order.price, lang)}/{unit}</td>
              <td className="p-3 text-right text-lg font-bold text-brand-700">{formatINR(order.total, lang)}</td>
            </tr>
          </tbody>
        </table>
        <p className="mt-2 text-right text-xs italic text-ink/55">{t('orders.formula')}: {formatNumber(order.quantity, lang)} × {formatINR(order.price, lang)} = {formatINR(order.total, lang)}</p>

        <div className="mt-6 grid gap-6 sm:grid-cols-2">
          <div>
            <dl className="space-y-2 text-sm">
              <div className="flex justify-between"><dt className="text-ink/60">{t('orders.delivery')}</dt><dd className="font-semibold">{formatDate(order.deliveryDate, lang)}</dd></div>
              <div className="flex justify-between"><dt className="text-ink/60">{t('orders.created')}</dt><dd className="font-semibold">{formatDateTime(order.createdAt, lang)}</dd></div>
              <div className="flex justify-between"><dt className="text-ink/60">{t('orders.generated')}</dt><dd className="font-semibold">{formatDateTime(new Date().toISOString(), lang)}</dd></div>
            </dl>
            <div className="mt-4"><PrototypeNotice text={t('orders.noPayment')} /></div>
          </div>
          <div>
            <p className="mb-3 text-sm font-semibold text-brand-700">{t('orders.timeline')}</p>
            <ol className="space-y-3">
              {(order.status === 'cancelled' ? [...FLOW.filter(reached), 'cancelled' as OrderStatus] : FLOW).map((s) => {
                const h = [...order.history].reverse().find((x) => x.status === s); const done = !!h;
                return (
                  <li key={s} className="flex items-start gap-3">
                    {done ? (s === 'cancelled' ? <XCircle className="h-5 w-5 text-red-500" /> : <CheckCircle2 className="h-5 w-5 text-brand" />) : <Circle className="h-5 w-5 text-gray-300" />}
                    <div><p className={`text-sm font-medium ${done ? '' : 'text-ink/45'}`}>{t(`orderStatus.${s}`)}</p>{h && <p className="text-[11px] text-ink/50">{formatDateTime(h.at, lang)}</p>}</div>
                  </li>
                );
              })}
            </ol>
          </div>
        </div>

        <div className="mt-10 hidden grid-cols-2 gap-10 print:grid">
          <div className="border-t border-ink/40 pt-2 text-xs">{t('orders.signatureFarmer')}</div>
          <div className="border-t border-ink/40 pt-2 text-xs">{t('orders.signatureBuyer')}</div>
        </div>

        {reviewsForOrder.length > 0 && (
          <div className="mt-6 border-t border-brand-100 pt-5 no-print">
            <p className="mb-3 text-sm font-semibold text-brand-700">{t('reviews.title')}</p>
            <div className="grid gap-3 sm:grid-cols-2">
              {reviewsForOrder.map((r) => (
                <div key={r.id} className="rounded-xl bg-brand-50 p-3 text-sm">
                  <p className="font-semibold">{db.users.find((u) => u.id === r.fromUserId)?.name} → {db.users.find((u) => u.id === r.toUserId)?.name}</p>
                  <Stars value={r.rating} size={12} /><p className="mt-1 text-ink/75">{r.comment}</p>
                </div>
              ))}
            </div>
          </div>
        )}
        {reviewed && <p className="mt-3 text-xs text-brand-700 no-print">✓ {t('orders.reviewed')}</p>}
      </div>

      <Modal open={reviewOpen} onClose={() => setReviewOpen(false)} title={`${t('reviews.write')} — ${counterpart.name}`}>
        <p className="label">{t('reviews.rating')}</p>
        <StarInput value={rating} onChange={(v) => { setRating(v); setErr(''); }} />
        {err && <p className="field-error">{err}</p>}
        <label className="label mt-4">{t('reviews.comment')}</label>
        <textarea rows={3} className="input" placeholder={t('reviews.commentPh')} value={comment} onChange={(e) => setComment(e.target.value)} />
        <div className="mt-4 flex justify-end gap-2"><button className="btn-outline" onClick={() => setReviewOpen(false)}>{t('common.cancel')}</button><button className="btn-primary" onClick={submitReview}>{t('reviews.submit')}</button></div>
      </Modal>
    </div>
  );
}
