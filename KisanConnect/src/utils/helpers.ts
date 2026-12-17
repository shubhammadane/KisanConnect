import type { Lang, Unit } from '../types';

export const uid = (prefix = 'id') => `${prefix}_${Date.now().toString(36)}${Math.random().toString(36).slice(2, 7)}`;
export const nowISO = () => new Date().toISOString();
export const todayISODate = () => new Date().toISOString().slice(0, 10);

const localeOf = (lang: Lang) => (lang === 'mr' ? 'mr-IN-u-nu-latn' : lang === 'hi' ? 'hi-IN-u-nu-latn' : 'en-IN');

export const formatINR = (n: number, lang: Lang = 'en') =>
  new Intl.NumberFormat(localeOf(lang), { style: 'currency', currency: 'INR', maximumFractionDigits: n % 1 === 0 ? 0 : 2 }).format(n);

export const formatNumber = (n: number, lang: Lang = 'en') => new Intl.NumberFormat(localeOf(lang)).format(n);

export const formatDate = (isoStr: string | undefined, lang: Lang = 'en') => {
  if (!isoStr) return '—';
  const d = new Date(isoStr.length === 10 ? `${isoStr}T00:00:00` : isoStr);
  return new Intl.DateTimeFormat(localeOf(lang), { day: 'numeric', month: 'short', year: 'numeric' }).format(d);
};

export const formatTime = (isoStr: string, lang: Lang = 'en') =>
  new Intl.DateTimeFormat(localeOf(lang), { hour: '2-digit', minute: '2-digit' }).format(new Date(isoStr));

export const formatDateTime = (isoStr: string, lang: Lang = 'en') =>
  new Intl.DateTimeFormat(localeOf(lang), { day: 'numeric', month: 'short', hour: '2-digit', minute: '2-digit' }).format(new Date(isoStr));

export const daysUntil = (dateStr: string) => {
  const target = new Date(`${dateStr.slice(0, 10)}T00:00:00`).getTime();
  const today = new Date(`${todayISODate()}T00:00:00`).getTime();
  return Math.round((target - today) / 86_400_000);
};

// Normalise quantity to kg (used for quantity filtering across units)
export const toKg = (qty: number, unit: Unit) => (unit === 'ton' ? qty * 1000 : unit === 'quintal' ? qty * 100 : qty);

export const initials = (name: string) =>
  name.split(' ').filter(Boolean).slice(0, 2).map((p) => p[0]?.toUpperCase()).join('');

export const classNames = (...c: (string | false | null | undefined)[]) => c.filter(Boolean).join(' ');

// Compress an uploaded image file to a small JPEG data URL suitable for LocalStorage
export const fileToCompressedDataURL = (file: File, maxSize = 640, quality = 0.72): Promise<string> =>
  new Promise((resolve, reject) => {
    if (!file.type.startsWith('image/')) return reject(new Error('not-image'));
    const reader = new FileReader();
    reader.onerror = () => reject(new Error('read-failed'));
    reader.onload = () => {
      const img = new Image();
      img.onerror = () => reject(new Error('decode-failed'));
      img.onload = () => {
        const scale = Math.min(1, maxSize / Math.max(img.width, img.height));
        const canvas = document.createElement('canvas');
        canvas.width = Math.round(img.width * scale);
        canvas.height = Math.round(img.height * scale);
        const ctx = canvas.getContext('2d');
        if (!ctx) return reject(new Error('canvas'));
        ctx.drawImage(img, 0, 0, canvas.width, canvas.height);
        resolve(canvas.toDataURL('image/jpeg', quality));
      };
      img.src = reader.result as string;
    };
    reader.readAsDataURL(file);
  });

export const formatMonthYear = (isoStr: string, lang: Lang = 'en') =>
  new Intl.DateTimeFormat(localeOf(lang), { month: 'short', year: 'numeric' }).format(new Date(isoStr));
