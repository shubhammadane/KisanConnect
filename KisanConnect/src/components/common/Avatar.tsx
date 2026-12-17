import { classNames, initials } from '../../utils/helpers';

const palette = ['bg-brand', 'bg-accent', 'bg-emerald-600', 'bg-teal-600', 'bg-amber-600', 'bg-lime-700'];
export default function Avatar({ name, src, size = 40, className = '' }: { name: string; src?: string; size?: number; className?: string }) {
  const color = palette[name.split('').reduce((s, c) => s + c.charCodeAt(0), 0) % palette.length];
  const style = { width: size, height: size, fontSize: size * 0.38 };
  if (src) return <img src={src} alt={name} style={style} className={classNames('shrink-0 rounded-full object-cover ring-2 ring-white', className)} />;
  return <div style={style} className={classNames('flex shrink-0 items-center justify-center rounded-full font-semibold text-white ring-2 ring-white', color, className)}>{initials(name)}</div>;
}
