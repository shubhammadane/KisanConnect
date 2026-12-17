import { Mail, MapPin, Phone } from 'lucide-react';
import { Link } from 'react-router-dom';
import Logo from './Logo';
import { useLang } from '../../context/LanguageContext';

export default function Footer() {
  const { t } = useLang();
  return (
    <footer className="mt-16 bg-brand-700 text-white no-print">
      <div className="container-kc grid gap-10 py-12 md:grid-cols-4">
        <div className="md:col-span-1">
          <Logo light />
          <p className="mt-3 text-sm text-white/75">{t('footer.about')}</p>
          <p className="mt-3 text-xs italic text-white/60">“{t('about.motto')}”</p>
        </div>
        <div>
          <h4 className="mb-3 text-sm font-semibold uppercase tracking-wide text-accent">{t('footer.quick')}</h4>
          <ul className="space-y-2 text-sm text-white/80">
            <li><Link className="hover:text-white" to="/">{t('nav.home')}</Link></li>
            <li><Link className="hover:text-white" to="/marketplace">{t('nav.marketplace')}</Link></li>
            <li><Link className="hover:text-white" to="/about">{t('nav.about')}</Link></li>
            <li><Link className="hover:text-white" to="/contact">{t('nav.contact')}</Link></li>
          </ul>
        </div>
        <div>
          <h4 className="mb-3 text-sm font-semibold uppercase tracking-wide text-accent">{t('footer.forUsers')}</h4>
          <ul className="space-y-2 text-sm text-white/80">
            <li><Link className="hover:text-white" to="/register?role=farmer">{t('home.registerFarmer')}</Link></li>
            <li><Link className="hover:text-white" to="/register?role=buyer">{t('home.registerBuyer')}</Link></li>
            <li><Link className="hover:text-white" to="/marketplace?availability=upcoming">{t('home.exploreUpcoming')}</Link></li>
            <li><Link className="hover:text-white" to="/login">{t('nav.login')}</Link></li>
          </ul>
        </div>
        <div>
          <h4 className="mb-3 text-sm font-semibold uppercase tracking-wide text-accent">{t('footer.contactUs')}</h4>
          <ul className="space-y-2 text-sm text-white/80">
            <li className="flex gap-2"><MapPin className="mt-0.5 h-4 w-4 shrink-0" />{t('contact.address')}</li>
            <li className="flex gap-2"><Phone className="h-4 w-4" />+91 240 236 6111</li>
            <li className="flex gap-2"><Mail className="h-4 w-4" />hello@kisanconnect.in</li>
          </ul>
        </div>
      </div>
      <div className="border-t border-white/10">
        <div className="container-kc flex flex-col gap-1 py-4 text-xs text-white/60 sm:flex-row sm:justify-between">
          <span>© {new Date().getFullYear()} KisanConnect · {t('footer.rights')}</span>
          <span>{t('footer.disclaimer')}</span>
        </div>
      </div>
    </footer>
  );
}
