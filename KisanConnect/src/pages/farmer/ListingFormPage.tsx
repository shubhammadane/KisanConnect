import { CalendarClock, PackageCheck, Save, Send } from 'lucide-react';
import { useEffect, useState } from 'react';
import { Controller, useForm } from 'react-hook-form';
import { useNavigate, useParams, useSearchParams } from 'react-router-dom';
import { useLang } from '../../context/LanguageContext';
import { useToast } from '../../context/ToastContext';
import { useCurrentUser } from '../../hooks/useAuth';
import { productService } from '../../services';
import { CATALOG, CATEGORIES, getCatalogItem } from '../../data/catalog';
import type { AvailabilityType, Category, CropStage, Grade, Unit } from '../../types';
import { PageHeader, Field } from '../../components/common/UI';
import LocationSelect from '../../components/common/LocationSelect';
import ImageUploader from '../../components/common/ImageUploader';
import { formatINR, todayISODate } from '../../utils/helpers';
import NotFoundPage from '../public/NotFoundPage';

interface Form {
  availability: AvailabilityType; productKey: string; customName: string; category: Category; description: string;
  quantity: string; unit: Unit; price: string; grade: Grade; district: string; taluka: string; village: string;
  dispatchDate: string; harvestDate: string; cropStage: CropStage | '';
}
const STAGES: CropStage[] = ['sowing', 'vegetative', 'flowering', 'fruiting', 'maturing', 'harvestReady'];

