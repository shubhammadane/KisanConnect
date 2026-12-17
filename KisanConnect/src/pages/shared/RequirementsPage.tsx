import { CalendarDays, ClipboardList, MapPin, MessageSquare, Plus, Search, Sparkles, Trash2 } from 'lucide-react';
import { useEffect, useState } from 'react';
import { Controller, useForm } from 'react-hook-form';
import { Link, useNavigate, useSearchParams } from 'react-router-dom';
import { useLang } from '../../context/LanguageContext';
import { useToast } from '../../context/ToastContext';
import { useCurrentUser } from '../../hooks/useAuth';
import { useDatabase } from '../../hooks/useData';
import { chatService, requirementService } from '../../services';
import { CATALOG, CATEGORIES } from '../../data/catalog';
import { DISTRICT_NAMES } from '../../data/maharashtra';
import { EmptyState, Field, PageHeader } from '../../components/common/UI';
import { GradeBadge, Pill } from '../../components/common/Badges';
import LocationSelect from '../../components/common/LocationSelect';
import Modal from '../../components/common/Modal';
import Avatar from '../../components/common/Avatar';
import type { BulkRequirement, Grade, Unit } from '../../types';
import { formatDate, formatINR, formatNumber, toKg, todayISODate } from '../../utils/helpers';

interface Form { productKey: string; customName: string; quantity: string; unit: Unit; maxPrice: string; deliveryDate: string; grade: Grade; district: string; taluka: string; businessName: string; instructions: string }

