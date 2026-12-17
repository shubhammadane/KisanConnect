import { Camera, FileText, MessageSquareWarning, Save } from 'lucide-react';
import { useRef, useState } from 'react';
import { Controller, useForm } from 'react-hook-form';
import { useLang } from '../../context/LanguageContext';
import { useToast } from '../../context/ToastContext';
import { useCurrentUser } from '../../hooks/useAuth';
import { userService } from '../../services';
import { Field, PageHeader, PrototypeNotice, SectionCard } from '../../components/common/UI';
import Avatar from '../../components/common/Avatar';
import LocationSelect from '../../components/common/LocationSelect';
import { VerificationBadge } from '../../components/common/Badges';
import Modal from '../../components/common/Modal';
import type { BusinessType } from '../../types';
import { fileToCompressedDataURL, formatDate } from '../../utils/helpers';

interface Form { name: string; mobile: string; businessName: string; businessType: BusinessType | ''; district: string; taluka: string; village: string; address: string }
const BUSINESS: BusinessType[] = ['hotel', 'restaurant', 'mess', 'canteen', 'hostel', 'catering', 'hospital', 'contractor'];

export default function ProfilePage() {
  const { t, lang } = useLang();
  const toast = useToast();
  const user = useCurrentUser()!;
  const photoRef = useRef<HTMLInputElement>(null);
  const docRef = useRef<HTMLInputElement>(null);
  const [complaintOpen, setComplaintOpen] = useState(false);
  const [subject, setSubject] = useState('');
  const [message, setMessage] = useState('');
  const { register, handleSubmit, control, formState: { errors, isDirty }, reset } = useForm<Form>({
    defaultValues: { name: user.name, mobile: user.mobile, businessName: user.businessName, businessType: user.businessType ?? '', district: user.location.district, taluka: user.location.taluka, village: user.location.village, address: user.address },
  });
  const onSubmit = (d: Form) => {
    userService.updateProfile(user.id, { name: d.name.trim(), mobile: d.mobile.trim(), businessName: d.businessName.trim(), businessType: d.businessType || undefined, location: { district: d.district, taluka: d.taluka, village: d.village.trim() }, address: d.address.trim() });
    reset(d); toast(t('profile.updated'));
  };
  const req = { required: t('validation.required') };
  return (
    <div>
      <PageHeader title={t('profile.title')} subtitle={t('profile.subtitle')} actions={user.role !== 'admin' ? <button className="btn-outline" onClick={() => setComplaintOpen(true)}><MessageSquareWarning className="h-4 w-4" />{t('profile.complaint')}</button> : undefined} />
      <div className="grid gap-6 lg:grid-cols-3">
        <div className="space-y-6">
          <div className="card p-6 text-center">
            <div className="relative mx-auto w-fit">
              <Avatar name={user.name} src={user.photo} size={96} />
              <button onClick={() => photoRef.current?.click()} className="absolute bottom-0 right-0 rounded-full bg-brand p-2 text-white shadow" aria-label={t('profile.changePhoto')}><Camera className="h-4 w-4" /></button>
              <input ref={photoRef} type="file" accept="image/*" className="hidden" onChange={async (e) => { const f = e.target.files?.[0]; if (!f) return; try { userService.updateProfile(user.id, { photo: await fileToCompressedDataURL(f, 256) }); toast(t('profile.updated')); } catch { toast(t('validation.imageOnly'), 'error'); } }} />
            </div>
            <p className="mt-3 text-lg font-semibold">{user.name}</p>
            <p className="text-sm text-ink/60">{t(`roles.${user.role}`)} · {user.email}</p>
            <p className="mt-1 text-xs text-ink/50">{t('admin.joined')}: {formatDate(user.createdAt, lang)}</p>
          </div>
          {user.role !== 'admin' && (
            <SectionCard title={t('profile.verificationTitle')}>
              <VerificationBadge status={user.verification} />
              <div className="mt-3 flex items-center gap-2 rounded-xl bg-brand-50 p-3 text-sm"><FileText className="h-4 w-4 text-brand" /><span className="flex-1 truncate">{user.documentName ?? t('profile.noDocument')}</span>
                <button className="btn-ghost btn-sm" onClick={() => docRef.current?.click()}>{t('common.change')}</button></div>
              <input ref={docRef} type="file" accept=".pdf,image/*" className="hidden" onChange={(e) => { const n = e.target.files?.[0]?.name; if (n) { userService.updateProfile(user.id, { documentName: n }); toast(t('profile.updated')); } }} />
              <div className="mt-3"><PrototypeNotice text={t('verification.simulated')} /></div>
            </SectionCard>
          )}
        </div>
        <form onSubmit={handleSubmit(onSubmit)} noValidate className="card space-y-5 p-6 lg:col-span-2">
          <h2 className="font-semibold text-brand-700">{t('profile.personal')}</h2>
          <div className="grid gap-4 sm:grid-cols-2">
            <Field label={t('auth.fullName')} error={errors.name?.message} required><input className={`input ${errors.name ? 'input-error' : ''}`} {...register('name', req)} /></Field>
            <Field label={t('auth.mobile')} error={errors.mobile?.message} required><input className={`input ${errors.mobile ? 'input-error' : ''}`} {...register('mobile', { ...req, pattern: { value: /^[6-9]\d{9}$/, message: t('validation.mobile') } })} /></Field>
            <Field label={t('auth.email')}><input className="input" value={user.email} disabled /></Field>
          </div>
          <h2 className="pt-2 font-semibold text-brand-700">{t('profile.business')}</h2>
          <div className="grid gap-4 sm:grid-cols-2">
            <Field label={user.role === 'farmer' ? t('auth.farmName') : t('auth.businessName')} error={errors.businessName?.message} required><input className={`input ${errors.businessName ? 'input-error' : ''}`} {...register('businessName', req)} /></Field>
            {user.role === 'buyer' && <Field label={t('auth.businessType')}><select className="input" {...register('businessType')}>{BUSINESS.map((b) => <option key={b} value={b}>{t(`businessTypes.${b}`)}</option>)}</select></Field>}
          </div>
          <Controller control={control} name="district" rules={req} render={({ field: df }) => (
            <Controller control={control} name="taluka" rules={req} render={({ field: tf }) => (
              <LocationSelect required district={df.value} taluka={tf.value} onDistrict={df.onChange} onTaluka={tf.onChange} errors={{ district: errors.district?.message, taluka: errors.taluka?.message }} />
            )} />
          )} />
          <div className="grid gap-4 sm:grid-cols-2">
            <Field label={t('location.village')} error={errors.village?.message} required><input className={`input ${errors.village ? 'input-error' : ''}`} {...register('village', req)} /></Field>
            <Field label={t('location.address')} error={errors.address?.message} required><input className={`input ${errors.address ? 'input-error' : ''}`} {...register('address', req)} /></Field>
          </div>
          <div className="flex justify-end"><button className="btn-primary" disabled={!isDirty}><Save className="h-4 w-4" />{t('common.saveChanges')}</button></div>
        </form>
      </div>
      <Modal open={complaintOpen} onClose={() => setComplaintOpen(false)} title={t('profile.complaint')}>
        <label className="label">{t('profile.complaintSubject')}</label>
        <input className="input" value={subject} onChange={(e) => setSubject(e.target.value)} />
        <label className="label mt-3">{t('profile.complaintMessage')}</label>
        <textarea rows={4} className="input" value={message} onChange={(e) => setMessage(e.target.value)} />
        <div className="mt-4 flex justify-end gap-2">
          <button className="btn-outline" onClick={() => setComplaintOpen(false)}>{t('common.cancel')}</button>
          <button className="btn-primary" disabled={subject.trim().length < 3 || message.trim().length < 5} onClick={() => { userService.submitComplaint(user.id, subject.trim(), message.trim()); setSubject(''); setMessage(''); setComplaintOpen(false); toast(t('profile.complaintSent')); }}>{t('common.submit')}</button>
        </div>
      </Modal>
    </div>
  );
}
