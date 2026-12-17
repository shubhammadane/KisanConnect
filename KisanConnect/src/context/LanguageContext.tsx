import { createContext, useCallback, useContext, useEffect, useMemo, useState, type ReactNode } from 'react';
import type { Lang } from '../types';
import { dictionaries } from '../i18n';
import { productName as catalogName } from '../data/catalog';

const STORAGE_KEY = 'kisanconnect-lang';
type Vars = Record<string, string | number>;

interface LanguageContextValue {
  lang: Lang;
  setLang: (l: Lang) => void;
  /** Translate a dotted key, e.g. t('nav.home') or t('market.results', { n: 5 }) */
  t: (key: string, vars?: Vars) => string;
  /** Translated catalogue product name */
  pn: (productKey: string, customName?: string) => string;
}

const LanguageContext = createContext<LanguageContextValue | null>(null);

const resolve = (obj: unknown, path: string): string | undefined => {
  const v = path.split('.').reduce<unknown>((acc, k) => (acc && typeof acc === 'object' ? (acc as Record<string, unknown>)[k] : undefined), obj);
  return typeof v === 'string' ? v : undefined;
};

export const interpolate = (s: string, vars?: Vars) =>
  vars ? s.replace(/\{(\w+)\}/g, (_, k: string) => (vars[k] !== undefined ? String(vars[k]) : `{${k}}`)) : s;

export function LanguageProvider({ children }: { children: ReactNode }) {
  const [lang, setLangState] = useState<Lang>(() => {
    const saved = localStorage.getItem(STORAGE_KEY);
    return saved === 'mr' || saved === 'hi' || saved === 'en' ? saved : 'en';
  });

  const setLang = useCallback((l: Lang) => { setLangState(l); localStorage.setItem(STORAGE_KEY, l); }, []);

  useEffect(() => { document.documentElement.lang = lang; }, [lang]);

  const t = useCallback((key: string, vars?: Vars) => {
    const s = resolve(dictionaries[lang], key) ?? resolve(dictionaries.en, key) ?? key;
    return interpolate(s, vars);
  }, [lang]);

  const pn = useCallback((k: string, custom?: string) => catalogName(k, lang, custom), [lang]);

  const value = useMemo(() => ({ lang, setLang, t, pn }), [lang, setLang, t, pn]);
  return <LanguageContext.Provider value={value}>{children}</LanguageContext.Provider>;
}

// eslint-disable-next-line react-refresh/only-export-components
export const useLang = () => {
  const ctx = useContext(LanguageContext);
  if (!ctx) throw new Error('useLang must be used inside LanguageProvider');
  return ctx;
};
