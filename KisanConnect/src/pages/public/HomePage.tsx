import { ArrowRight, BadgeCheck, CalendarClock, ChevronDown, ClipboardCheck, Handshake, MapPin, MessageSquare, PackageCheck, Search, Sprout, Store, Tractor, Building2, Star, CheckCircle2 } from 'lucide-react';
import { useMemo, useState, type FormEvent } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useLang } from '../../context/LanguageContext';
import { useDatabase } from '../../hooks/useData';
import ProductCard from '../../components/marketplace/ProductCard';
import MaharashtraMap from '../../components/marketplace/MaharashtraMap';
import Avatar from '../../components/common/Avatar';
import { Stars } from '../../components/common/Stars';
import ProductImage from '../../components/common/ProductImage';
import { formatINR, formatNumber } from '../../utils/helpers';

export default function HomePage() {
  const { t, lang, pn } = useLang();
  const db = useDatabase();
  const navigate = useNavigate();
  const [q, setQ] = useState('');
  const [faq, setFaq] = useState<number | null>(0);

  const active = db.listings.filter((l) => l.status === 'active');
  const farmers = db.users.filter((u) => u.role === 'farmer');
  const buyers = db.users.filter((u) => u.role === 'buyer');
  const userById = (id: string) => db.users.find((u) => u.id === id);
  const rating = (id: string) => {
    const rs = db.reviews.filter((r) => r.toUserId === id);
    return { avg: rs.length ? rs.reduce((s, r) => s + r.rating, 0) / rs.length : 0, count: rs.length };
  };
  const ready = active.filter((l) => l.availability === 'ready').slice(0, 3);
  const upcoming = active.filter((l) => l.availability === 'upcoming').sort((a, b) => (a.harvestDate ?? '').localeCompare(b.harvestDate ?? '')).slice(0, 3);
  const featured = [...active].sort((a, b) => b.views - a.views).slice(0, 8);
  const featuredFarmers = useMemo(() => farmers.filter((f) => f.verification === 'verified')
    .map((f) => ({ f, r: rating(f.id), n: active.filter((l) => l.farmerId === f.id).length }))
    .sort((a, b) => b.r.avg * 10 + b.n - (a.r.avg * 10 + a.n)).slice(0, 4), [db]); // eslint-disable-line react-hooks/exhaustive-deps
  const confirmedOrders = db.orders.filter((o) => o.status !== 'cancelled');
  const tradeValue = confirmedOrders.reduce((s, o) => s + o.total, 0);
  const farmerRatings = db.reviews.filter((r) => userById(r.toUserId)?.role === 'farmer');
  const avgRating = farmerRatings.length ? farmerRatings.reduce((s, r) => s + r.rating, 0) / farmerRatings.length : 0;
  const districtsCovered = new Set(farmers.map((f) => f.location.district)).size;

  const onSearch = (e: FormEvent) => { e.preventDefault(); navigate(`/marketplace${q.trim() ? `?q=${encodeURIComponent(q.trim())}` : ''}`); };
  const hero = db.listings.find((l) => l.id === 'l1') ?? active[0];

  const steps = [
    { icon: BadgeCheck, title: t('home.how1'), text: t('home.how1d') },
    { icon: Sprout, title: t('home.how2'), text: t('home.how2d') },
    { icon: Search, title: t('home.how3'), text: t('home.how3d') },
    { icon: MessageSquare, title: t('home.how4'), text: t('home.how4d') },
    { icon: Handshake, title: t('home.how5'), text: t('home.how5d') },
  ];

  return (
    <div>
      {/* HERO */}
      <section className="relative overflow-hidden bg-gradient-to-br from-brand-fresh via-white to-accent-light/50">
        <div className="pointer-events-none absolute -right-24 -top-24 h-96 w-96 rounded-full bg-brand/10 blur-3xl" />
        <div className="pointer-events-none absolute -bottom-32 -left-20 h-96 w-96 rounded-full bg-accent/10 blur-3xl" />
        <div className="container-kc relative grid items-center gap-12 py-14 lg:grid-cols-2 lg:py-20">
          <div className="animate-fadeUp">
            <span className="chip border border-brand-200 bg-white text-brand-700"><MapPin className="h-3.5 w-3.5" />{t('home.badge')}</span>
            <h1 className="mt-5 font-display text-4xl font-bold leading-tight text-ink sm:text-5xl">
              {t('home.heroTitle1')} <span className="text-brand">{t('home.heroTitle2')}</span>
            </h1>
            <p className="mt-3 text-lg font-semibold text-accent-dark">{t('app.tagline')}</p>
            <p className="mt-4 max-w-xl text-base text-ink/75">{t('home.heroText')}</p>
            <form onSubmit={onSearch} className="mt-6 flex max-w-xl gap-2 rounded-2xl border border-brand-100 bg-white p-2 shadow-card">
              <div className="flex flex-1 items-center gap-2 px-2">
                <Search className="h-5 w-5 text-brand" />
                <input value={q} onChange={(e) => setQ(e.target.value)} placeholder={t('home.searchPlaceholder')} className="w-full bg-transparent py-2 text-sm outline-none" aria-label={t('common.search')} />
              </div>
              <button className="btn-primary">{t('home.searchBtn')}</button>
            </form>
            <div className="mt-4 flex flex-wrap gap-3">
              <Link to="/register?role=farmer" className="btn-accent"><Tractor className="h-4 w-4" />{t('home.registerFarmer')}</Link>
              <Link to="/register?role=buyer" className="btn-outline"><Building2 className="h-4 w-4" />{t('home.registerBuyer')}</Link>
            </div>
            <dl className="mt-8 grid max-w-xl grid-cols-2 gap-4 sm:grid-cols-4">
              {[
                [farmers.filter((f) => f.verification === 'verified').length, t('home.statFarmers')],
                [buyers.length, t('home.statBuyers')],
                [36, t('home.statDistricts')],
                [active.length, t('home.statListings')],
              ].map(([v, l]) => (
                <div key={String(l)}><dt className="text-xs text-ink/60">{l}</dt><dd className="font-display text-2xl font-bold text-brand-700">{formatNumber(Number(v), lang)}</dd></div>
              ))}
            </dl>
          </div>
          {hero && (
            <div className="relative mx-auto w-full max-w-md animate-fadeUp lg:ml-auto">
              <div className="card overflow-hidden">
                <div className="relative h-52"><ProductImage productKey={hero.productKey} src={hero.images[0]} size="lg" />
                  <span className="chip absolute left-4 top-4 bg-accent text-white"><CalendarClock className="h-3.5 w-3.5" />{t('home.heroCardTitle')}</span></div>
                <div className="space-y-2 p-5">
                  <div className="flex items-center justify-between"><h3 className="text-xl font-bold">{t('availability.upcoming')} · {pn(hero.productKey)}</h3></div>
                  <div className="grid grid-cols-3 gap-2 text-center text-xs">
                    <div className="rounded-xl bg-brand-50 p-2"><p className="text-ink/60">{t('market.expectedQty')}</p><p className="font-bold">{formatNumber(hero.quantity, lang)} {t(`units.${hero.unit}`)}</p></div>
                    <div className="rounded-xl bg-brand-50 p-2"><p className="text-ink/60">{t('market.harvestDate')}</p><p className="font-bold">{t('common.tomorrow')}</p></div>
                    <div className="rounded-xl bg-brand-50 p-2"><p className="text-ink/60">{t('market.farmerPrice')}</p><p className="font-bold">{formatINR(hero.price, lang)}/{t(`units.${hero.unit}`)}</p></div>
                  </div>
                  <p className="flex items-center gap-1 text-xs text-ink/60"><MapPin className="h-3.5 w-3.5" />{hero.location.district} · <BadgeCheck className="h-3.5 w-3.5 text-brand" />{t('verification.verified')}</p>
                </div>
              </div>
              <div className="card absolute -left-6 top-24 hidden w-60 p-3 sm:block">
                <p className="text-xs text-ink/60">{t('businessTypes.hotel')}</p>
                <p className="mt-1 rounded-xl rounded-tl-none bg-brand-fresh px-3 py-2 text-sm">{t('home.heroCardChat')}</p>
              </div>
              <div className="absolute -right-3 -top-4 hidden rounded-2xl bg-brand px-4 py-2 text-sm font-semibold text-white shadow-lift sm:flex sm:items-center sm:gap-2">
                <CheckCircle2 className="h-4 w-4" />{t('home.heroCardDeal')}
              </div>
            </div>
          )}
        </div>
      </section>

      {/* HOW IT WORKS */}
      <section className="container-kc py-16">
        <div className="mx-auto max-w-2xl text-center">
          <h2 className="section-title">{t('home.howTitle')}</h2>
          <p className="mt-2 text-ink/70">{t('home.howSubtitle')}</p>
        </div>
        <ol className="mt-10 grid gap-4 sm:grid-cols-2 lg:grid-cols-5">
          {steps.map((s, i) => (
            <li key={i} className="card relative p-5 transition hover:-translate-y-1 hover:shadow-lift">
              <span className="absolute right-4 top-4 font-display text-3xl font-bold text-brand-100">{i + 1}</span>
              <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-brand text-white"><s.icon className="h-5 w-5" /></div>
              <h3 className="mt-4 font-semibold text-ink">{s.title}</h3>
              <p className="mt-1 text-sm text-ink/65">{s.text}</p>
            </li>
          ))}
        </ol>
      </section>

      {/* READY + UPCOMING */}
      <section className="bg-white py-16">
        <div className="container-kc">
          <div className="mb-8 flex flex-col items-center text-center">
            <span className="chip bg-accent-light text-accent-dark">★ {t('home.innovation')}</span>
          </div>
          <div className="grid gap-8 lg:grid-cols-2">
            {[{ type: 'ready' as const, icon: PackageCheck, title: t('home.readyTitle'), text: t('home.readyText'), items: ready, cta: t('home.exploreReady'), tone: 'bg-brand' },
              { type: 'upcoming' as const, icon: CalendarClock, title: t('home.upcomingTitle'), text: t('home.upcomingText'), items: upcoming, cta: t('home.exploreUpcoming'), tone: 'bg-accent' }].map((blk) => (
              <div key={blk.type} className="rounded-3xl border border-brand-100 bg-canvas p-6">
                <div className="flex items-start gap-4">
                  <div className={`flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl text-white ${blk.tone}`}><blk.icon className="h-6 w-6" /></div>
                  <div><h3 className="text-xl font-bold text-ink">{blk.title}</h3><p className="mt-1 text-sm text-ink/70">{blk.text}</p></div>
                </div>
                <div className="mt-5 space-y-3">
                  {blk.items.map((l) => (
                    <Link key={l.id} to={`/product/${l.id}`} className="flex items-center gap-3 rounded-2xl bg-white p-3 shadow-card transition hover:shadow-lift">
                      <div className="h-14 w-14 shrink-0 overflow-hidden rounded-xl"><ProductImage productKey={l.productKey} src={l.images[0]} size="sm" /></div>
                      <div className="min-w-0 flex-1">
                        <p className="truncate font-semibold">{pn(l.productKey, l.customName)} · <span className="text-ink/60">{formatNumber(l.quantity, lang)} {t(`units.${l.unit}`)}</span></p>
                        <p className="truncate text-xs text-ink/60">{userById(l.farmerId)?.name} · {l.location.district}</p>
                      </div>
                      <p className="text-sm font-bold text-brand-700">{formatINR(l.price, lang)}<span className="text-xs font-normal text-ink/50">/{t(`units.${l.unit}`)}</span></p>
                    </Link>
                  ))}
                </div>
                <Link to={`/marketplace?availability=${blk.type}`} className="btn-outline mt-5 w-full">{blk.cta}<ArrowRight className="h-4 w-4" /></Link>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* FEATURED FARMERS */}
      <section className="container-kc py-16">
        <div className="mb-8 flex items-end justify-between gap-4">
          <div><h2 className="section-title">{t('home.featuredFarmers')}</h2><p className="mt-1 text-ink/70">{t('home.featuredFarmersText')}</p></div>
        </div>
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {featuredFarmers.map(({ f, r, n }) => (
            <Link key={f.id} to={`/farmers/${f.id}`} className="card p-5 text-center transition hover:-translate-y-1 hover:shadow-lift">
              <Avatar name={f.name} src={f.photo} size={64} className="mx-auto" />
              <p className="mt-3 flex items-center justify-center gap-1 font-semibold">{f.name}<BadgeCheck className="h-4 w-4 text-brand" /></p>
              <p className="text-xs text-ink/60">{f.businessName}</p>
              <p className="mt-1 flex items-center justify-center gap-1 text-xs text-ink/60"><MapPin className="h-3 w-3" />{f.location.taluka}, {f.location.district}</p>
              <div className="mt-3 flex items-center justify-center gap-3 text-xs"><Stars value={r.avg} showValue count={r.count} /><span className="text-ink/50">·</span><span>{t('map.listings', { n })}</span></div>
            </Link>
          ))}
        </div>
      </section>

      {/* FEATURED PRODUCTS */}
      <section className="bg-white py-16">
        <div className="container-kc">
          <div className="mb-8 flex items-end justify-between gap-4">
            <div><h2 className="section-title">{t('home.featuredProducts')}</h2><p className="mt-1 text-ink/70">{t('home.featuredProductsText')}</p></div>
            <Link to="/marketplace" className="btn-ghost hidden sm:inline-flex">{t('common.viewAll')}<ArrowRight className="h-4 w-4" /></Link>
          </div>
          <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
            {featured.map((l) => <ProductCard key={l.id} listing={l} farmer={userById(l.farmerId)} />)}
          </div>
        </div>
      </section>

      {/* BENEFITS */}
      <section className="container-kc grid gap-6 py-16 lg:grid-cols-2">
        {[{ title: t('home.buyerBenefits'), icon: Store, items: [t('home.buyerB1'), t('home.buyerB2'), t('home.buyerB3'), t('home.buyerB4')], to: '/register?role=buyer', cta: t('home.registerBuyer'), cls: 'from-brand-700 to-brand' },
          { title: t('home.farmerBenefits'), icon: Tractor, items: [t('home.farmerB1'), t('home.farmerB2'), t('home.farmerB3'), t('home.farmerB4')], to: '/register?role=farmer', cta: t('home.registerFarmer'), cls: 'from-accent-dark to-accent' }].map((b) => (
          <div key={b.title} className={`rounded-3xl bg-gradient-to-br ${b.cls} p-8 text-white shadow-lift`}>
            <b.icon className="h-9 w-9 opacity-90" />
            <h3 className="mt-3 text-2xl font-bold">{b.title}</h3>
            <ul className="mt-4 space-y-2.5">{b.items.map((i) => <li key={i} className="flex items-start gap-2"><CheckCircle2 className="mt-0.5 h-5 w-5 shrink-0" />{i}</li>)}</ul>
            <Link to={b.to} className="btn mt-6 bg-white text-brand-700 hover:bg-brand-fresh">{b.cta}<ArrowRight className="h-4 w-4" /></Link>
          </div>
        ))}
      </section>

      {/* MAP */}
      <section className="bg-white py-16">
        <div className="container-kc">
          <h2 className="section-title">{t('home.mapTitle')}</h2>
          <p className="mb-6 mt-1 text-ink/70">{t('home.mapText')}</p>
          <div className="card p-5"><MaharashtraMap listings={db.listings} users={db.users} /></div>
        </div>
      </section>

      {/* STATS */}
      <section className="container-kc py-16">
        <h2 className="section-title mb-8 text-center">{t('home.platformStats')}</h2>
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {[
            { icon: ClipboardCheck, v: formatNumber(confirmedOrders.length, lang), l: t('home.statDeals') },
            { icon: Handshake, v: formatINR(tradeValue, lang), l: t('home.statValue') },
            { icon: MessageSquare, v: formatNumber(db.conversations.length, lang), l: t('home.statEnquiries') },
            { icon: Star, v: avgRating.toFixed(1) + ' ★', l: t('home.statReviews') },
          ].map((s) => (
            <div key={s.l} className="card p-6 text-center">
              <s.icon className="mx-auto h-7 w-7 text-accent" />
              <p className="mt-2 font-display text-2xl font-bold text-brand-700">{s.v}</p>
              <p className="text-sm text-ink/65">{s.l}</p>
            </div>
          ))}
        </div>
        <p className="mt-3 text-center text-xs text-ink/50">{t('common.demoData')} · {t('home.statDistricts')}: {districtsCovered}/36 ({t('roles.farmer')})</p>
      </section>

      {/* FAQ */}
      <section className="bg-white py-16">
        <div className="container-kc max-w-3xl">
          <h2 className="section-title mb-6 text-center">{t('home.faqTitle')}</h2>
          <div className="space-y-3">
            {[1, 2, 3, 4, 5].map((i) => (
              <div key={i} className="card overflow-hidden">
                <button onClick={() => setFaq(faq === i ? null : i)} className="flex w-full items-center justify-between gap-3 px-5 py-4 text-left font-semibold" aria-expanded={faq === i}>
                  {t(`home.faq${i}q`)}<ChevronDown className={`h-5 w-5 shrink-0 text-brand transition-transform ${faq === i ? 'rotate-180' : ''}`} />
                </button>
                {faq === i && <p className="animate-fadeUp px-5 pb-4 text-sm text-ink/75">{t(`home.faq${i}a`)}</p>}
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* CTA */}
      <section className="container-kc pt-16">
        <div className="flex flex-col items-center gap-4 rounded-3xl bg-brand-fresh px-6 py-12 text-center">
          <h2 className="section-title">{t('home.ctaTitle')}</h2>
          <p className="max-w-xl text-ink/70">{t('home.ctaText')}</p>
          <div className="flex flex-wrap justify-center gap-3">
            <Link to="/register?role=farmer" className="btn-accent">{t('home.registerFarmer')}</Link>
            <Link to="/register?role=buyer" className="btn-primary">{t('home.registerBuyer')}</Link>
          </div>
        </div>
      </section>
    </div>
  );
}
