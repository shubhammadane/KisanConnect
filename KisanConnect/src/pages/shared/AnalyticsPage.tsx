import { useMemo, useState } from 'react';
import { Area, AreaChart, Bar, BarChart, CartesianGrid, Cell, Line, LineChart, Pie, PieChart, ResponsiveContainer, Tooltip, XAxis, YAxis } from 'recharts';
import { useLang } from '../../context/LanguageContext';
import { useCurrentUser } from '../../hooks/useAuth';
import { useDatabase } from '../../hooks/useData';
import { PageHeader, PrototypeNotice, SectionCard } from '../../components/common/UI';
import { CATEGORIES } from '../../data/catalog';
import { formatINR } from '../../utils/helpers';

// Categorical palette validated with the dataviz validator (CVD & normal-vision separation pass on white).
export const SERIES = ['#21845B', '#257de0', '#f47230', '#6a4ce2', '#f2a600', '#ec4647', '#00b894'];
const GRID = '#E6EFE9';
const AXIS = { fontSize: 11, fill: '#5b6b62' };

export default function AnalyticsPage() {
  const { t, lang } = useLang();
  const user = useCurrentUser()!;
  const db = useDatabase();
  const [scope, setScope] = useState<'mine' | 'platform'>(user.role === 'admin' ? 'platform' : 'mine');
  const mine = scope === 'mine' && user.role !== 'admin';

  const data = useMemo(() => {
    const convs = db.conversations.filter((c) => !mine || c.farmerId === user.id || c.buyerId === user.id);
    const enquired = new Set(convs.map((c) => c.listingId));
    const listings = db.listings.filter((l) => l.status !== 'removed' && (!mine || (user.role === 'farmer' ? l.farmerId === user.id : enquired.has(l.id))));
    const orders = db.orders.filter((o) => !mine || o.farmerId === user.id || o.buyerId === user.id);
    const locale = lang === 'mr' ? 'mr-IN-u-nu-latn' : lang === 'hi' ? 'hi-IN-u-nu-latn' : 'en-IN';
    const months = Array.from({ length: 6 }, (_, i) => { const d = new Date(); d.setDate(1); d.setMonth(d.getMonth() - (5 - i)); return { key: d.toISOString().slice(0, 7), label: new Intl.DateTimeFormat(locale, { month: 'short' }).format(d) }; });
    const monthly = months.map((m) => {
      const os = orders.filter((o) => o.createdAt.slice(0, 7) === m.key && o.status !== 'cancelled');
      return { month: m.label, listings: listings.filter((l) => l.createdAt.slice(0, 7) === m.key).length, deals: os.length, value: Math.round(os.reduce((s, o) => s + o.total, 0)) };
    });
    const category = CATEGORIES.map((c) => ({ name: t(`categories.${c}`), value: listings.filter((l) => l.category === c && l.status === 'active').length })).filter((x) => x.value > 0);
    const byDistrict: Record<string, number> = {};
    db.users.filter((u) => u.role === 'farmer').forEach((u) => { byDistrict[u.location.district] = (byDistrict[u.location.district] ?? 0) + 1; });
    const districts = Object.entries(byDistrict).map(([name, v]) => ({ name: name.replace('Chhatrapati Sambhajinagar', 'Ch. Sambhajinagar'), farmers: v })).sort((a, b) => b.farmers - a.farmers).slice(0, 12);
    const active = listings.filter((l) => l.status === 'active');
    const readyUp = [{ name: t('availability.ready'), value: active.filter((l) => l.availability === 'ready').length }, { name: t('availability.upcoming'), value: active.filter((l) => l.availability === 'upcoming').length }];
    const funnel = [
      { stage: t('analytics.enquiriesLbl'), count: convs.length },
      { stage: t('analytics.negotiated'), count: convs.filter((c) => c.messages.some((m) => m.offer)).length },
      { stage: t('analytics.agreed'), count: convs.filter((c) => c.negotiationStatus === 'agreed' || c.negotiationStatus === 'dealConfirmed').length },
      { stage: t('analytics.confirmed'), count: convs.filter((c) => c.negotiationStatus === 'dealConfirmed').length },
    ];
    return { monthly, category, districts, readyUp, funnel };
  }, [db, mine, user.id, user.role, lang, t]);

  const tip = { contentStyle: { borderRadius: 12, fontSize: 12 } };
  const inr = (v: number) => formatINR(v, lang);
  const PieBlock = ({ rows }: { rows: { name: string; value: number }[] }) => (
    <div className="flex flex-col items-center gap-4 sm:flex-row">
      <div className="h-52 w-full sm:w-1/2">
        <ResponsiveContainer><PieChart><Pie data={rows} dataKey="value" nameKey="name" innerRadius="55%" outerRadius="90%" paddingAngle={2} stroke="#fff" strokeWidth={2}>
          {rows.map((_, i) => <Cell key={i} fill={SERIES[i % SERIES.length]} />)}</Pie><Tooltip {...tip} /></PieChart></ResponsiveContainer>
      </div>
      <ul className="w-full space-y-1.5 text-sm sm:w-1/2">
        {rows.map((r, i) => <li key={r.name} className="flex items-center gap-2"><span className="h-3 w-3 rounded-sm" style={{ background: SERIES[i % SERIES.length] }} /><span className="flex-1 text-ink/80">{r.name}</span><span className="font-semibold text-ink">{r.value}</span></li>)}
      </ul>
    </div>
  );

  return (
    <div>
      <PageHeader title={t('analytics.title')} subtitle={t('analytics.subtitle')}
        actions={user.role !== 'admin' ? (
          <div className="flex gap-1 rounded-xl bg-white p-1 shadow-card">
            {(['mine', 'platform'] as const).map((s) => <button key={s} onClick={() => setScope(s)} className={`rounded-lg px-4 py-2 text-sm font-semibold ${scope === s ? 'bg-brand text-white' : 'text-ink/70'}`}>{s === 'mine' ? t('analytics.scopeMine') : t('analytics.scopePlatform')}</button>)}
          </div>) : undefined} />
      <div className="mb-6"><PrototypeNotice text={t('analytics.note')} /></div>
      <div className="grid gap-6 xl:grid-cols-2">
        <SectionCard title={t('analytics.monthlyListings')}>
          <div className="h-64"><ResponsiveContainer><LineChart data={data.monthly} margin={{ top: 8, right: 12, left: -16, bottom: 0 }}>
            <CartesianGrid stroke={GRID} vertical={false} /><XAxis dataKey="month" tick={AXIS} axisLine={false} tickLine={false} /><YAxis allowDecimals={false} tick={AXIS} axisLine={false} tickLine={false} />
            <Tooltip {...tip} /><Line type="monotone" dataKey="listings" name={t('analytics.listings')} stroke={SERIES[0]} strokeWidth={2} dot={{ r: 4, fill: SERIES[0], stroke: '#fff', strokeWidth: 2 }} activeDot={{ r: 6 }} />
          </LineChart></ResponsiveContainer></div>
        </SectionCard>
        <SectionCard title={t('analytics.categoryDist')}><PieBlock rows={data.category} /></SectionCard>
        <SectionCard title={t('analytics.districtFarmers')}>
          <div className="h-72"><ResponsiveContainer><BarChart data={data.districts} layout="vertical" margin={{ top: 0, right: 16, left: 20, bottom: 0 }}>
            <CartesianGrid stroke={GRID} horizontal={false} /><XAxis type="number" allowDecimals={false} tick={AXIS} axisLine={false} tickLine={false} /><YAxis type="category" dataKey="name" width={110} tick={AXIS} axisLine={false} tickLine={false} />
            <Tooltip {...tip} cursor={{ fill: '#EAF5ED' }} /><Bar dataKey="farmers" name={t('analytics.farmers')} fill={SERIES[0]} radius={[0, 4, 4, 0]} barSize={14} />
          </BarChart></ResponsiveContainer></div>
        </SectionCard>
        <SectionCard title={t('analytics.readyVsUpcoming')}><PieBlock rows={data.readyUp} /></SectionCard>
        <SectionCard title={t('analytics.conversion')}>
          <div className="h-64"><ResponsiveContainer><BarChart data={data.funnel} margin={{ top: 8, right: 12, left: -16, bottom: 0 }}>
            <CartesianGrid stroke={GRID} vertical={false} /><XAxis dataKey="stage" tick={AXIS} axisLine={false} tickLine={false} /><YAxis allowDecimals={false} tick={AXIS} axisLine={false} tickLine={false} />
            <Tooltip {...tip} cursor={{ fill: '#EAF5ED' }} /><Bar dataKey="count" name={t('analytics.count')} fill={SERIES[1]} radius={[4, 4, 0, 0]} barSize={36} />
          </BarChart></ResponsiveContainer></div>
        </SectionCard>
        <SectionCard title={t('analytics.deals')}>
          <div className="h-64"><ResponsiveContainer><BarChart data={data.monthly} margin={{ top: 8, right: 12, left: -16, bottom: 0 }}>
            <CartesianGrid stroke={GRID} vertical={false} /><XAxis dataKey="month" tick={AXIS} axisLine={false} tickLine={false} /><YAxis allowDecimals={false} tick={AXIS} axisLine={false} tickLine={false} />
            <Tooltip {...tip} cursor={{ fill: '#EAF5ED' }} /><Bar dataKey="deals" name={t('analytics.confirmed')} fill={SERIES[0]} radius={[4, 4, 0, 0]} barSize={28} />
          </BarChart></ResponsiveContainer></div>
        </SectionCard>
        <SectionCard title={t('analytics.transactionValue')} className="xl:col-span-2">
          <div className="h-72"><ResponsiveContainer><AreaChart data={data.monthly} margin={{ top: 8, right: 16, left: 10, bottom: 0 }}>
            <defs><linearGradient id="kcv" x1="0" y1="0" x2="0" y2="1"><stop offset="0%" stopColor={SERIES[0]} stopOpacity={0.3} /><stop offset="100%" stopColor={SERIES[0]} stopOpacity={0.02} /></linearGradient></defs>
            <CartesianGrid stroke={GRID} vertical={false} /><XAxis dataKey="month" tick={AXIS} axisLine={false} tickLine={false} /><YAxis tick={AXIS} axisLine={false} tickLine={false} tickFormatter={(v: number) => (v >= 100000 ? `₹${(v / 100000).toFixed(1)}L` : `₹${Math.round(v / 1000)}k`)} />
            <Tooltip {...tip} formatter={(v) => inr(Number(v))} />
            <Area type="monotone" dataKey="value" name={t('analytics.value')} stroke={SERIES[0]} strokeWidth={2} fill="url(#kcv)" />
          </AreaChart></ResponsiveContainer></div>
        </SectionCard>
      </div>
    </div>
  );
}