export default function ListingFormPage() {
  const { id } = useParams();
  const [params] = useSearchParams();
  const { t, pn, lang } = useLang();
  const toast = useToast();
  const navigate = useNavigate();
  const user = useCurrentUser()!;
  const existing = id ? productService.getById(id) : undefined;
  const [images, setImages] = useState<string[]>(existing?.images ?? []);

  const { register, handleSubmit, control, watch, setValue, formState: { errors, isSubmitting } } = useForm<Form>({
    defaultValues: existing ? {
      availability: existing.availability, productKey: existing.productKey, customName: existing.customName ?? '', category: existing.category, description: existing.description,
      quantity: String(existing.quantity), unit: existing.unit, price: String(existing.price), grade: existing.grade, district: existing.location.district, taluka: existing.location.taluka,
      village: existing.location.village, dispatchDate: existing.dispatchDate ?? '', harvestDate: existing.harvestDate ?? '', cropStage: existing.cropStage ?? '',
    } : {
      availability: params.get('type') === 'upcoming' ? 'upcoming' : 'ready', productKey: '', customName: '', category: 'vegetables', description: '', quantity: '', unit: 'kg', price: '', grade: 'A',
      district: user.location.district, taluka: user.location.taluka, village: user.location.village, dispatchDate: todayISODate(), harvestDate: '', cropStage: '',
    },
  });
  const availability = watch('availability');
  const productKey = watch('productKey');
  const unit = watch('unit');
  const qty = Number(watch('quantity')) || 0;
  const price = Number(watch('price')) || 0;

  // Auto-select category from the catalogue product
  useEffect(() => { if (productKey && productKey !== 'other') setValue('category', getCatalogItem(productKey).category); }, [productKey, setValue]);

  if (id && (!existing || existing.farmerId !== user.id)) return <NotFoundPage />;

  const onSubmit = (d: Form) => {
    const input = {
      productKey: d.productKey, customName: d.productKey === 'other' ? d.customName.trim() : undefined, category: d.productKey !== 'other' ? getCatalogItem(d.productKey).category : d.category, images, description: d.description.trim(),
      quantity: Number(d.quantity), unit: d.unit, price: Number(d.price), grade: d.grade, location: { district: d.district, taluka: d.taluka, village: d.village.trim() },
      availability: d.availability, dispatchDate: d.availability === 'ready' ? d.dispatchDate : undefined, harvestDate: d.availability === 'upcoming' ? d.harvestDate : undefined,
      cropStage: d.availability === 'upcoming' ? (d.cropStage as CropStage) : undefined,
    };
    if (existing) { productService.update(existing.id, input); toast(t('listingForm.updated')); navigate('/farmer/listings'); return; }
    const created = productService.create(user.id, input);
    toast(created.status === 'active' ? t('listingForm.published') : t('listingForm.publishedPending'), created.status === 'active' ? 'success' : 'info');
    navigate('/farmer/listings');
  };
  const req = { required: t('validation.required') };
  const positive = { ...req, validate: (v: string) => Number(v) > 0 || t('validation.positive') };
  const unitLabel = t(`units.${unit}`);

  return (
    <div>
      <PageHeader title={existing ? t('listingForm.editTitle') : t('listingForm.addTitle')} subtitle={t('listingForm.subtitle')} />
      <form onSubmit={handleSubmit(onSubmit)} noValidate className="space-y-6">
        <div className="card p-6">
          <p className="label">{t('listingForm.type')}</p>
          <div className="grid gap-3 sm:grid-cols-2">
            {([['ready', PackageCheck, t('availability.ready'), t('listingForm.readyDesc'), 'border-brand bg-brand-fresh'], ['upcoming', CalendarClock, t('availability.upcoming'), t('listingForm.upcomingDesc'), 'border-accent bg-accent-light']] as const).map(([v, Icon, title, desc, cls]) => (
              <button type="button" key={v} onClick={() => setValue('availability', v)} className={`flex items-start gap-3 rounded-2xl border-2 p-4 text-left transition ${availability === v ? cls : 'border-gray-200 hover:border-brand-200'}`}>
                <Icon className={`h-7 w-7 shrink-0 ${v === 'ready' ? 'text-brand' : 'text-accent'}`} />
                <span><span className="block font-semibold">{title}</span><span className="text-sm text-ink/65">{desc}</span></span>
              </button>
            ))}
          </div>
        </div>

        <div className="card grid gap-5 p-6 md:grid-cols-2">
          <Field label={t('listingForm.product')} error={errors.productKey?.message} required>
            <select className={`input ${errors.productKey ? 'input-error' : ''}`} {...register('productKey', req)}>
              <option value="">{t('listingForm.selectProduct')}</option>
              {CATEGORIES.map((c) => (
                <optgroup key={c} label={t(`categories.${c}`)}>
                  {CATALOG.filter((p) => p.category === c && p.key !== 'other').map((p) => <option key={p.key} value={p.key}>{pn(p.key)}</option>)}
                </optgroup>
              ))}
              <option value="other">{pn('other')}</option>
            </select>
          </Field>
          {productKey === 'other' ? (
            <Field label={t('listingForm.customName')} error={errors.customName?.message} required>
              <input className={`input ${errors.customName ? 'input-error' : ''}`} placeholder={t('listingForm.customNamePh')} {...register('customName', { validate: (v, f) => f.productKey !== 'other' || v.trim().length > 1 || t('validation.required') })} />
            </Field>
          ) : <div className="hidden md:block" />}
          <Field label={t('listingForm.category')} required>
            <select className="input" {...register('category')} disabled={!!productKey && productKey !== 'other'}>
              {CATEGORIES.map((c) => <option key={c} value={c}>{t(`categories.${c}`)}</option>)}
            </select>
          </Field>
          <Field label={availability === 'ready' ? t('listingForm.grade') : t('listingForm.expectedGrade')} required>
            <select className="input" {...register('grade')}>{(['A', 'B', 'C'] as const).map((g) => <option key={g} value={g}>{t(`grades.${g}`)}</option>)}</select>
          </Field>
          <div className="grid grid-cols-3 gap-3 md:col-span-2">
            <div className="col-span-2">
              <Field label={availability === 'ready' ? t('listingForm.quantity') : t('listingForm.expectedQuantity')} error={errors.quantity?.message} required>
                <input type="number" step="any" min={0} className={`input ${errors.quantity ? 'input-error' : ''}`} {...register('quantity', positive)} />
              </Field>
            </div>
            <Field label={t('listingForm.unit')} required>
              <select className="input" {...register('unit')}>{(['kg', 'quintal', 'ton'] as const).map((u) => <option key={u} value={u}>{t(`units.${u}`)}</option>)}</select>
            </Field>
          </div>
          <Field label={availability === 'ready' ? t('listingForm.sellingPrice', { unit: unitLabel }) : t('listingForm.price', { unit: unitLabel })} error={errors.price?.message} required
            hint={qty && price ? `${t('listingForm.lotValue')}: ${formatINR(qty * price, lang)}` : undefined}>
            <input type="number" step="0.01" min={0} className={`input ${errors.price ? 'input-error' : ''}`} {...register('price', positive)} />
          </Field>
          {availability === 'ready' ? (
            <Field label={t('listingForm.dispatchDate')} error={errors.dispatchDate?.message} required>
              <input type="date" className={`input ${errors.dispatchDate ? 'input-error' : ''}`} {...register('dispatchDate', { validate: (v, f) => f.availability !== 'ready' || !!v || t('validation.required') })} />
            </Field>
          ) : (
            <Field label={t('listingForm.harvestDate')} error={errors.harvestDate?.message} required>
              <input type="date" min={todayISODate()} className={`input ${errors.harvestDate ? 'input-error' : ''}`} {...register('harvestDate', { validate: (v, f) => f.availability !== 'upcoming' || (!!v && v >= todayISODate()) || t('validation.futureDate') })} />
            </Field>
          )}
          {availability === 'upcoming' && (
            <Field label={t('listingForm.cropStage')} error={errors.cropStage?.message} required>
              <select className={`input ${errors.cropStage ? 'input-error' : ''}`} {...register('cropStage', { validate: (v, f) => f.availability !== 'upcoming' || !!v || t('validation.required') })}>
                <option value="">{t('listingForm.selectStage')}</option>
                {STAGES.map((s) => <option key={s} value={s}>{t(`cropStages.${s}`)}</option>)}
              </select>
            </Field>
          )}
          <div className="md:col-span-2">
            <Field label={t('listingForm.description')} error={errors.description?.message} required>
              <textarea rows={3} className={`input ${errors.description ? 'input-error' : ''}`} placeholder={t('listingForm.descriptionPh')} {...register('description', { required: t('validation.required'), minLength: { value: 10, message: t('validation.minLength') } })} />
            </Field>
          </div>
        </div>

        <div className="card p-6">
          <p className="label">{availability === 'ready' ? t('listingForm.images') : t('listingForm.fieldImages')}</p>
          <ImageUploader images={images} onChange={setImages} />
          <p className="mt-2 text-xs text-ink/55">{t('listingForm.imagesHint')}</p>
        </div>

        <div className="card space-y-4 p-6">
          <p className="font-semibold text-brand-700">{t('listingForm.location')}</p>
          <Controller control={control} name="district" rules={req} render={({ field: df }) => (
            <Controller control={control} name="taluka" rules={req} render={({ field: tf }) => (
              <LocationSelect required district={df.value} taluka={tf.value} onDistrict={df.onChange} onTaluka={tf.onChange} errors={{ district: errors.district?.message, taluka: errors.taluka?.message }} />
            )} />
          )} />
          <Field label={t('location.village')} error={errors.village?.message} required>
            <input className={`input ${errors.village ? 'input-error' : ''}`} {...register('village', req)} />
          </Field>
        </div>

        <div className="flex justify-end gap-3">
          <button type="button" className="btn-outline" onClick={() => navigate(-1)}>{t('common.cancel')}</button>
          <button type="submit" disabled={isSubmitting} className={availability === 'upcoming' && !existing ? 'btn-accent' : 'btn-primary'}>
            {existing ? <><Save className="h-4 w-4" />{t('listingForm.update')}</> : <><Send className="h-4 w-4" />{availability === 'upcoming' ? t('listingForm.publishUpcoming') : t('listingForm.publish')}</>}
          </button>
        </div>
      </form>
    </div>
  );
}
