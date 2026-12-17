import { Link } from 'react-router-dom';

export default function Logo({ light = false }: { light?: boolean }) {
  return (
    <Link to="/" className="flex items-center gap-2" aria-label="KisanConnect home">
      <svg viewBox="0 0 64 64" className="h-9 w-9" aria-hidden>
        <rect width="64" height="64" rx="16" fill={light ? '#ffffff' : '#21845B'} />
        <path d="M32 50c0-14 6-24 18-28-2 14-8 24-18 28z" fill={light ? '#21845B' : '#EAF5ED'} />
        <path d="M32 50c0-12-5-20-15-24 1 12 6 20 15 24z" fill="#F39A35" />
      </svg>
      <span className={`font-display text-xl font-bold tracking-tight ${light ? 'text-white' : 'text-brand-700'}`}>
        Kisan<span className="text-accent">Connect</span>
      </span>
    </Link>
  );
}
