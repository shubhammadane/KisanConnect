import { Sprout } from 'lucide-react';
import { Link } from 'react-router-dom';
import { useLang } from '../../context/LanguageContext';
export default function NotFoundPage() {
  const { t } = useLang();
  return (
    <div className="container-kc flex flex-col items-center py-24 text-center">
      <Sprout className="h-14 w-14 text-brand" />
      <h1 className="mt-4 text-4xl font-bold text-brand-700">404</h1>
      <p className="mt-2 text-lg font-semibold">{t('common.notFound')}</p>
      <p className="mt-1 text-ink/65">{t('common.notFoundText')}</p>
      <Link to="/" className="btn-primary mt-6">{t('common.goHome')}</Link>
    </div>
  );
}
