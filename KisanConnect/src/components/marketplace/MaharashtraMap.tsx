import { useMemo, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { DISTRICTS } from '../../data/maharashtra';
import { useLang } from '../../context/LanguageContext';
import type { Listing, User } from '../../types';

/**
 * Schematic district tile map of Maharashtra. Each district is a tile placed approximately by its
 * position in the state (north→south, west→east). It is deliberately NOT drawn as geographic
 * boundaries — no invented borders — and is labelled as schematic.
 */
export default function MaharashtraMap({ listings, users, onSelect }: { listings: Listing[]; users: User[]; onSelect?: (district: string) => void }) {
  const { t } = useLang();
  const navigate = useNavigate();
  const [hover, setHover] = useState<string | null>(null);
  const stats = useMemo(() => {
    const m: Record<string, { listings: number; farmers: number }> = {};
    DISTRICTS.forEach((d) => (m[d.name] = { listings: 0, farmers: 0 }));
    listings.filter((l) => l.status === 'active').forEach((l) => { if (m[l.location.district]) m[l.location.district].listings += 1; });
    users.filter((u) => u.role === 'farmer').forEach((u) => { if (m[u.location.district]) m[u.location.district].farmers += 1; });
    return m;
  }, [listings, users]);
  const max = Math.max(1, ...Object.values(stats).map((s) => s.listings));
  const W = 92, H = 64, G = 6;
  const color = (n: number) => {
    if (n === 0) return '#F1F5F2';
    const r = n / max;
    return r > 0.66 ? '#21845B' : r > 0.33 ? '#58A97F' : '#A9D7BC';
  };
  const go = (d: string) => (onSelect ? onSelect(d) : navigate(`/marketplace?district=${encodeURIComponent(d)}`));
  const short = (n: string) => n.replace('Chhatrapati Sambhajinagar', 'Ch. Sambhajinagar').replace('Mumbai Suburban', 'Mumbai Sub.');
  const hv = hover ? stats[hover] : null;
  return (
    <div>
      <div className="relative overflow-x-auto">
        <svg viewBox={`0 0 ${10 * (W + G)} ${6 * (H + G)}`} className="min-w-[640px] w-full" role="img" aria-label={t('home.mapTitle')}>
          {DISTRICTS.map((d) => {
            const x = d.tile.col * (W + G), y = d.tile.row * (H + G), s = stats[d.name];
            const dark = s.listings / max > 0.33;
            return (
              <g key={d.name} transform={`translate(${x},${y})`} className="cursor-pointer" onMouseEnter={() => setHover(d.name)} onMouseLeave={() => setHover(null)} onClick={() => go(d.name)}
                tabIndex={0} role="button" aria-label={`${d.name}: ${t('map.listings', { n: s.listings })}`} onKeyDown={(e) => e.key === 'Enter' && go(d.name)}>
                <rect width={W} height={H} rx={10} fill={color(s.listings)} stroke={hover === d.name ? '#F39A35' : '#ffffff'} strokeWidth={hover === d.name ? 3 : 1.5} className="transition-all" />
                <text x={W / 2} y={26} textAnchor="middle" fontSize={short(d.name).length > 14 ? 8.5 : 10.5} fontWeight={600} fill={dark ? '#fff' : '#25372E'}>{short(d.name)}</text>
                <text x={W / 2} y={46} textAnchor="middle" fontSize={15} fontWeight={700} fill={dark ? '#fff' : '#12543C'}>{s.listings}</text>
              </g>
            );
          })}
        </svg>
      </div>
      <div className="mt-3 flex flex-wrap items-center justify-between gap-3 text-xs text-ink/70">
        <div className="flex items-center gap-2">
          <span>{t('map.legendLow')}</span>
          {['#F1F5F2', '#A9D7BC', '#58A97F', '#21845B'].map((c) => <span key={c} className="h-3 w-6 rounded" style={{ background: c }} />)}
          <span>{t('map.legendHigh')}</span>
        </div>
        <div className="min-h-[1.25rem] font-medium text-brand-700">
          {hover && hv ? `${hover} · ${t('map.listings', { n: hv.listings })} · ${t('map.farmers', { n: hv.farmers })}` : ''}
        </div>
      </div>
      <p className="mt-2 text-[11px] italic text-ink/50">{t('map.note')}</p>
    </div>
  );
}
