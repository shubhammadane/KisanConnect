import { CalendarClock, Eye, MessageSquare, PackageCheck, Pencil, Plus, Power, Trash2, Users, ListChecks } from 'lucide-react';
import { useState } from 'react';
import { Link } from 'react-router-dom';
import { useLang } from '../../context/LanguageContext';
import { useToast } from '../../context/ToastContext';
import { useCurrentUser } from '../../hooks/useAuth';
import { useDatabase } from '../../hooks/useData';
import { productService } from '../../services';
import { EmptyState, PageHeader } from '../../components/common/UI';
import ProductImage from '../../components/common/ProductImage';
import Modal from '../../components/common/Modal';
import Avatar from '../../components/common/Avatar';
import { AvailabilityBadge, GradeBadge, Pill } from '../../components/common/Badges';
import { formatDate, formatINR, formatNumber } from '../../utils/helpers';
import type { ListingStatus } from '../../types';

export default function ManageListingsPage() {
  const { t, pn, lang } = useLang();
  const toast = useToast();
  const user = useCurrentUser()!;
  const db = useDatabase();
  const [tab, setTab] = useState<'all' | 'ready' | 'upcoming' | 'inactive'>('all');
  const [buyersFor, setBuyersFor] = useState<string | null>(null);
  const mine = db.listings.filter((l) => l.farmerId === user.id);
  const shown = mine.filter((l) => tab === 'all' || (tab === 'inactive' ? l.status !== 'active' : l.availability === tab && l.status === 'active'));
  const convsFor = (lid: string) => db.conversations.filter((c) => c.listingId === lid);
  const tone = (s: ListingStatus) => (s === 'active' ? 'green' : s === 'pendingApproval' ? 'orange' : s === 'removed' ? 'red' : 'gray') as 'green' | 'orange' | 'red' | 'gray';
  const tabs = [['all', t('manage.tabsAll')], ['ready', t('availability.ready')], ['upcoming', t('availability.upcoming')], ['inactive', t('listingStatus.inactive')]] as const;

  return (
    <div>
      <PageHeader title={t('manage.title')} subtitle={t('manage.subtitle')} actions={<Link to="/farmer/add-product" className="btn-primary"><Plus className="h-4 w-4" />{t('nav.addProduct')}</Link>} />
      <div className="mb-5 flex flex-wrap gap-2">
        {tabs.map(([k, l]) => <button key={k} onClick={() => setTab(k)} className={`rounded-xl px-4 py-2 text-sm font-semibold ${tab === k ? 'bg-brand text-white' : 'bg-white text-ink/70 shadow-card hover:text-brand'}`}>{l}</button>)}
      </div>
      {shown.length === 0 ? <EmptyState icon={ListChecks} title={t('manage.empty')} action={<Link to="/farmer/add-product" className="btn-primary">{t('nav.addProduct')}</Link>} /> : (
        <div className="space-y-4">
          {shown.map((l) => {
            const convs = convsFor(l.id);
            return (
              <div key={l.id} className="card flex flex-col gap-4 p-4 md:flex-row md:items-center">
                <Link to={`/product/${l.id}`} className="h-24 w-full shrink-0 overflow-hidden rounded-xl md:w-32"><ProductImage src={l.images[0]} productKey={l.productKey} size="sm" /></Link>
                <div className="min-w-0 flex-1">
                  <div className="flex flex-wrap items-center gap-2">
                    <Link to={`/product/${l.id}`} className="text-lg font-semibold hover:text-brand">{pn(l.productKey, l.customName)}</Link>
                    <AvailabilityBadge type={l.availability} /><GradeBadge grade={l.grade} /><Pill tone={tone(l.status)}>{t(`listingStatus.${l.status}`)}</Pill>
                  </div>
                  <p className="mt-1 text-sm text-ink/70">{formatNumber(l.quantity, lang)} {t(`units.${l.unit}`)} · <span className="font-semibold text-brand-700">{formatINR(l.price, lang)}/{t(`units.${l.unit}`)}</span> · {l.availability === 'ready' ? `${t('market.dispatch')}: ${formatDate(l.dispatchDate, lang)}` : `${t('market.harvestDate')}: ${formatDate(l.harvestDate, lang)}`}</p>
                  <p className="mt-1 flex flex-wrap gap-3 text-xs text-ink/55"><span className="flex items-center gap-1"><Eye className="h-3.5 w-3.5" />{l.views}</span><span className="flex items-center gap-1"><MessageSquare className="h-3.5 w-3.5" />{t('manage.enquiriesCount', { n: convs.length })}</span><span>{l.location.taluka}, {l.location.district}</span></p>
                </div>
                <div className="flex flex-wrap gap-2 md:justify-end">
                  <button className="btn-outline btn-sm" onClick={() => setBuyersFor(l.id)}><Users className="h-3.5 w-3.5" />{t('manage.interestedBuyers')} ({convs.length})</button>
                  <Link to={`/farmer/edit/${l.id}`} className="btn-outline btn-sm"><Pencil className="h-3.5 w-3.5" />{t('common.edit')}</Link>
                  {(l.status === 'active' || l.status === 'inactive') && (
                    <button className="btn-outline btn-sm" onClick={() => { productService.toggleActive(l.id); toast(t('common.saved')); }}><Power className="h-3.5 w-3.5" />{l.status === 'active' ? t('manage.deactivate') : t('manage.activate')}</button>
                  )}
                  <button className="btn-outline btn-sm" onClick={() => { productService.switchAvailability(l.id); toast(t('common.saved')); }}>
                    {l.availability === 'upcoming' ? <><PackageCheck className="h-3.5 w-3.5" />{t('manage.markReady')}</> : <><CalendarClock className="h-3.5 w-3.5" />{t('manage.markUpcoming')}</>}
                  </button>
                  <button className="btn-danger btn-sm" onClick={() => { if (window.confirm(t('manage.confirmDelete'))) { productService.remove(l.id); toast(t('common.deleted'), 'info'); } }}><Trash2 className="h-3.5 w-3.5" />{t('common.delete')}</button>
                </div>
              </div>
            );
          })}
        </div>
      )}
      <Modal open={!!buyersFor} onClose={() => setBuyersFor(null)} title={t('manage.interestedBuyers')}>
        {buyersFor && (convsFor(buyersFor).length === 0 ? <p className="text-sm text-ink/60">{t('manage.noBuyers')}</p> : (
          <ul className="divide-y divide-brand-50">
            {convsFor(buyersFor).map((c) => { const b = db.users.find((u) => u.id === c.buyerId); return (
              <li key={c.id} className="flex items-center gap-3 py-3">
                <Avatar name={b?.name ?? '?'} src={b?.photo} size={38} />
                <div className="min-w-0 flex-1"><p className="truncate text-sm font-semibold">{b?.businessName}</p><p className="text-xs text-ink/60">{b?.name} · {b?.businessType && t(`businessTypes.${b.businessType}`)} · {b?.location.district}</p></div>
                <Link to={`/messages/${c.id}`} className="btn-primary btn-sm">{t('enquiries.openChat')}</Link>
              </li>
            ); })}
          </ul>
        ))}
      </Modal>
    </div>
  );
}
