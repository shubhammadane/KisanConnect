import { getCatalogItem } from '../../data/catalog';
import { classNames } from '../../utils/helpers';

/** Shows the listing photo, or a generated illustration (never a broken image link). */
export default function ProductImage({ src, productKey, className = '', label, size = 'md' }: { src?: string; productKey: string; className?: string; label?: string; size?: 'sm' | 'md' | 'lg' }) {
  const item = getCatalogItem(productKey);
  if (src) return <img src={src} alt={label ?? item.names.en} className={classNames('h-full w-full object-cover', className)} />;
  const emojiSize = size === 'lg' ? 'text-8xl' : size === 'sm' ? 'text-3xl' : 'text-6xl';
  return (
    <div role="img" aria-label={label ?? item.names.en} className={classNames('relative flex h-full w-full items-center justify-center overflow-hidden', className)}
      style={{ background: `linear-gradient(135deg, ${item.hue[0]} 0%, #ffffff 55%, ${item.hue[0]} 100%)` }}>
      <svg className="absolute inset-0 h-full w-full opacity-[0.18]" viewBox="0 0 200 120" preserveAspectRatio="none" aria-hidden>
        <path d="M0 95 Q50 80 100 92 T200 88 V120 H0Z" fill={item.hue[1]} />
        <path d="M0 105 Q60 95 120 104 T200 100 V120 H0Z" fill={item.hue[1]} opacity=".6" />
        {[20, 45, 70, 130, 155, 180].map((x) => <path key={x} d={`M${x} 92 q4 -14 0 -22 q-4 8 0 22`} fill="#21845B" />)}
      </svg>
      <span className={classNames('relative drop-shadow-sm select-none', emojiSize)} aria-hidden>{item.emoji}</span>
    </div>
  );
}
