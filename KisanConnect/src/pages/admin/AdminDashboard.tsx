import { AlertTriangle, Check, ClipboardCheck, Eye, FileText, Flag, Inbox, ListChecks, Mail, RotateCcw, Search, ShieldCheck, Store, Tractor, Trash2, X } from 'lucide-react';
import { useState } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import { useLang } from '../../context/LanguageContext';
import { useToast } from '../../context/ToastContext';
import { useDatabase } from '../../hooks/useData';
import { adminService } from '../../services';
import { PageHeader, SectionCard, StatCard } from '../../components/common/UI';
import Avatar from '../../components/common/Avatar';
import Modal from '../../components/common/Modal';
import { AvailabilityBadge, OrderStatusBadge, Pill, VerificationBadge } from '../../components/common/Badges';
import MaharashtraMap from '../../components/marketplace/MaharashtraMap';
import ProductImage from '../../components/common/ProductImage';
import { formatDate, formatDateTime, formatINR, formatNumber } from '../../utils/helpers';
import type { User } from '../../types';

type Tab = 'overview' | 'verification' | 'users' | 'listings' | 'complaints' | 'deals';

export default function AdminDashboard() {
  const { t, pn, lang } = useLang();
  const toast = useToast();
  const db = useDatabase();
  const [params, setParams] = useSearchParams();
  const tab = (params.get('tab') as Tab) || 'overview';
  const setTab = (k: Tab) => setParams(k === 'overview' ? {} : { tab: k });
  const [detail, setDetail] = useState<User | null>(null);
  const [userQ, setUserQ] = useState('');
  const [roleF, setRoleF] = useState<'' | 'farmer' | 'buyer'>('');
  const [listingF, setListingF] = useState<'all' | 'pendingApproval' | 'removed'>('all');

  const farmers = db.users.filter((u) => u.role === 'farmer');
  const buyers = db.users.filter((u) => u.role === 'buyer');
  const pendingF = farmers.filter((u) => u.verification === 'pending');
  const pendingB = buyers.filter((u) => u.verification === 'pending');
  const active = db.listings.filter((l) => l.status === 'active');
  const deals = db.orders.filter((o) => o.status !== 'cancelled');
  const openReports = db.reports.filter((r) => r.status === 'open');
  const openComplaints = db.complaints.filter((c) => c.status === 'open');
  const pendingListings = db.listings.filter((l) => l.status === 'pendingApproval');
  const name = (id?: string) => db.users.find((u) => u.id === id);

  const verify = (u: User, ok: boolean) => { adminService.setVerification(u.id, ok ? 'verified' : 'rejected'); toast(`${u.name}: ${t(ok ? 'verification.verified' : 'verification.rejected')}`, ok ? 'success' : 'info'); };
  const reset = () => { if (window.confirm(t('admin.resetConfirm'))) { adminService.resetDemoData(); toast(t('admin.resetDone')); } };

  const tabs: [Tab, string, number?][] = [['overview', t('admin.overview')], ['verification', t('admin.verification'), pendingF.length + pendingB.length], ['users', t('admin.users')], ['listings', t('admin.listingsTab'), pendingListings.length + openReports.length], ['complaints', t('admin.complaints'), openComplaints.length], ['deals', t('admin.deals')]];

  const VerifyList = ({ list, empty }: { list: User[]; empty: string }) => list.length === 0 ? <p className="text-sm text-ink/60">{empty}</p> : (
    <ul className="divide-y divide-brand-50">
      {list.map((u) => (
        <li key={u.id} className="flex flex-wrap items-center gap-3 py-3">
          <Avatar name={u.name} src={u.photo} size={40} />
          <div className="min-w-0 flex-1"><p className="font-semibold">{u.name} <span className="text-xs font-normal text-ink/55">· {u.businessName}</span></p><p className="text-xs text-ink/60">{u.location.taluka}, {u.location.district} · +91 {u.mobile} · <FileText className="inline h-3 w-3" /> {u.documentName ?? t('profile.noDocument')}</p></div>
          <button className="btn-ghost btn-sm" onClick={() => setDetail(u)}><Eye className="h-3.5 w-3.5" />{t('common.view')}</button>
          <button className="btn-primary btn-sm" onClick={() => verify(u, true)}><Check className="h-3.5 w-3.5" />{t('common.approve')}</button>
          <button className="btn-danger btn-sm" onClick={() => verify(u, false)}><X className="h-3.5 w-3.5" />{t('common.reject')}</button>
        </li>
      ))}
    </ul>
  );

  const users = db.users.filter((u) => u.role !== 'admin' && (!roleF || u.role === roleF) && (!userQ || [u.name, u.businessName, u.email, u.mobile, u.location.district].join(' ').toLowerCase().includes(userQ.toLowerCase())));
  const listingRows = db.listings.filter((l) => listingF === 'all' || l.status === listingF);

  return (
    <div>
      <PageHeader title={t('admin.title')} subtitle={t('admin.subtitle')} actions={<button className="btn-danger" onClick={reset}><RotateCcw className="h-4 w-4" />{t('admin.resetDemo')}</button>} />
      <div className="mb-6 flex flex-wrap gap-2">
        {tabs.map(([k, l, n]) => <button key={k} onClick={() => setTab(k)} className={`flex items-center gap-2 rounded-xl px-4 py-2 text-sm font-semibold ${tab === k ? 'bg-brand text-white' : 'bg-white text-ink/70 shadow-card hover:text-brand'}`}>{l}{!!n && <span className={`rounded-full px-1.5 text-[10px] ${tab === k ? 'bg-white text-brand' : 'bg-accent text-white'}`}>{n}</span>}</button>)}
      </div>

      {tab === 'overview' && (
        <div className="space-y-6">
          <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-5">
            <StatCard icon={Tractor} label={t('admin.totalFarmers')} value={farmers.length} />
            <StatCard icon={Store} label={t('admin.totalBuyers')} value={buyers.length} tone="blue" />
            <StatCard icon={ListChecks} label={t('admin.totalListings')} value={active.length} />
            <StatCard icon={ClipboardCheck} label={t('admin.totalDeals')} value={deals.length} tone="orange" hint={formatINR(deals.reduce((s, o) => s + o.total, 0), lang)} />
            <StatCard icon={Inbox} label={t('admin.totalEnquiries')} value={db.conversations.length} tone="gray" />
          </div>
          <SectionCard title={t('admin.districtActivity')}><MaharashtraMap listings={db.listings} users={db.users} /></SectionCard>
          <div className="grid gap-6 xl:grid-cols-2">
            <SectionCard title={t('admin.pendingFarmers')} action={<button className="text-sm font-semibold text-brand" onClick={() => setTab('verification')}>{t('common.viewAll')}</button>}><VerifyList list={pendingF.slice(0, 3)} empty={t('admin.noPending')} /></SectionCard>
            <SectionCard title={t('admin.pendingBuyers')} action={<button className="text-sm font-semibold text-brand" onClick={() => setTab('verification')}>{t('common.viewAll')}</button>}><VerifyList list={pendingB.slice(0, 3)} empty={t('admin.noPending')} /></SectionCard>
            <SectionCard title={t('admin.recentRegistrations')}>
              <ul className="space-y-3">{[...db.users].filter((u) => u.role !== 'admin').sort((a, b) => b.createdAt.localeCompare(a.createdAt)).slice(0, 6).map((u) => (
                <li key={u.id} className="flex items-center gap-3"><Avatar name={u.name} src={u.photo} size={34} /><div className="min-w-0 flex-1"><p className="truncate text-sm font-semibold">{u.name}</p><p className="text-xs text-ink/55">{t(`roles.${u.role}`)} · {u.location.district} · {formatDate(u.createdAt, lang)}</p></div><VerificationBadge status={u.verification} compact /></li>
              ))}</ul>
            </SectionCard>
            <SectionCard title={t('admin.recentListings')}>
              <ul className="space-y-3">{[...db.listings].sort((a, b) => b.createdAt.localeCompare(a.createdAt)).slice(0, 6).map((l) => (
                <li key={l.id}><Link to={`/product/${l.id}`} className="flex items-center gap-3 hover:text-brand"><div className="h-9 w-9 overflow-hidden rounded-lg"><ProductImage productKey={l.productKey} src={l.images[0]} size="sm" /></div><div className="min-w-0 flex-1"><p className="truncate text-sm font-semibold">{pn(l.productKey, l.customName)} · {formatNumber(l.quantity, lang)} {t(`units.${l.unit}`)}</p><p className="text-xs text-ink/55">{name(l.farmerId)?.name} · {l.location.district}</p></div><Pill tone={l.status === 'active' ? 'green' : l.status === 'pendingApproval' ? 'orange' : 'gray'}>{t(`listingStatus.${l.status}`)}</Pill></Link></li>
              ))}</ul>
            </SectionCard>
          </div>
        </div>
      )}

      {tab === 'verification' && (
        <div className="grid gap-6 xl:grid-cols-2">
          <SectionCard title={`${t('admin.pendingFarmers')} (${pendingF.length})`}><VerifyList list={pendingF} empty={t('admin.noPending')} /></SectionCard>
          <SectionCard title={`${t('admin.pendingBuyers')} (${pendingB.length})`}><VerifyList list={pendingB} empty={t('admin.noPending')} /></SectionCard>
          <p className="text-xs text-ink/55 xl:col-span-2">{t('verification.simulated')}</p>
        </div>
      )}

      {tab === 'users' && (
        <div className="card overflow-hidden">
          <div className="flex flex-col gap-3 border-b border-brand-100 p-4 sm:flex-row">
            <div className="relative flex-1"><Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-ink/40" /><input className="input pl-9" placeholder={t('admin.searchUsers')} value={userQ} onChange={(e) => setUserQ(e.target.value)} /></div>
            <select className="input sm:w-48" value={roleF} onChange={(e) => setRoleF(e.target.value as '' | 'farmer' | 'buyer')}><option value="">{t('common.all')}</option><option value="farmer">{t('roles.farmer')}</option><option value="buyer">{t('roles.buyer')}</option></select>
          </div>
          <div className="overflow-x-auto"><table className="w-full min-w-[760px] text-sm">
            <thead className="bg-brand-50 text-left text-xs text-ink/60"><tr><th className="p-3">{t('auth.fullName')}</th><th className="p-3">{t('admin.role')}</th><th className="p-3">{t('location.district')}</th><th className="p-3">{t('admin.joined')}</th><th className="p-3">{t('profile.verificationTitle')}</th><th className="p-3 text-right">{t('common.actions')}</th></tr></thead>
            <tbody>{users.map((u) => (
              <tr key={u.id} className="border-t border-brand-50">
                <td className="p-3"><div className="flex items-center gap-2"><Avatar name={u.name} src={u.photo} size={30} /><div><p className="font-semibold">{u.name}</p><p className="text-xs text-ink/55">{u.businessName}</p></div></div></td>
                <td className="p-3">{t(`roles.${u.role}`)}</td><td className="p-3">{u.location.district}</td><td className="p-3">{formatDate(u.createdAt, lang)}</td><td className="p-3"><VerificationBadge status={u.verification} /></td>
                <td className="p-3 text-right"><div className="flex justify-end gap-1">
                  <button className="btn-ghost btn-sm" onClick={() => setDetail(u)}><Eye className="h-3.5 w-3.5" /></button>
                  {u.verification !== 'verified' && <button className="btn-primary btn-sm" onClick={() => verify(u, true)}>{t('common.approve')}</button>}
                  {u.verification !== 'rejected' && <button className="btn-danger btn-sm" onClick={() => verify(u, false)}>{t('common.reject')}</button>}
                </div></td>
              </tr>))}</tbody>
          </table></div>
        </div>
      )}

      {tab === 'listings' && (
        <div className="space-y-6">
          <SectionCard title={`${t('admin.reported')} (${openReports.length})`}>
            {openReports.length === 0 ? <p className="text-sm text-ink/60">{t('admin.noReports')}</p> : (
              <ul className="divide-y divide-brand-50">{openReports.map((r) => { const l = db.listings.find((x) => x.id === r.listingId); return (
                <li key={r.id} className="flex flex-wrap items-center gap-3 py-3">
                  <Flag className="h-5 w-5 text-red-500" />
                  <div className="min-w-0 flex-1"><p className="font-semibold">{l ? <Link to={`/product/${l.id}`} className="hover:text-brand">{pn(l.productKey, l.customName)} · {name(l.farmerId)?.name}</Link> : r.listingId}</p><p className="text-sm text-ink/70">“{r.reason}”</p><p className="text-xs text-ink/50">{t('admin.reportedBy')}: {name(r.byUserId)?.businessName} · {formatDate(r.createdAt, lang)}</p></div>
                  <button className="btn-outline btn-sm" onClick={() => adminService.resolveReport(r.id)}><Check className="h-3.5 w-3.5" />{t('admin.dismiss')}</button>
                  {l && <button className="btn-danger btn-sm" onClick={() => { adminService.removeListing(l.id); toast(t('listingStatus.removed'), 'info'); }}><Trash2 className="h-3.5 w-3.5" />{t('admin.removeListing')}</button>}
                </li>); })}</ul>
            )}
          </SectionCard>
          <SectionCard title={t('admin.moderation')} action={
            <select className="input w-auto py-1.5" value={listingF} onChange={(e) => setListingF(e.target.value as typeof listingF)}>
              <option value="all">{t('common.all')} ({db.listings.length})</option><option value="pendingApproval">{t('listingStatus.pendingApproval')} ({pendingListings.length})</option><option value="removed">{t('listingStatus.removed')}</option>
            </select>}>
            <div className="overflow-x-auto"><table className="w-full min-w-[720px] text-sm">
              <thead className="text-left text-xs text-ink/55"><tr><th className="pb-2">{t('orders.product')}</th><th className="pb-2">{t('orders.farmer')}</th><th className="pb-2">{t('location.district')}</th><th className="pb-2">{t('market.availability')}</th><th className="pb-2">{t('common.status')}</th><th className="pb-2 text-right">{t('common.actions')}</th></tr></thead>
              <tbody>{listingRows.map((l) => (
                <tr key={l.id} className="border-t border-brand-50">
                  <td className="py-2.5"><Link to={`/product/${l.id}`} className="font-semibold hover:text-brand">{pn(l.productKey, l.customName)}</Link><p className="text-xs text-ink/55">{formatNumber(l.quantity, lang)} {t(`units.${l.unit}`)} · {formatINR(l.price, lang)}/{t(`units.${l.unit}`)}</p></td>
                  <td>{name(l.farmerId)?.name}</td><td>{l.location.district}</td><td><AvailabilityBadge type={l.availability} /></td>
                  <td><Pill tone={l.status === 'active' ? 'green' : l.status === 'pendingApproval' ? 'orange' : l.status === 'removed' ? 'red' : 'gray'}>{t(`listingStatus.${l.status}`)}</Pill></td>
                  <td className="text-right"><div className="flex justify-end gap-1">
                    {l.status === 'pendingApproval' && <button className="btn-primary btn-sm" onClick={() => { adminService.approveListing(l.id); toast(t('common.saved')); }}>{t('admin.approveListing')}</button>}
                    {l.status === 'removed' ? <button className="btn-outline btn-sm" onClick={() => adminService.restoreListing(l.id)}>{t('common.restore')}</button>
                      : <button className="btn-danger btn-sm" onClick={() => adminService.removeListing(l.id)}>{t('admin.removeListing')}</button>}
                  </div></td>
                </tr>))}</tbody>
            </table></div>
          </SectionCard>
        </div>
      )}

      {tab === 'complaints' && (
        <div className="space-y-6">
          <SectionCard title={t('admin.complaints')}>
            {db.complaints.length === 0 ? <p className="text-sm text-ink/60">{t('admin.noComplaints')}</p> : (
              <ul className="divide-y divide-brand-50">{db.complaints.map((c) => (
                <li key={c.id} className="flex flex-wrap items-start gap-3 py-4">
                  <AlertTriangle className={`mt-0.5 h-5 w-5 ${c.status === 'open' ? 'text-accent' : 'text-ink/30'}`} />
                  <div className="min-w-0 flex-1">
                    <p className="font-semibold">{c.subject} <Pill tone={c.status === 'open' ? 'orange' : c.status === 'resolved' ? 'green' : 'gray'}>{t(`common.${c.status}`)}</Pill></p>
                    <p className="text-sm text-ink/75">{c.message}</p>
                    <p className="text-xs text-ink/50">{t('common.from')}: {name(c.fromUserId)?.name} ({name(c.fromUserId) && t(`roles.${name(c.fromUserId)!.role}`)}){c.againstUserId && <> · {t('admin.against')}: {name(c.againstUserId)?.name}</>} · {formatDateTime(c.createdAt, lang)}</p>
                  </div>
                  {c.status === 'open' ? <>
                    <button className="btn-primary btn-sm" onClick={() => adminService.setComplaintStatus(c.id, 'resolved')}>{t('admin.resolve')}</button>
                    <button className="btn-outline btn-sm" onClick={() => adminService.setComplaintStatus(c.id, 'dismissed')}>{t('admin.dismiss')}</button>
                  </> : <button className="btn-ghost btn-sm" onClick={() => adminService.setComplaintStatus(c.id, 'open')}>{t('common.reopen')}</button>}
                </li>))}</ul>
            )}
          </SectionCard>
          <SectionCard title={`${t('admin.contactMessages')} (${db.contacts.length})`}>
            {db.contacts.length === 0 ? <p className="text-sm text-ink/60">{t('reviews.none')}</p> : (
              <ul className="space-y-3">{db.contacts.map((c) => <li key={c.id} className="flex gap-3 text-sm"><Mail className="mt-0.5 h-4 w-4 text-brand" /><div><p className="font-semibold">{c.name} · <span className="font-normal text-ink/60">{c.email}</span></p><p className="text-ink/75">{c.message}</p><p className="text-xs text-ink/50">{formatDateTime(c.createdAt, lang)}</p></div></li>)}</ul>
            )}
          </SectionCard>
        </div>
      )}

      {tab === 'deals' && (
        <SectionCard title={t('admin.monitor')}>
          <div className="overflow-x-auto"><table className="w-full min-w-[820px] text-sm">
            <thead className="text-left text-xs text-ink/55"><tr><th className="pb-2">{t('orders.orderId')}</th><th className="pb-2">{t('orders.product')}</th><th className="pb-2">{t('orders.farmer')}</th><th className="pb-2">{t('orders.buyer')}</th><th className="pb-2 text-right">{t('orders.total')}</th><th className="pb-2">{t('orders.delivery')}</th><th className="pb-2">{t('common.status')}</th></tr></thead>
            <tbody>{[...db.orders].sort((a, b) => b.createdAt.localeCompare(a.createdAt)).map((o) => (
              <tr key={o.id} className="border-t border-brand-50">
                <td className="py-2.5"><Link to={`/orders/${o.id}`} className="font-mono text-xs font-semibold text-brand hover:underline">{o.id}</Link></td>
                <td>{pn(o.productKey, o.productName)}</td><td>{name(o.farmerId)?.name}</td><td>{name(o.buyerId)?.businessName}</td>
                <td className="text-right font-semibold">{formatINR(o.total, lang)}</td><td>{formatDate(o.deliveryDate, lang)}</td><td><OrderStatusBadge status={o.status} /></td>
              </tr>))}</tbody>
          </table></div>
        </SectionCard>
      )}

      <Modal open={!!detail} onClose={() => setDetail(null)} title={t('admin.userDetails')}>
        {detail && (
          <div className="space-y-3 text-sm">
            <div className="flex items-center gap-3"><Avatar name={detail.name} src={detail.photo} size={56} /><div><p className="text-lg font-semibold">{detail.name}</p><p className="text-ink/60">{t(`roles.${detail.role}`)}{detail.businessType && ` · ${t(`businessTypes.${detail.businessType}`)}`}</p><VerificationBadge status={detail.verification} /></div></div>
            <dl className="grid grid-cols-3 gap-2 rounded-xl bg-brand-50 p-3">
              {[[t('auth.businessName'), detail.businessName], [t('auth.email'), detail.email], [t('auth.mobile'), `+91 ${detail.mobile}`], [t('location.district'), detail.location.district], [t('location.taluka'), detail.location.taluka], [t('location.village'), detail.location.village], [t('location.address'), detail.address], [t('profile.documentOnFile'), detail.documentName ?? '—'], [t('admin.joined'), formatDate(detail.createdAt, lang)]].map(([k, v]) => (
                <div key={k} className="contents"><dt className="text-ink/55">{k}</dt><dd className="col-span-2 break-words font-medium">{v}</dd></div>
              ))}
            </dl>
            <div className="flex justify-end gap-2">
              {detail.verification !== 'verified' && <button className="btn-primary" onClick={() => { verify(detail, true); setDetail(null); }}><ShieldCheck className="h-4 w-4" />{t('common.approve')}</button>}
              {detail.verification !== 'rejected' && <button className="btn-danger" onClick={() => { verify(detail, false); setDetail(null); }}>{t('common.reject')}</button>}
            </div>
          </div>
        )}
      </Modal>
    </div>
  );
}
