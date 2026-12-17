import { Clock, Mail, MapPin, Phone, Send } from 'lucide-react';
import { useForm } from 'react-hook-form';
import { useLang } from '../../context/LanguageContext';
import { useToast } from '../../context/ToastContext';
import { userService } from '../../services';
import { PageHeader } from '../../components/common/UI';

interface Form { name: string; email: string; message: string }
export default function ContactPage() {
  const { t } = useLang();
  const toast = useToast();
  const { register, handleSubmit, reset, formState: { errors } } = useForm<Form>();
  const onSubmit = (d: Form) => { userService.submitContact(d.name, d.email, d.message); toast(t('contact.sent')); reset(); };
  return (
    <div className="container-kc py-10">
      <PageHeader title={t('contact.title')} subtitle={t('contact.subtitle')} />
      <div className="grid gap-6 lg:grid-cols-3">
        <form onSubmit={handleSubmit(onSubmit)} noValidate className="card space-y-4 p-6 lg:col-span-2">
          <div className="grid gap-4 sm:grid-cols-2">
            <div><label className="label">{t('contact.name')} *</label><input className={`input ${errors.name ? 'input-error' : ''}`} {...register('name', { required: t('validation.required') })} />{errors.name && <p className="field-error">{errors.name.message}</p>}</div>
            <div><label className="label">{t('contact.email')} *</label><input type="email" className={`input ${errors.email ? 'input-error' : ''}`} {...register('email', { required: t('validation.required'), pattern: { value: /^[^\s@]+@[^\s@]+\.[^\s@]+$/, message: t('validation.email') } })} />{errors.email && <p className="field-error">{errors.email.message}</p>}</div>
          </div>
          <div><label className="label">{t('contact.message')} *</label><textarea rows={5} className={`input ${errors.message ? 'input-error' : ''}`} {...register('message', { required: t('validation.required'), minLength: { value: 10, message: t('validation.minLength') } })} />{errors.message && <p className="field-error">{errors.message.message}</p>}</div>
          <button className="btn-primary"><Send className="h-4 w-4" />{t('contact.send')}</button>
        </form>
        <div className="card space-y-4 p-6 text-sm">
          <p className="flex gap-3"><MapPin className="h-5 w-5 shrink-0 text-brand" />{t('contact.address')}</p>
          <p className="flex gap-3"><Phone className="h-5 w-5 text-brand" />+91 240 236 6111</p>
          <p className="flex gap-3"><Mail className="h-5 w-5 text-brand" />hello@kisanconnect.in</p>
          <p className="flex gap-3"><Clock className="h-5 w-5 text-brand" />{t('contact.hours')}</p>
          <div className="rounded-xl bg-brand-fresh p-4 text-xs text-ink/70">{t('app.team')}</div>
        </div>
      </div>
    </div>
  );
}
