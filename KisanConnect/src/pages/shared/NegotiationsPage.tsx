import { Handshake } from 'lucide-react';
import { Link } from 'react-router-dom';
import { useLang } from '../../context/LanguageContext';
import { useCurrentUser } from '../../hooks/useAuth';
import { useDatabase } from '../../hooks/useData';
import { EmptyState, PageHeader } from '../../components/common/UI';
import { Pill } from '../../components/common/Badges';
import { formatDate, formatINR, formatNumber } from '../../utils/helpers';
import type { NegotiationStatus } from '../../types';

export default function NegotiationsPage() {
  const { t, pn, lang } = useLang();
  const user = useCurrentUser()!;
  const db = useDatabase();
  const rows = db.conversations.filter((c) => (c.farmerId === user.id || c.buyerId === user.id) && c.messages.some((m) => m.offer))
    .sort((a, b) => b.updatedAt.localeCompare(a.updatedAt));
  const tone = (s: NegotiationStatus) => ({ open: 'orange', agreed: 'blue', rejected: 'red', dealConfirmed: 'green' } as const)[s];
  return (
    <div>
      <PageHeader title={t('negotiations.title')} subtitle={t('negotiations.subtitle')} />
      {rows.length === 0 ? <EmptyState icon={Handshake} title={t('negotiations.empty')} /> : (
        <div className="card overflow-x-auto">
          <table className="w-full min-w-[760px] text-sm">
            <thead className="bg-brand-50 text-left text-xs text-ink/60">
              <tr><th className="p-3">{t('orders.product')}</th><th className="p-3">{t('negotiations.counterparty')}</th><th className="p-3">{t('chat.listedPrice')}</th><th className="p-3">{t('negotiations.initialOffer')}</th><th className="p-3">{t('negotiations.latest')}</th><th className="p-3 text-center">{t('negotiations.rounds')}</th><th className="p-3">{t('common.status')}</th><th className="p-3" /></tr>
            </thead>
            <tbody>
              {rows.map((c) => {
                const l = db.listings.find((x) => x.id === c.listingId); const o = db.users.find((u) => u.id === (c.farmerId === user.id ? c.buyerId : c.farmerId));
                const offers = c.messages.filter((m) => m.offer).map((m) => m.offer!);
                const first = offers[0]; const last = offers[offers.length - 1]; const u = l ? t(`units.${l.unit}`) : '';
                return (
                  <tr key={c.id} className="border-t border-brand-50 hover:bg-brand-50/40">
                    <td className="p-3 font-semibold">{l ? pn(l.productKey, l.customName) : '—'}</td>
                    <td className="p-3"><p className="font-medium">{o?.businessName}</p><p className="text-xs text-ink/55">{o?.name}</p></td>
                    <td className="p-3">{l ? `${formatINR(l.price, lang)}/${u}` : '—'}</td>
                    <td className="p-3">{formatINR(first.price, lang)}/{u}<p className="text-xs text-ink/55">{formatNumber(first.quantity, lang)} {u}</p></td>
                    <td className="p-3 font-semibold text-brand-700">{formatINR(last.price, lang)}/{u}<p className="text-xs font-normal text-ink/55">{formatNumber(last.quantity, lang)} {u} · {formatDate(last.deliveryDate, lang)}</p></td>
                    <td className="p-3 text-center">{offers.length}</td>
                    <td className="p-3"><Pill tone={tone(c.negotiationStatus)}>{t(`negotiationStatus.${c.negotiationStatus}`)}</Pill></td>
                    <td className="p-3 text-right"><Link to={c.orderId ? `/orders/${c.orderId}` : `/messages/${c.id}`} className="btn-outline btn-sm">{c.orderId ? t('chat.viewOrder') : t('enquiries.openChat')}</Link></td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}
