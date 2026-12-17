import { ArrowLeft, Bookmark, BookmarkCheck, CalendarDays, Flag, MapPin, MessageCircle, MessageSquare, Phone, Send, Sprout, Truck, Eye, PackageX } from 'lucide-react';
import { useEffect, useRef, useState } from 'react';
import { useForm } from 'react-hook-form';
import { Link, useNavigate, useParams } from 'react-router-dom';
import { useLang } from '../../context/LanguageContext';
import { useToast } from '../../context/ToastContext';
import { useCurrentUser } from '../../hooks/useAuth';
import { useDatabase } from '../../hooks/useData';
import { chatService, productService, userService } from '../../services';
import ProductImage from '../../components/common/ProductImage';
import Avatar from '../../components/common/Avatar';
import Modal from '../../components/common/Modal';
import { Stars } from '../../components/common/Stars';
import { AvailabilityBadge, GradeBadge, VerificationBadge } from '../../components/common/Badges';
import { EmptyState, PrototypeNotice } from '../../components/common/UI';
import ProductCard from '../../components/marketplace/ProductCard';
import { formatDate, formatINR, formatMonthYear, formatNumber, todayISODate } from '../../utils/helpers';
import { useWhenLabel } from '../../components/marketplace/ProductCard';

interface EnquiryForm { message: string; withOffer: boolean; price: string; quantity: string; deliveryDate: string }

