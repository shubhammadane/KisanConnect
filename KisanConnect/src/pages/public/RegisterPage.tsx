import { Check, FileText, Store, Tractor, Upload } from 'lucide-react';
import { useRef, useState } from 'react';
import { Controller, useForm } from 'react-hook-form';
import { Link, Navigate, useNavigate, useSearchParams } from 'react-router-dom';
import { useLang } from '../../context/LanguageContext';
import { useToast } from '../../context/ToastContext';
import { useCurrentUser } from '../../hooks/useAuth';
import { authService } from '../../services';
import type { BusinessType } from '../../types';
import LocationSelect from '../../components/common/LocationSelect';
import Avatar from '../../components/common/Avatar';
import { PrototypeNotice } from '../../components/common/UI';
import { dashboardPath } from '../../utils/roles';
import { fileToCompressedDataURL } from '../../utils/helpers';

interface Form {
  role: 'farmer' | 'buyer'; name: string; mobile: string; email: string; password: string; confirm: string;
  businessName: string; businessType: BusinessType | ''; district: string; taluka: string; village: string; address: string;
  photo: string; documentName: string; terms: boolean;
}
const BUSINESS: BusinessType[] = ['hotel', 'restaurant', 'mess', 'canteen', 'hostel', 'catering', 'hospital', 'contractor'];

