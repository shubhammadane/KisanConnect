import { DISTRICT_NAMES, getTalukas } from '../../data/maharashtra';
import { useLang } from '../../context/LanguageContext';

interface Props {
  district: string; taluka: string;
  onDistrict: (d: string) => void; onTaluka: (t: string) => void;
  allowAll?: boolean; errors?: { district?: string; taluka?: string }; required?: boolean; compact?: boolean;
}

/** District → Taluka dependent dropdowns covering all 36 Maharashtra districts. */
export default function LocationSelect({ district, taluka, onDistrict, onTaluka, allowAll, errors, required, compact }: Props) {
  const { t } = useLang();
  const talukas = getTalukas(district);
  return (
    <div className={compact ? 'contents' : 'grid gap-4 sm:grid-cols-2'}>
      <div>
        <label className="label">{t('location.district')}{required && <span className="text-red-500"> *</span>}</label>
        <select className={`input ${errors?.district ? 'input-error' : ''}`} value={district} onChange={(e) => { onDistrict(e.target.value); onTaluka(''); }} aria-label={t('location.district')}>
          <option value="">{allowAll ? t('location.allDistricts') : t('location.selectDistrict')}</option>
          {DISTRICT_NAMES.map((d) => <option key={d} value={d}>{d}</option>)}
        </select>
        {errors?.district && <p className="field-error">{errors.district}</p>}
      </div>
      <div>
        <label className="label">{t('location.taluka')}{required && <span className="text-red-500"> *</span>}</label>
        <select className={`input ${errors?.taluka ? 'input-error' : ''}`} value={taluka} onChange={(e) => onTaluka(e.target.value)} disabled={!district} aria-label={t('location.taluka')}>
          <option value="">{!district ? t('location.selectDistrictFirst') : allowAll ? t('location.allTalukas') : t('location.selectTaluka')}</option>
          {talukas.map((tk) => <option key={tk} value={tk}>{tk}</option>)}
        </select>
        {errors?.taluka && <p className="field-error">{errors.taluka}</p>}
      </div>
    </div>
  );
}