export default function RequirementsPage() {
  const { t, pn, lang } = useLang();
  const toast = useToast();
  const navigate = useNavigate();
  const user = useCurrentUser()!;
  const db = useDatabase();
  const [params, setParams] = useSearchParams();
  const [open, setOpen] = useState(params.get('new') === '1');
  const [scope, setScope] = useState<'all' | 'mine'>(user.role === 'buyer' ? 'mine' : 'all');
  const [onlyMatching, setOnlyMatching] = useState(false);
  const [district, setDistrict] = useState('');
  const [q, setQ] = useState('');
  const [respondTo, setRespondTo] = useState<BulkRequirement | null>(null);
  useEffect(() => { if (params.get('new') === '1') { setOpen(true); params.delete('new'); setParams(params, { replace: true }); } }, []); // eslint-disable-line react-hooks/exhaustive-deps

  const myProducts = new Set(db.listings.filter((l) => l.farmerId === user.id && l.status === 'active').map((l) => l.productKey));
  const isMatch = (r: BulkRequirement) => user.role === 'farmer' && myProducts.has(r.productKey);
  const list = db.requirements.filter((r) => (scope === 'mine' ? r.buyerId === user.id : true) && (!onlyMatching || isMatch(r)) && (!district || r.district === district)
    && (!q.trim() || [pn(r.productKey, r.customName), r.businessName, r.district, r.taluka].join(' ').toLowerCase().includes(q.toLowerCase())))
    .sort((a, b) => Number(isMatch(b)) - Number(isMatch(a)) || b.createdAt.localeCompare(a.createdAt));

  const { register, handleSubmit, control, watch, reset, formState: { errors } } = useForm<Form>({
    defaultValues: { productKey: '', customName: '', quantity: '', unit: 'kg', maxPrice: '', deliveryDate: '', grade: 'A', district: user.location.district, taluka: user.location.taluka, businessName: user.businessName, instructions: '' },
  });
  const unit = watch('unit');
  const productKey = watch('productKey');
  const onSubmit = (d: Form) => {
    requirementService.create(user.id, { productKey: d.productKey, customName: d.productKey === 'other' ? d.customName.trim() : undefined, quantity: Number(d.quantity), unit: d.unit, maxPrice: Number(d.maxPrice), deliveryDate: d.deliveryDate, grade: d.grade, district: d.district, taluka: d.taluka, businessName: d.businessName.trim(), instructions: d.instructions.trim() });
    toast(t('requirements.posted')); setOpen(false); setScope('mine'); reset();
  };
  const req = { required: t('validation.required') };
  const positive = { ...req, validate: (v: string) => Number(v) > 0 || t('validation.positive') };

  return (
    <div>
      <PageHeader title={t('requirements.title')} subtitle={user.role === 'farmer' ? t('requirements.subtitleFarmer') : t('requirements.subtitleBuyer')}
        actions={user.role === 'buyer' ? <button className="btn-accent" onClick={() => setOpen(true)}><Plus className="h-4 w-4" />{t('requirements.post')}</button> : undefined} />
      <div className="mb-5 flex flex-col gap-3 lg:flex-row lg:items-center">
        {user.role === 'buyer' && (
          <div className="flex gap-1 rounded-xl bg-white p-1 shadow-card">
            {(['mine', 'all'] as const).map((s) => <button key={s} onClick={() => setScope(s)} className={`rounded-lg px-4 py-2 text-sm font-semibold ${scope === s ? 'bg-brand text-white' : 'text-ink/70'}`}>{s === 'mine' ? t('requirements.mine') : t('requirements.all')}</button>)}
          </div>
        )}
        <div className="relative flex-1"><Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-ink/40" /><input className="input pl-9" placeholder={t('common.search')} value={q} onChange={(e) => setQ(e.target.value)} /></div>
        <select className="input lg:w-56" value={district} onChange={(e) => setDistrict(e.target.value)} aria-label={t('location.district')}>
          <option value="">{t('location.allDistricts')}</option>
          {DISTRICT_NAMES.map((d) => <option key={d} value={d}>{d}</option>)}
        </select>
        {user.role === 'farmer' && <label className="flex items-center gap-2 text-sm font-medium"><input type="checkbox" className="h-4 w-4 accent-brand" checked={onlyMatching} onChange={(e) => setOnlyMatching(e.target.checked)} />{t('requirements.onlyMatching')}</label>}
      </div>

      {list.length === 0 ? <EmptyState icon={ClipboardList} title={t('requirements.empty')} /> : (
        <div className="grid gap-4 md:grid-cols-2">
          {list.map((r) => {
            const buyer = db.users.find((u) => u.id === r.buyerId);
            const match = isMatch(r);
            const matchingListings = db.listings.filter((l) => l.status === 'active' && l.productKey === r.productKey).length;
            const u = t(`units.${r.unit}`);
            return (
              <div key={r.id} className={`card p-5 ${match ? 'border-2 border-accent' : ''} ${r.status === 'closed' ? 'opacity-60' : ''}`}>
                <div className="flex items-start justify-between gap-2">
                  <div>
                    <div className="flex flex-wrap items-center gap-2"><h3 className="text-lg font-semibold">{pn(r.productKey, r.customName)}</h3><GradeBadge grade={r.grade} />{r.status === 'closed' && <Pill>{t('common.closed')}</Pill>}</div>
                    <p className="text-sm text-ink/65">{r.businessName}{buyer?.businessType && ` · ${t(`businessTypes.${buyer.businessType}`)}`}</p>
                  </div>
                  {match && <span className="chip shrink-0 bg-accent text-white"><Sparkles className="h-3 w-3" />{t('requirements.matches')}</span>}
                </div>
                <div className="mt-3 grid grid-cols-3 gap-2 rounded-xl bg-brand-50 p-3 text-xs">
                  <div><p className="text-ink/55">{t('requirements.quantity')}</p><p className="font-bold">{formatNumber(r.quantity, lang)} {u}</p></div>
                  <div><p className="text-ink/55">{t('requirements.budget')}</p><p className="font-bold">≤ {formatINR(r.maxPrice, lang)}/{u}</p></div>
                  <div><p className="text-ink/55">{t('requirements.deliveryDate')}</p><p className="font-bold">{formatDate(r.deliveryDate, lang)}</p></div>
                </div>
                <p className="mt-2 flex items-center gap-1 text-xs text-ink/60"><MapPin className="h-3.5 w-3.5" />{r.taluka}, {r.district} <CalendarDays className="ml-2 h-3.5 w-3.5" />{formatDate(r.createdAt, lang)}</p>
                {r.instructions && <p className="mt-2 text-sm text-ink/75">“{r.instructions}”</p>}
                <div className="mt-4 flex flex-wrap items-center gap-2">
                  {user.role === 'farmer' && r.status === 'open' && <button className="btn-primary btn-sm" onClick={() => setRespondTo(r)}><MessageSquare className="h-3.5 w-3.5" />{t('requirements.contactBuyer')}</button>}
                  {r.buyerId === user.id && <>
                    <Link to={`/marketplace?q=${encodeURIComponent(pn(r.productKey, r.customName))}`} className="btn-outline btn-sm">{t('requirements.matchingListings')} ({matchingListings})</Link>
                    <button className="btn-outline btn-sm" onClick={() => requirementService.toggleStatus(r.id)}>{r.status === 'open' ? t('requirements.closeReq') : t('requirements.reopenReq')}</button>
                    <button className="btn-danger btn-sm" onClick={() => { if (window.confirm(`${t('common.delete')}?`)) requirementService.remove(r.id); }}><Trash2 className="h-3.5 w-3.5" /></button>
                  </>}
                  {user.role === 'admin' && <button className="btn-danger btn-sm" onClick={() => requirementService.remove(r.id)}><Trash2 className="h-3.5 w-3.5" />{t('common.remove')}</button>}
                </div>
              </div>
            );
          })}
        </div>
      )}

      <Modal open={open} onClose={() => setOpen(false)} title={t('requirements.formTitle')} wide>
        <form onSubmit={handleSubmit(onSubmit)} noValidate className="space-y-4">
          <div className="grid gap-4 sm:grid-cols-2">
            <Field label={t('requirements.product')} error={errors.productKey?.message} required>
              <select className={`input ${errors.productKey ? 'input-error' : ''}`} {...register('productKey', req)}>
                <option value="">{t('listingForm.selectProduct')}</option>
                {CATEGORIES.map((c) => <optgroup key={c} label={t(`categories.${c}`)}>{CATALOG.filter((p) => p.category === c && p.key !== 'other').map((p) => <option key={p.key} value={p.key}>{pn(p.key)}</option>)}</optgroup>)}
                <option value="other">{pn('other')}</option>
              </select>
            </Field>
            {productKey === 'other' ? <Field label={t('listingForm.customName')} error={errors.customName?.message} required><input className="input" {...register('customName', { validate: (v, f) => f.productKey !== 'other' || v.trim().length > 1 || t('validation.required') })} /></Field> :
              <Field label={t('auth.businessName')} error={errors.businessName?.message} required><input className="input" {...register('businessName', req)} /></Field>}
            <div className="grid grid-cols-3 gap-2">
              <div className="col-span-2"><Field label={t('requirements.quantity')} error={errors.quantity?.message} required><input type="number" step="any" className={`input ${errors.quantity ? 'input-error' : ''}`} {...register('quantity', positive)} /></Field></div>
              <Field label={t('listingForm.unit')}><select className="input" {...register('unit')}>{(['kg', 'quintal', 'ton'] as const).map((x) => <option key={x} value={x}>{t(`units.${x}`)}</option>)}</select></Field>
            </div>
            <Field label={t('requirements.maxPrice', { unit: t(`units.${unit}`) })} error={errors.maxPrice?.message} required><input type="number" step="0.01" className={`input ${errors.maxPrice ? 'input-error' : ''}`} {...register('maxPrice', positive)} /></Field>
            <Field label={t('requirements.deliveryDate')} error={errors.deliveryDate?.message} required><input type="date" min={todayISODate()} className={`input ${errors.deliveryDate ? 'input-error' : ''}`} {...register('deliveryDate', { validate: (v) => (!!v && v >= todayISODate()) || t('validation.futureDate') })} /></Field>
            <Field label={t('requirements.quality')}><select className="input" {...register('grade')}>{(['A', 'B', 'C'] as const).map((g) => <option key={g} value={g}>{t(`grades.${g}`)}</option>)}</select></Field>
          </div>
          {productKey === 'other' && <Field label={t('auth.businessName')} error={errors.businessName?.message} required><input className="input" {...register('businessName', req)} /></Field>}
          <p className="text-sm font-semibold text-brand-700">{t('requirements.deliveryDistrict')}</p>
          <Controller control={control} name="district" rules={req} render={({ field: df }) => (
            <Controller control={control} name="taluka" rules={req} render={({ field: tf }) => (
              <LocationSelect required district={df.value} taluka={tf.value} onDistrict={df.onChange} onTaluka={tf.onChange} errors={{ district: errors.district?.message, taluka: errors.taluka?.message }} />
            )} />
          )} />
          <Field label={t('requirements.instructions')}><textarea rows={3} className="input" placeholder={t('requirements.instructionsPh')} {...register('instructions')} /></Field>
          <div className="flex justify-end gap-2"><button type="button" className="btn-outline" onClick={() => setOpen(false)}>{t('common.cancel')}</button><button className="btn-accent">{t('requirements.post')}</button></div>
        </form>
      </Modal>

      {respondTo && <RespondModal req={respondTo} onClose={() => setRespondTo(null)} onDone={(cid) => { setRespondTo(null); navigate(`/messages/${cid}`); }} />}
    </div>
  );
}

