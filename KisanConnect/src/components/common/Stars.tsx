import { Star } from 'lucide-react';
import { useState } from 'react';

export function Stars({ value, size = 14, showValue = false, count }: { value: number; size?: number; showValue?: boolean; count?: number }) {
  return (
    <span className="inline-flex items-center gap-1">
      <span className="inline-flex">
        {[1, 2, 3, 4, 5].map((i) => (
          <Star key={i} style={{ width: size, height: size }} className={i <= Math.round(value) ? 'fill-accent text-accent' : 'fill-gray-200 text-gray-200'} />
        ))}
      </span>
      {showValue && <span className="text-xs font-semibold text-ink">{value ? value.toFixed(1) : '—'}{count !== undefined && <span className="font-normal text-gray-500"> ({count})</span>}</span>}
    </span>
  );
}

export function StarInput({ value, onChange }: { value: number; onChange: (v: number) => void }) {
  const [hover, setHover] = useState(0);
  return (
    <div className="flex gap-1" onMouseLeave={() => setHover(0)}>
      {[1, 2, 3, 4, 5].map((i) => (
        <button type="button" key={i} onMouseEnter={() => setHover(i)} onClick={() => onChange(i)} aria-label={`${i}`} className="transition-transform hover:scale-110">
          <Star className={`h-7 w-7 ${(hover || value) >= i ? 'fill-accent text-accent' : 'fill-gray-100 text-gray-300'}`} />
        </button>
      ))}
    </div>
  );
}
