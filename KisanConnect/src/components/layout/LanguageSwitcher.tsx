import { Languages } from 'lucide-react';
import { useLang } from '../../context/LanguageContext';
import { LANGS } from '../../i18n';
import type { Lang } from '../../types';

export default function LanguageSwitcher({ className = '' }: { className?: string }) {
  const { lang, setLang, t } = useLang();
  return (
    <label className={`relative flex items-center ${className}`}>
      <Languages className="pointer-events-none absolute left-2.5 h-4 w-4 text-brand" />
      <select aria-label={t('lang.label')} value={lang} onChange={(e) => setLang(e.target.value as Lang)}
        className="cursor-pointer appearance-none rounded-xl border border-brand-200 bg-white py-2 pl-8 pr-3 text-sm font-medium text-brand-700 hover:border-brand focus:outline-none focus:ring-2 focus:ring-brand/20">
        {LANGS.map((l) => <option key={l} value={l}>{t(`lang.${l}`)}</option>)}
      </select>
    </label>
  );
}