function RespondModal({ req, onClose, onDone }: { req: BulkRequirement; onClose: () => void; onDone: (convId: string) => void }) {
  const { t, pn, lang } = useLang();
  const user = useCurrentUser()!;
  const db = useDatabase();
  const buyer = db.users.find((u) => u.id === req.buyerId);
  const mine = db.listings.filter((l) => l.farmerId === user.id && l.status === 'active');
  const matching = mine.filter((l) => l.productKey === req.productKey);
  const options = matching.length ? matching : mine;
  const [listingId, setListingId] = useState(options[0]?.id ?? '');
  const sel = options.find((l) => l.id === listingId);
  const [text, setText] = useState(t('requirements.respondTemplate', { product: pn(req.productKey, req.customName), business: req.businessName }));
  const [price, setPrice] = useState(String(sel?.price ?? req.maxPrice));
  const [withOffer, setWithOffer] = useState(true);
  return (
    <Modal open onClose={onClose} title={t('requirements.contactBuyer')}>
      <div className="mb-4 flex items-center gap-3 rounded-xl bg-brand-50 p-3"><Avatar name={buyer?.name ?? '?'} size={38} /><div className="text-sm"><p className="font-semibold">{req.businessName}</p><p className="text-xs text-ink/60">{pn(req.productKey, req.customName)} · {formatNumber(req.quantity, lang)} {t(`units.${req.unit}`)} · ≤ {formatINR(req.maxPrice, lang)}</p></div></div>
      {options.length === 0 ? (
        <div className="text-center"><p className="text-sm text-ink/70">{t('manage.empty')}</p><Link to="/farmer/add-product" className="btn-primary mt-3">{t('nav.addProduct')}</Link></div>
      ) : (
        <div className="space-y-3">
          <label className="label">{t('enquiries.listing')}</label>
          <select className="input" value={listingId} onChange={(e) => { setListingId(e.target.value); const l = options.find((x) => x.id === e.target.value); if (l) setPrice(String(l.price)); }}>
            {options.map((l) => <option key={l.id} value={l.id}>{pn(l.productKey, l.customName)} · {formatNumber(l.quantity, lang)} {t(`units.${l.unit}`)} · {formatINR(l.price, lang)}</option>)}
          </select>
          <label className="label">{t('product.enquiryMessage')}</label>
          <textarea rows={3} className="input" value={text} onChange={(e) => setText(e.target.value)} />
          <label className="flex items-center gap-2 text-sm"><input type="checkbox" className="h-4 w-4 accent-brand" checked={withOffer} onChange={(e) => setWithOffer(e.target.checked)} />{t('product.includeOffer')}</label>
          {withOffer && sel && <input type="number" className="input" value={price} onChange={(e) => setPrice(e.target.value)} aria-label={t('chat.price')} />}
          <div className="flex justify-end gap-2">
            <button className="btn-outline" onClick={onClose}>{t('common.cancel')}</button>
            <button className="btn-primary" disabled={!listingId || text.trim().length < 3 || (withOffer && !(Number(price) > 0))} onClick={() => {
              const cid = chatService.farmerRespondToRequirement(user.id, req.buyerId, listingId, text, withOffer ? { price: Number(price), quantity: sel ? Math.round((toKg(req.quantity, req.unit) / toKg(1, sel.unit)) * 100) / 100 : req.quantity, deliveryDate: req.deliveryDate >= todayISODate() ? req.deliveryDate : todayISODate() } : undefined);
              onDone(cid);
            }}>{t('common.send')}</button>
          </div>
        </div>
      )}
    </Modal>
  );
}
