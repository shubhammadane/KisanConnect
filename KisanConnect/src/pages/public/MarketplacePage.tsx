import { ClipboardList, Map as MapIcon, PackageSearch, Search, SlidersHorizontal, X } from 'lucide-react';
import { useEffect, useMemo, useRef, useState } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import { useLang } from '../../context/LanguageContext';
import { useDatabase } from '../../hooks/useData';
import { useCurrentUser } from '../../hooks/useAuth';
import { EMPTY_FILTERS, productService, type MarketFilters } from '../../services';
import { CATALOG, CATEGORIES } from '../../data/catalog';
import ProductCard from '../../components/marketplace/ProductCard';
import MaharashtraMap from '../../components/marketplace/MaharashtraMap';
import LocationSelect from '../../components/common/LocationSelect';
import { EmptyState, PageHeader } from '../../components/common/UI';
import type { Listing } from '../../types';

const KEYS: (keyof MarketFilters)[] = ['search', 'category', 'district', 'taluka', 'minPrice', 'maxPrice', 'minQtyKg', 'availability', 'grade', 'sort'];

export default function MarketplacePage() {
  const { t, lang } = useLang();
  const db = useDatabase();
  const user = useCurrentUser();
  const [params, setParams] = useSearchParams();
  const [showFilters, setShowFilters] = useState(false);
  const [showMap, setShowMap] = useState(false);

  const fromParams = (): MarketFilters => {
    const f = { ...EMPTY_FILTERS };
    KEYS.forEach((k) => { const v = params.get(k === 'search' ? 'q' : k); if (v) (f as Record<string, string>)[k] = v; });
    return f;
  };
  const [f, setF] = useState<MarketFilters>(fromParams);
  useEffect(() => { setF(fromParams()); }, [params.toString()]); // eslint-disable-line react-hooks/exhaustive-deps

  const latest = useRef(f);
  latest.current = f;
  const update = (patch: Partial<MarketFilters>) => {
    const nf = { ...latest.current, ...patch };
    latest.current = nf;
    setF(nf);
    const p = new URLSearchParams();
    KEYS.forEach((k) => { const v = nf[k]; if (v && !(k === 'sort' && v === 'newest')) p.set(k === 'search' ? 'q' : k, String(v)); });
    setParams(p, { replace: true });
  };

  const farmerName = (id: string) => db.users.find((u) => u.id === id)?.name ?? '';
  const names = (l: Listing) => {
    const c = CATALOG.find((x) => x.key === l.productKey);
    return [...(c ? Object.values(c.names) : []), l.customName ?? '', l.productKey];
  };
  const results = useMemo(() => productService.query(db.listings, f, names, farmerName), [db.listings, db.users, f, lang]); // eslint-disable-line react-hooks/exhaustive-deps
  const activeCount = KEYS.filter((k) => k !== 'sort' && k !== 'search' && f[k]).length;

  const filters = (
    <div className="space-y-4">
      <div>
        <label className="label">{t('market.availability')}</label>
        <div className="grid grid-cols-3 gap-1 rounded-xl bg-brand-50 p-1 text-xs font-semibold">
          {([['', t('common.all')], ['ready', t('availability.ready')], ['upcoming', t('availability.upcoming')]] as const).map(([v, l]) => (
            <button key={v} type="button" onClick={() => update({ availability: v })} className={`rounded-lg px-2 py-2 transition ${f.availability === v ? 'bg-white text-brand-700 shadow' : 'text-ink/60 hover:text-brand-700'}`}>{l}</button>
          ))}
        </div>
      </div>
      <div>
        <label className="label">{t('market.category')}</label>
        <select className="input" value={f.category} onChange={(e) => update({ category: e.target.value as MarketFilters['category'] })}>
          <option value="">{t('market.allCategories')}</option>
          {CATEGORIES.map((c) => <option key={c} value={c}>{t(`categories.${c}`)}</option>)}
        </select>
      </div>
      <LocationSelect allowAll district={f.district} taluka={f.taluka} onDistrict={(d) => update({ district: d, taluka: '' })} onTaluka={(tk) => update({ taluka: tk })} compact />
      <div>
        <label className="label">{t('market.grade')}</label>
        <select className="input" value={f.grade} onChange={(e) => update({ grade: e.target.value as MarketFilters['grade'] })}>
          <option value="">{t('market.allGrades')}</option>
          {(['A', 'B', 'C'] as const).map((g) => <option key={g} value={g}>{t(`grades.${g}`)}</option>)}
        </select>
      </div>
      <div>
        <label className="label">{t('market.priceRange')}</label>
        <div className="grid grid-cols-2 gap-2">
          <input type="number" min={0} className="input" placeholder={t('market.minPrice')} value={f.minPrice} onChange={(e) => update({ minPrice: e.target.value })} aria-label={t('market.minPrice')} />
          <input type="number" min={0} className="input" placeholder={t('market.maxPrice')} value={f.maxPrice} onChange={(e) => update({ maxPrice: e.target.value })} aria-label={t('market.maxPrice')} />
        </div>
      </div>
      <div>
        <label className="label">{t('market.minQty')}</label>
        <select className="input" value={f.minQtyKg} onChange={(e) => update({ minQtyKg: e.target.value })}>
          <option value="">{t('market.anyQty')}</option>
          {[500, 1000, 2500, 5000, 10000].map((q) => <option key={q} value={q}>≥ {q.toLocaleString('en-IN')} {t('units.kg')}</option>)}
        </select>
      </div>
      <button type="button" className="btn-outline w-full" onClick={() => update({ ...EMPTY_FILTERS, search: f.search, sort: f.sort })}><X className="h-4 w-4" />{t('common.clearAll')}</button>
    </div>
  );

  return (
    <div className="container-kc py-8">
      <PageHeader title={t('market.title')} subtitle={t('market.subtitle')}
        actions={<>
          <button className="btn-outline" onClick={() => setShowMap((m) => !m)}><MapIcon className="h-4 w-4" />{t('market.mapView')}</button>
          {user?.role === 'buyer' && <Link to="/requirements?new=1" className="btn-accent"><ClipboardList className="h-4 w-4" />{t('market.postRequirement')}</Link>}
        </>} />

      {showMap && <div className="card mb-6 animate-fadeUp p-5"><MaharashtraMap listings={db.listings} users={db.users} onSelect={(d) => { update({ district: d, taluka: '' }); setShowMap(false); }} /></div>}

      <div className="mb-5 flex flex-col gap-3 sm:flex-row">
        <div className="relative flex-1">
          <Search className="absolute left-3 top-1/2 h-5 w-5 -translate-y-1/2 text-brand" />
          <input value={f.search} onChange={(e) => update({ search: e.target.value })} placeholder={t('market.searchPlaceholder')} className="input py-3 pl-10" aria-label={t('common.search')} />
        </div>
        <select className="input sm:w-60" value={f.sort} onChange={(e) => update({ sort: e.target.value as MarketFilters['sort'] })} aria-label={t('common.sortBy')}>
          <option value="newest">{t('market.sortNewest')}</option>
          <option value="priceAsc">{t('market.sortPriceAsc')}</option>
          <option value="priceDesc">{t('market.sortPriceDesc')}</option>
          <option value="harvestSoon">{t('market.sortHarvest')}</option>
        </select>
        <button className="btn-outline lg:hidden" onClick={() => setShowFilters((s) => !s)}><SlidersHorizontal className="h-4 w-4" />{showFilters ? t('market.hideFilters') : t('market.showFilters')}{activeCount > 0 && <span className="rounded-full bg-accent px-1.5 text-[10px] text-white">{activeCount}</span>}</button>
      </div>

      <div className="flex gap-6">
        <aside className={`${showFilters ? 'block' : 'hidden'} fixed inset-x-0 bottom-0 z-40 max-h-[80vh] overflow-y-auto rounded-t-3xl bg-white p-5 shadow-lift lg:static lg:z-auto lg:block lg:max-h-none lg:w-64 lg:shrink-0 lg:rounded-2xl lg:border lg:border-brand-100 lg:shadow-card lg:self-start lg:sticky lg:top-20`}>
          <div className="mb-4 flex items-center justify-between">
            <h2 className="flex items-center gap-2 font-semibold text-brand-700"><SlidersHorizontal className="h-4 w-4" />{t('common.filter')}</h2>
            <button className="lg:hidden" onClick={() => setShowFilters(false)} aria-label={t('common.close')}><X className="h-5 w-5" /></button>
          </div>
          {filters}
        </aside>
        <div className="min-w-0 flex-1">
          <p className="mb-3 text-sm text-ink/70">{t('market.results', { n: results.length })}{f.district && <> · <span className="font-semibold text-brand-700">{f.district}{f.taluka && ` / ${f.taluka}`}</span></>}</p>
          {results.length === 0 ? (
            <EmptyState icon={PackageSearch} title={t('common.noResults')} text={t('market.noResultsText')} action={<button className="btn-primary" onClick={() => update({ ...EMPTY_FILTERS })}>{t('common.clearAll')}</button>} />
          ) : (
            <div className="grid gap-5 sm:grid-cols-2 xl:grid-cols-3">
              {results.map((l) => <ProductCard key={l.id} listing={l} farmer={db.users.find((u) => u.id === l.farmerId)} />)}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