export default function RegisterPage() {
  const { t } = useLang();
  const toast = useToast();
  const navigate = useNavigate();
  const [params] = useSearchParams();
  const user = useCurrentUser();
  const [step, setStep] = useState(0);
  const docRef = useRef<HTMLInputElement>(null);
  const photoRef = useRef<HTMLInputElement>(null);
  const { register, handleSubmit, control, watch, setValue, trigger, formState: { errors } } = useForm<Form>({
    mode: 'onTouched',
    defaultValues: { role: params.get('role') === 'buyer' ? 'buyer' : 'farmer', name: '', mobile: '', email: '', password: '', confirm: '', businessName: '', businessType: '', district: '', taluka: '', village: '', address: '', photo: '', documentName: '', terms: false },
  });
  if (user) return <Navigate to={dashboardPath(user.role)} replace />;
  const role = watch('role');
  const photo = watch('photo');
  const docName = watch('documentName');
  const stepFields: (keyof Form)[][] = [
    ['name', 'mobile', 'email', 'password', 'confirm'],
    ['businessName', 'businessType', 'district', 'taluka', 'village', 'address'],
    ['terms'],
  ];
  const next = async () => { if (await trigger(stepFields[step])) setStep((s) => s + 1); };

  const onSubmit = (d: Form) => {
    authService.register({
      name: d.name.trim(), mobile: d.mobile.trim(), email: d.email, password: d.password, role: d.role, businessName: d.businessName.trim(),
      businessType: d.role === 'buyer' ? (d.businessType as BusinessType) : undefined, location: { district: d.district, taluka: d.taluka, village: d.village.trim() },
      address: d.address.trim(), photo: d.photo || undefined, documentName: d.documentName || undefined,
    });
    toast(t('auth.registered'));
    navigate(dashboardPath(d.role));
  };
  const steps = [t('auth.step1'), t('auth.step2'), t('auth.step3')];

  return (
    <div className="container-kc py-10">
      <div className="card mx-auto max-w-2xl p-6 sm:p-8">
        <h1 className="text-2xl font-bold text-brand-700">{t('auth.registerTitle')}</h1>
        <p className="mt-1 text-sm text-ink/70">{t('auth.registerSubtitle')}</p>

        <ol className="mt-6 flex items-center gap-2">
          {steps.map((s, i) => (
            <li key={s} className="flex flex-1 items-center gap-2">
              <span className={`flex h-8 w-8 shrink-0 items-center justify-center rounded-full text-sm font-bold ${i < step ? 'bg-brand text-white' : i === step ? 'bg-accent text-white' : 'bg-gray-100 text-gray-500'}`}>{i < step ? <Check className="h-4 w-4" /> : i + 1}</span>
              <span className={`hidden text-sm font-medium sm:block ${i === step ? 'text-ink' : 'text-ink/50'}`}>{s}</span>
              {i < steps.length - 1 && <span className="h-px flex-1 bg-brand-100" />}
            </li>
          ))}
        </ol>

        <form onSubmit={handleSubmit(onSubmit)} noValidate className="mt-6">
          {step === 0 && (
            <div className="space-y-4 animate-fadeUp">
              <div>
                <p className="label">{t('auth.iAm')}</p>
                <div className="grid grid-cols-2 gap-3">
                  {(['farmer', 'buyer'] as const).map((r) => (
                    <button type="button" key={r} onClick={() => setValue('role', r)}
                      className={`flex items-center gap-3 rounded-2xl border-2 p-4 text-left transition ${role === r ? 'border-brand bg-brand-fresh' : 'border-gray-200 hover:border-brand-200'}`}>
                      {r === 'farmer' ? <Tractor className="h-6 w-6 text-brand" /> : <Store className="h-6 w-6 text-brand" />}
                      <span className="font-semibold">{t(`roles.${r}`)}</span>
                    </button>
                  ))}
                </div>
              </div>
              <div className="grid gap-4 sm:grid-cols-2">
                <div className="sm:col-span-2">
                  <label className="label">{t('auth.fullName')} <span className="text-red-500">*</span></label>
                  <input className={`input ${errors.name ? 'input-error' : ''}`} {...register('name', { required: t('validation.required'), minLength: { value: 3, message: t('validation.minLength') } })} />
                  {errors.name && <p className="field-error">{errors.name.message}</p>}
                </div>
                <div>
                  <label className="label">{t('auth.mobile')} <span className="text-red-500">*</span></label>
                  <input inputMode="numeric" maxLength={10} className={`input ${errors.mobile ? 'input-error' : ''}`} {...register('mobile', { required: t('validation.required'), pattern: { value: /^[6-9]\d{9}$/, message: t('validation.mobile') }, validate: (v) => !authService.mobileExists(v) || t('validation.mobileTaken') })} />
                  {errors.mobile && <p className="field-error">{errors.mobile.message}</p>}
                </div>
                <div>
                  <label className="label">{t('auth.email')} <span className="text-red-500">*</span></label>
                  <input type="email" className={`input ${errors.email ? 'input-error' : ''}`} {...register('email', { required: t('validation.required'), pattern: { value: /^[^\s@]+@[^\s@]+\.[^\s@]+$/, message: t('validation.email') }, validate: (v) => !authService.emailExists(v) || t('validation.emailTaken') })} />
                  {errors.email && <p className="field-error">{errors.email.message}</p>}
                </div>
                <div>
                  <label className="label">{t('auth.password')} <span className="text-red-500">*</span></label>
                  <input type="password" autoComplete="new-password" className={`input ${errors.password ? 'input-error' : ''}`} {...register('password', { required: t('validation.required'), minLength: { value: 6, message: t('validation.password') } })} />
                  {errors.password && <p className="field-error">{errors.password.message}</p>}
                </div>
                <div>
                  <label className="label">{t('auth.confirmPassword')} <span className="text-red-500">*</span></label>
                  <input type="password" autoComplete="new-password" className={`input ${errors.confirm ? 'input-error' : ''}`} {...register('confirm', { required: t('validation.required'), validate: (v, f) => v === f.password || t('validation.passwordMatch') })} />
                  {errors.confirm && <p className="field-error">{errors.confirm.message}</p>}
                </div>
              </div>
            </div>
          )}

          {step === 1 && (
            <div className="space-y-4 animate-fadeUp">
              <div className="grid gap-4 sm:grid-cols-2">
                <div className={role === 'farmer' ? 'sm:col-span-2' : ''}>
                  <label className="label">{role === 'farmer' ? t('auth.farmName') : t('auth.businessName')} <span className="text-red-500">*</span></label>
                  <input className={`input ${errors.businessName ? 'input-error' : ''}`} {...register('businessName', { required: t('validation.required') })} />
                  {errors.businessName && <p className="field-error">{errors.businessName.message}</p>}
                </div>
                {role === 'buyer' && (
                  <div>
                    <label className="label">{t('auth.businessType')} <span className="text-red-500">*</span></label>
                    <select className={`input ${errors.businessType ? 'input-error' : ''}`} {...register('businessType', { validate: (v, f) => f.role !== 'buyer' || !!v || t('validation.required') })}>
                      <option value="">{t('common.select')}</option>
                      {BUSINESS.map((b) => <option key={b} value={b}>{t(`businessTypes.${b}`)}</option>)}
                    </select>
                    {errors.businessType && <p className="field-error">{errors.businessType.message}</p>}
                  </div>
                )}
              </div>
              <Controller control={control} name="district" rules={{ required: t('validation.required') }} render={({ field: df }) => (
                <Controller control={control} name="taluka" rules={{ required: t('validation.required') }} render={({ field: tf }) => (
                  <LocationSelect required district={df.value} taluka={tf.value} onDistrict={df.onChange} onTaluka={tf.onChange} errors={{ district: errors.district?.message, taluka: errors.taluka?.message }} />
                )} />
              )} />
              <div className="grid gap-4 sm:grid-cols-2">
                <div>
                  <label className="label">{t('location.village')} <span className="text-red-500">*</span></label>
                  <input placeholder={t('location.villagePlaceholder')} className={`input ${errors.village ? 'input-error' : ''}`} {...register('village', { required: t('validation.required') })} />
                  {errors.village && <p className="field-error">{errors.village.message}</p>}
                </div>
                <div>
                  <label className="label">{t('location.address')} <span className="text-red-500">*</span></label>
                  <input className={`input ${errors.address ? 'input-error' : ''}`} {...register('address', { required: t('validation.required') })} />
                  {errors.address && <p className="field-error">{errors.address.message}</p>}
                </div>
              </div>
            </div>
          )}

          {step === 2 && (
            <div className="space-y-5 animate-fadeUp">
              <div>
                <p className="label">{t('auth.photo')} <span className="text-xs font-normal text-ink/50">({t('common.optional')})</span></p>
                <div className="flex items-center gap-4">
                  <Avatar name={watch('name') || '?'} src={photo || undefined} size={64} />
                  <button type="button" className="btn-outline" onClick={() => photoRef.current?.click()}><Upload className="h-4 w-4" />{t('auth.chooseFile')}</button>
                  <input ref={photoRef} type="file" accept="image/*" className="hidden" onChange={async (e) => { const f = e.target.files?.[0]; if (f) { try { setValue('photo', await fileToCompressedDataURL(f, 256)); } catch { toast(t('validation.imageOnly'), 'error'); } } }} />
                </div>
              </div>
              <div>
                <p className="label">{t('auth.document')} <span className="text-xs font-normal text-ink/50">({t('common.optional')})</span></p>
                <button type="button" onClick={() => docRef.current?.click()} className="flex w-full items-center gap-3 rounded-2xl border-2 border-dashed border-brand-200 p-4 text-left hover:border-brand hover:bg-brand-50">
                  <FileText className="h-6 w-6 text-brand" />
                  <span className="flex-1 text-sm">{docName || t('auth.chooseFile')}<span className="block text-xs text-ink/50">{t('auth.documentHint')}</span></span>
                </button>
                <input ref={docRef} type="file" accept=".pdf,image/*" className="hidden" onChange={(e) => setValue('documentName', e.target.files?.[0]?.name ?? '')} />
              </div>
              <PrototypeNotice text={t('verification.simulated')} />
              <label className="flex items-start gap-2 text-sm">
                <input type="checkbox" className="mt-0.5 h-4 w-4 accent-brand" {...register('terms', { validate: (v) => v || t('validation.terms') })} />
                {t('auth.terms')}
              </label>
              {errors.terms && <p className="field-error">{errors.terms.message}</p>}
            </div>
          )}

          <div className="mt-8 flex justify-between gap-3">
            {step > 0 ? <button type="button" className="btn-outline" onClick={() => setStep((s) => s - 1)}>{t('auth.previous')}</button> : <span />}
            {step < 2 ? <button type="button" className="btn-primary" onClick={next}>{t('auth.next')}</button> : <button type="submit" className="btn-primary">{t('auth.registerBtn')}</button>}
          </div>
        </form>
        <p className="mt-6 text-center text-sm text-ink/70">{t('auth.haveAccount')} <Link to="/login" className="font-semibold text-brand hover:underline">{t('nav.login')}</Link></p>
      </div>
    </div>
  );
}