export default function ProductDetailsPage() {
  const { id = '' } = useParams();
  const { t, pn, lang } = useLang();
  const toast = useToast();
  const navigate = useNavigate();
  const user = useCurrentUser();
  const db = useDatabase();
  const when = useWhenLabel();
  const listing = db.listings.find((l) => l.id === id);
  const farmer = listing ? db.users.find((u) => u.id === listing.farmerId) : undefined;
  const [img, setImg] = useState(0);
  const [enquiryOpen, setEnquiryOpen] = useState(false);
  const [reportOpen, setReportOpen] = useState(false);
  const [reason, setReason] = useState('');
  const counted = useRef(false);

  useEffect(() => {
    if (!listing || counted.current) return;
    counted.current = true;
    if (user?.id !== listing.farmerId) productService.incrementViews(listing.id);
    if (user?.role === 'buyer') userService.addRecentlyViewedFarmer(user.id, listing.farmerId);
  }, [listing, user]);

  const { register, handleSubmit, watch, reset, formState: { errors } } = useForm<EnquiryForm>({
    defaultValues: { message: '', withOffer: true, price: listing ? String(listing.price) : '', quantity: '', deliveryDate: '' },
  });

  if (!listing || !farmer) return <div className="container-kc py-12"><EmptyState icon={PackageX} title={t('product.notFound')} action={<Link to="/marketplace" className="btn-primary">{t('nav.marketplace')}</Link>} /></div>;

  const name = pn(listing.productKey, listing.customName);
  const unit = t(`units.${listing.unit}`);
  const images = listing.images.length ? listing.images : [''];
  const reviews = db.reviews.filter((r) => r.toUserId === farmer.id);
  const avg = reviews.length ? reviews.reduce((s, r) => s + r.rating, 0) / reviews.length : 0;
  const pastDeals = db.orders.filter((o) => o.farmerId === farmer.id && o.status === 'delivered').length;
  const others = db.listings.filter((l) => l.farmerId === farmer.id && l.id !== listing.id && l.status === 'active').slice(0, 3);
  const isOwn = user?.id === farmer.id;
  const saved = !!user?.savedListingIds.includes(listing.id);
  const existingConv = user ? db.conversations.find((c) => c.listingId === listing.id && c.buyerId === user.id && c.negotiationStatus !== 'dealConfirmed') : undefined;
  const withOffer = watch('withOffer');

  const requireBuyer = () => {
    if (!user) { navigate('/login', { state: { from: `/product/${listing.id}` } }); return false; }
    if (user.role !== 'buyer') { toast(t('market.loginToEnquire'), 'info'); return false; }
    return true;
  };
  const onChat = () => { if (!requireBuyer()) return; if (existingConv) navigate(`/messages/${existingConv.id}`); else setEnquiryOpen(true); };
  const onCall = () => toast(t('product.callSimulated', { mobile: `+91 ${farmer.mobile}` }), 'info');
  const onWhatsApp = () => {
    const text = encodeURIComponent(`Namaste ${farmer.name}, I saw your ${listing.quantity} ${listing.unit} ${name} listing on KisanConnect.`);
    window.open(`https://wa.me/91${farmer.mobile}?text=${text}`, '_blank', 'noopener');
    toast(t('product.whatsappSimulated'), 'info');
  };
  const submitEnquiry = (d: EnquiryForm) => {
    if (!user) return;
    const convId = chatService.startEnquiry(listing.id, user.id, d.message,
      d.withOffer ? { price: Number(d.price), quantity: Number(d.quantity), deliveryDate: d.deliveryDate } : undefined);
    toast(t('product.enquirySent'));
    setEnquiryOpen(false); reset();
    navigate(`/messages/${convId}`);
  };
  const facts = [
    { icon: Sprout, label: listing.availability === 'ready' ? t('market.availableQty') : t('market.expectedQty'), value: `${formatNumber(listing.quantity, lang)} ${unit}` },
    listing.availability === 'ready'
      ? { icon: Truck, label: t('product.dispatchFrom'), value: `${when(listing.dispatchDate)} · ${formatDate(listing.dispatchDate, lang)}` }
      : { icon: CalendarDays, label: t('product.harvest'), value: `${when(listing.harvestDate)} · ${formatDate(listing.harvestDate, lang)}` },
    ...(listing.availability === 'upcoming' && listing.cropStage ? [{ icon: Sprout, label: t('product.cropStage'), value: t(`cropStages.${listing.cropStage}`) }] : []),
    { icon: MapPin, label: t('product.farmLocation'), value: `${listing.location.village}, ${listing.location.taluka}, ${listing.location.district}` },
  ];

  return (
    <div className="container-kc py-8">
      <button onClick={() => navigate(-1)} className="btn-ghost mb-4 -ml-3"><ArrowLeft className="h-4 w-4" />{t('common.back')}</button>
      {listing.status !== 'active' && <div className="mb-4"><PrototypeNotice text={`${t('product.unavailable')} (${t(`listingStatus.${listing.status}`)})`} /></div>}
      <div className="grid gap-8 lg:grid-cols-5">
        {/* Gallery */}
        <div className="lg:col-span-3">
          <div className="card overflow-hidden">
            <div className="relative aspect-[16/10]">
              <ProductImage src={images[img] || undefined} productKey={listing.productKey} label={name} size="lg" />
              <div className="absolute left-4 top-4 flex gap-2"><AvailabilityBadge type={listing.availability} /><GradeBadge grade={listing.grade} /></div>
            </div>
          </div>
          {listing.images.length > 1 && (
            <div className="mt-3 flex gap-3">
              {listing.images.map((src, i) => (
                <button key={i} onClick={() => setImg(i)} className={`h-20 w-24 overflow-hidden rounded-xl border-2 ${img === i ? 'border-brand' : 'border-transparent'}`}><img src={src} alt="" className="h-full w-full object-cover" /></button>
              ))}
            </div>
          )}
          <div className="card mt-6 p-6">
            <h2 className="font-semibold text-brand-700">{t('product.about')}</h2>
            <p className="mt-2 whitespace-pre-line text-ink/80">{listing.description}</p>
            <p className="mt-4 flex items-center gap-3 text-xs text-ink/50"><span>{t('product.listedOn')}: {formatDate(listing.createdAt, lang)}</span><span className="flex items-center gap-1"><Eye className="h-3.5 w-3.5" />{listing.views} {t('product.views')}</span></p>
          </div>
          <div className="card mt-6 p-6">
            <div className="mb-4 flex items-center justify-between"><h2 className="font-semibold text-brand-700">{t('product.reviewsTitle')}</h2><Stars value={avg} showValue count={reviews.length} /></div>
            {reviews.length === 0 ? <p className="text-sm text-ink/60">{t('product.noReviews')}</p> : (
              <ul className="space-y-4">
                {reviews.slice(0, 5).map((r) => {
                  const from = db.users.find((u) => u.id === r.fromUserId);
                  return (
                    <li key={r.id} className="flex gap-3">
                      <Avatar name={from?.name ?? '?'} src={from?.photo} size={36} />
                      <div><p className="text-sm font-semibold">{from?.businessName ?? from?.name}</p><Stars value={r.rating} size={12} /><p className="mt-1 text-sm text-ink/75">{r.comment}</p><p className="text-[11px] text-ink/45">{formatDate(r.createdAt, lang)}</p></div>
                    </li>
                  );
                })}
              </ul>
            )}
          </div>
        </div>

        {/* Info + actions */}
        <div className="space-y-6 lg:col-span-2">
          <div className="card p-6">
            <div className="flex items-start justify-between gap-2">
              <div>
                <p className="text-xs font-semibold uppercase tracking-wide text-accent-dark">{t(`categories.${listing.category}`)}</p>
                <h1 className="mt-1 font-display text-3xl font-bold text-ink">{name}</h1>
              </div>
              {user?.role === 'buyer' && (
                <button onClick={() => userService.toggleSaved(user.id, listing.id)} className="btn-outline btn-sm">{saved ? <BookmarkCheck className="h-4 w-4 fill-brand" /> : <Bookmark className="h-4 w-4" />}{saved ? t('market.savedProduct') : t('market.saveProduct')}</button>
              )}
            </div>
            <div className="mt-4 rounded-2xl bg-brand-fresh p-4">
              <p className="text-xs text-ink/60">{t('market.farmerPrice')}</p>
              <p className="font-display text-3xl font-bold text-brand-700">{formatINR(listing.price, lang)} <span className="text-base font-medium text-ink/60">/ {unit}</span></p>
              <p className="mt-1 text-xs text-ink/60">{t('product.estValue')}: <span className="font-semibold text-ink">{formatINR(listing.price * listing.quantity, lang)}</span></p>
            </div>
            <dl className="mt-4 space-y-3">
              {facts.map((f) => (
                <div key={f.label} className="flex items-start gap-3">
                  <f.icon className="mt-0.5 h-4 w-4 shrink-0 text-brand" />
                  <div><dt className="text-xs text-ink/55">{f.label}</dt><dd className="text-sm font-semibold">{f.value}</dd></div>
                </div>
              ))}
            </dl>
            <p className="mt-4 text-xs italic text-ink/55">{t('product.farmerSetsPrice')}</p>
            {isOwn ? (
              <div className="mt-5 flex gap-2"><span className="chip bg-brand-100 text-brand-700">{t('product.ownListing')}</span><Link to={`/farmer/edit/${listing.id}`} className="btn-outline btn-sm ml-auto">{t('common.edit')}</Link></div>
            ) : listing.status === 'active' && (
              <div className="mt-5 space-y-2">
                <button onClick={onChat} className="btn-primary w-full py-3"><Send className="h-4 w-4" />{existingConv ? t('enquiries.openChat') : t('product.sendEnquiry')}</button>
                <div className="grid grid-cols-3 gap-2">
                  <button onClick={onCall} className="btn-outline"><Phone className="h-4 w-4" />{t('product.call')}</button>
                  <button onClick={onWhatsApp} className="btn-outline"><MessageCircle className="h-4 w-4" />{t('product.whatsapp')}</button>
                  <button onClick={onChat} className="btn-outline"><MessageSquare className="h-4 w-4" />{t('product.chat')}</button>
                </div>
                {!user && <p className="text-center text-xs text-ink/55">{t('market.loginToEnquire')}</p>}
              </div>
            )}
          </div>

          <div className="card p-6">
            <h2 className="mb-4 font-semibold text-brand-700">{t('product.farmerProfile')}</h2>
            <Link to={`/farmers/${farmer.id}`} className="flex items-center gap-3">
              <Avatar name={farmer.name} src={farmer.photo} size={52} />
              <div className="min-w-0">
                <p className="font-semibold hover:text-brand">{farmer.name}</p>
                <p className="truncate text-xs text-ink/60">{farmer.businessName}</p>
                <div className="mt-1"><VerificationBadge status={farmer.verification} /></div>
              </div>
            </Link>
            <div className="mt-4 grid grid-cols-3 gap-2 text-center text-xs">
              <div className="rounded-xl bg-brand-50 p-2"><p className="font-bold text-brand-700">{avg ? avg.toFixed(1) : '—'}★</p><p className="text-ink/55">{t('reviews.average')}</p></div>
              <div className="rounded-xl bg-brand-50 p-2"><p className="font-bold text-brand-700">{pastDeals}</p><p className="text-ink/55">{t('product.pastDeals')}</p></div>
              <div className="rounded-xl bg-brand-50 p-2"><p className="font-bold text-brand-700">{formatMonthYear(farmer.createdAt, lang)}</p><p className="text-ink/55">{t('product.memberSince')}</p></div>
            </div>
            <p className="mt-3 flex items-center gap-1 text-xs text-ink/60"><MapPin className="h-3.5 w-3.5" />{farmer.location.village}, {t('location.taluka')} {farmer.location.taluka}, {t('location.district')} {farmer.location.district}</p>
          </div>
          {user && !isOwn && (
            <button onClick={() => setReportOpen(true)} className="flex items-center gap-1 text-xs text-ink/50 hover:text-red-600"><Flag className="h-3.5 w-3.5" />{t('common.reportListing')}</button>
          )}
        </div>
      </div>

      {others.length > 0 && (
        <section className="mt-12">
          <h2 className="mb-4 text-xl font-bold text-brand-700">{t('product.otherListings')}</h2>
          <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">{others.map((l) => <ProductCard key={l.id} listing={l} farmer={farmer} />)}</div>
        </section>
      )}

      <Modal open={enquiryOpen} onClose={() => setEnquiryOpen(false)} title={t('product.enquiryTitle')}>
        <form onSubmit={handleSubmit(submitEnquiry)} className="space-y-4" noValidate>
          <div className="flex items-center gap-3 rounded-xl bg-brand-50 p-3 text-sm">
            <div className="h-12 w-12 overflow-hidden rounded-lg"><ProductImage productKey={listing.productKey} src={listing.images[0]} size="sm" /></div>
            <div><p className="font-semibold">{name} · {formatINR(listing.price, lang)}/{unit}</p><p className="text-xs text-ink/60">{farmer.name} · {listing.location.district}</p></div>
          </div>
          <div>
            <label className="label">{t('product.enquiryMessage')} <span className="text-red-500">*</span></label>
            <textarea rows={3} className={`input ${errors.message ? 'input-error' : ''}`} placeholder={t('product.enquiryPlaceholder')} {...register('message', { required: t('validation.required'), minLength: { value: 5, message: t('validation.minLength') } })} />
            {errors.message && <p className="field-error">{errors.message.message}</p>}
          </div>
          <label className="flex items-center gap-2 text-sm font-medium"><input type="checkbox" className="h-4 w-4 accent-brand" {...register('withOffer')} />{t('product.includeOffer')}</label>
          {withOffer && (
            <div className="grid gap-3 sm:grid-cols-3">
              <div>
                <label className="label text-xs">{t('product.offerPrice', { unit })}</label>
                <input type="number" step="0.01" className={`input ${errors.price ? 'input-error' : ''}`} {...register('price', { validate: (v, f) => !f.withOffer || Number(v) > 0 || t('validation.positive') })} />
                {errors.price && <p className="field-error">{errors.price.message}</p>}
              </div>
              <div>
                <label className="label text-xs">{t('product.offerQty', { unit })}</label>
                <input type="number" step="any" className={`input ${errors.quantity ? 'input-error' : ''}`} {...register('quantity', { validate: (v, f) => !f.withOffer || Number(v) > 0 || t('validation.positive') })} />
                {errors.quantity && <p className="field-error">{errors.quantity.message}</p>}
              </div>
              <div>
                <label className="label text-xs">{t('product.deliveryDate')}</label>
                <input type="date" min={todayISODate()} className={`input ${errors.deliveryDate ? 'input-error' : ''}`} {...register('deliveryDate', { validate: (v, f) => !f.withOffer || (!!v && v >= todayISODate()) || t('validation.futureDate') })} />
                {errors.deliveryDate && <p className="field-error">{errors.deliveryDate.message}</p>}
              </div>
            </div>
          )}
          <div className="flex justify-end gap-2"><button type="button" className="btn-outline" onClick={() => setEnquiryOpen(false)}>{t('common.cancel')}</button><button className="btn-primary"><Send className="h-4 w-4" />{t('common.send')}</button></div>
        </form>
      </Modal>

      <Modal open={reportOpen} onClose={() => setReportOpen(false)} title={t('common.reportListing')}>
        <label className="label">{t('common.reason')}</label>
        <textarea rows={3} className="input" value={reason} onChange={(e) => setReason(e.target.value)} />
        <div className="mt-4 flex justify-end gap-2">
          <button className="btn-outline" onClick={() => setReportOpen(false)}>{t('common.cancel')}</button>
          <button className="btn-danger" disabled={reason.trim().length < 3} onClick={() => { if (user) userService.reportListing(listing.id, user.id, reason.trim()); setReason(''); setReportOpen(false); toast(t('common.reportSent')); }}><Flag className="h-4 w-4" />{t('common.report')}</button>
        </div>
      </Modal>
    </div>
  );
}
