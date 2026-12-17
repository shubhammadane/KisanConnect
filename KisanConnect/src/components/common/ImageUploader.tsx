import { ImagePlus, X } from 'lucide-react';
import { useRef, useState } from 'react';
import { useLang } from '../../context/LanguageContext';
import { fileToCompressedDataURL } from '../../utils/helpers';

export default function ImageUploader({ images, onChange, max = 4 }: { images: string[]; onChange: (imgs: string[]) => void; max?: number }) {
  const { t } = useLang();
  const ref = useRef<HTMLInputElement>(null);
  const [error, setError] = useState('');
  const onFiles = async (files: FileList | null) => {
    if (!files) return;
    setError('');
    const list = Array.from(files);
    if (images.length + list.length > max) setError(t('validation.maxImages', { n: max }));
    const out: string[] = [];
    for (const f of list.slice(0, Math.max(0, max - images.length))) {
      try { out.push(await fileToCompressedDataURL(f)); } catch { setError(t('validation.imageOnly')); }
    }
    onChange([...images, ...out]);
    if (ref.current) ref.current.value = '';
  };
  return (
    <div>
      <div className="flex flex-wrap gap-3">
        {images.map((src, i) => (
          <div key={i} className="group relative h-24 w-24 overflow-hidden rounded-xl border border-brand-100">
            <img src={src} alt="" className="h-full w-full object-cover" />
            <button type="button" onClick={() => onChange(images.filter((_, j) => j !== i))} className="absolute right-1 top-1 rounded-full bg-white/90 p-1 text-red-600 shadow" aria-label={t('common.removeImage')}><X className="h-3.5 w-3.5" /></button>
          </div>
        ))}
        {images.length < max && (
          <button type="button" onClick={() => ref.current?.click()} className="flex h-24 w-24 flex-col items-center justify-center gap-1 rounded-xl border-2 border-dashed border-brand-200 text-brand transition hover:border-brand hover:bg-brand-50">
            <ImagePlus className="h-6 w-6" /><span className="text-[11px] font-medium">{t('common.upload')}</span>
          </button>
        )}
      </div>
      <input ref={ref} type="file" accept="image/*" multiple className="hidden" onChange={(e) => onFiles(e.target.files)} />
      {error && <p className="field-error">{error}</p>}
    </div>
  );
}
