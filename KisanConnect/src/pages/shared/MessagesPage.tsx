import { ArrowLeft, Check, CheckCircle2, Gavel, Handshake, Info, MessageSquare, Search, Send, X, Package } from 'lucide-react';
import { useEffect, useMemo, useRef, useState, type FormEvent } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import { useLang } from '../../context/LanguageContext';
import { useToast } from '../../context/ToastContext';
import { useCurrentUser } from '../../hooks/useAuth';
import { useDatabase } from '../../hooks/useData';
import { chatService } from '../../services';
import Avatar from '../../components/common/Avatar';
import ProductImage from '../../components/common/ProductImage';
import { VerificationBadge } from '../../components/common/Badges';
import { EmptyState } from '../../components/common/UI';
import type { Conversation, Offer } from '../../types';
import { formatDate, formatINR, formatNumber, formatTime, todayISODate } from '../../utils/helpers';

export default function MessagesPage() {
  const { id } = useParams();
  const { t, pn, lang } = useLang();
  const user = useCurrentUser()!;
  const db = useDatabase();
  const navigate = useNavigate();
  const [q, setQ] = useState('');
  const convs = useMemo(() => db.conversations.filter((c) => c.farmerId === user.id || c.buyerId === user.id).sort((a, b) => b.updatedAt.localeCompare(a.updatedAt)), [db.conversations, user.id]);
  const other = (c: Conversation) => db.users.find((u) => u.id === (c.farmerId === user.id ? c.buyerId : c.farmerId));
  const listingOf = (c: Conversation) => db.listings.find((l) => l.id === c.listingId);
  const filtered = convs.filter((c) => {
    if (!q.trim()) return true;
    const o = other(c); const l = listingOf(c);
    return [o?.name, o?.businessName, l && pn(l.productKey, l.customName)].join(' ').toLowerCase().includes(q.toLowerCase());
  });
  const active = convs.find((c) => c.id === id);

  useEffect(() => { if (active) chatService.markRead(active.id, user.id); }, [active?.id, active?.messages.length, user.id]); // eslint-disable-line react-hooks/exhaustive-deps

  const lastText = (c: Conversation) => {
    const m = c.messages[c.messages.length - 1];
    if (!m) return '';
    if (m.kind === 'offer' && m.offer) return `${t('chat.offer')}: ${formatINR(m.offer.price, lang)}`;
    if (m.kind === 'system') return t(`chat.sys_${m.text}`);
    return m.text;
  };

  return (
    <div>
      <div className="card flex h-[calc(100vh-8.5rem)] min-h-[520px] overflow-hidden">
        {/* Conversation list */}
        <aside className={`${active ? 'hidden md:flex' : 'flex'} w-full flex-col border-r border-brand-100 md:w-80 md:shrink-0`}>
          <div className="border-b border-brand-100 p-4">
            <h1 className="text-lg font-bold text-brand-700">{t('chat.title')}</h1>
            <div className="relative mt-3"><Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-ink/40" /><input className="input pl-9" placeholder={t('chat.searchPh')} value={q} onChange={(e) => setQ(e.target.value)} /></div>
          </div>
          <ul className="flex-1 overflow-y-auto">
            {filtered.length === 0 && <li className="p-6 text-center text-sm text-ink/60">{t('chat.empty')}</li>}
            {filtered.map((c) => {
              const o = other(c); const l = listingOf(c); const unread = c.unread[user.id] ?? 0;
              return (
                <li key={c.id}>
                  <button onClick={() => navigate(`/messages/${c.id}`)} className={`flex w-full gap-3 border-b border-brand-50 px-4 py-3 text-left transition hover:bg-brand-50 ${c.id === id ? 'bg-brand-fresh' : ''}`}>
                    <Avatar name={o?.name ?? '?'} src={o?.photo} size={42} />
                    <div className="min-w-0 flex-1">
                      <div className="flex items-baseline justify-between gap-2"><p className={`truncate text-sm ${unread ? 'font-bold' : 'font-semibold'}`}>{user.role === 'farmer' ? o?.businessName : o?.name}</p><span className="shrink-0 text-[10px] text-ink/45">{formatTime(c.updatedAt, lang)}</span></div>
                      <p className="truncate text-xs text-brand-700">{l ? pn(l.productKey, l.customName) : ''} · {t(`negotiationStatus.${c.negotiationStatus}`)}</p>
                      <div className="flex items-center justify-between gap-2"><p className={`truncate text-xs ${unread ? 'font-semibold text-ink' : 'text-ink/55'}`}>{lastText(c)}</p>{unread > 0 && <span className="flex h-5 min-w-5 items-center justify-center rounded-full bg-accent px-1 text-[10px] font-bold text-white" aria-label={`${unread} ${t('chat.unread')}`}>{unread}</span>}</div>
                    </div>
                  </button>
                </li>
              );
            })}
          </ul>
        </aside>
        {/* Thread */}
        <section className={`${active ? 'flex' : 'hidden md:flex'} min-w-0 flex-1 flex-col`}>
          {active ? <Thread key={active.id} conv={active} /> : (
            <div className="flex flex-1 items-center justify-center p-6"><EmptyState icon={MessageSquare} title={t('chat.selectConversation')} action={user.role === 'buyer' ? <Link to="/marketplace" className="btn-primary">{t('enquiries.browseMarket')}</Link> : undefined} /></div>
          )}
        </section>
      </div>
    </div>
  );
}

function Thread({ conv }: { conv: Conversation }) {
  const { t, pn, lang } = useLang();
  const toast = useToast();
  const navigate = useNavigate();
  const user = useCurrentUser()!;
  const db = useDatabase();
  const [text, setText] = useState('');
  const [offerOpen, setOfferOpen] = useState(false);
  const endRef = useRef<HTMLDivElement>(null);
  const listing = db.listings.find((l) => l.id === conv.listingId);
  const otherUser = db.users.find((u) => u.id === (conv.farmerId === user.id ? conv.buyerId : conv.farmerId));
  const isFarmer = user.id === conv.farmerId;
  const unitLbl = listing ? t(`units.${listing.unit}`) : '';
  const offers = conv.messages.filter((m) => m.offer).map((m) => m.offer!) as Offer[];
  const latest = offers[offers.length - 1];
  const agreed = offers.find((o) => o.id === conv.agreedOfferId);
  const closed = conv.enquiryStatus === 'rejected' || conv.negotiationStatus === 'dealConfirmed';
  const nameOf = (uid: string) => (uid === user.id ? t('common.you') : db.users.find((u) => u.id === uid)?.name ?? '');

  const [form, setForm] = useState({ price: '', quantity: '', deliveryDate: '' });
  const [formErr, setFormErr] = useState('');
  const openOffer = () => {
    setForm({ price: String(latest?.price ?? listing?.price ?? ''), quantity: String(latest?.quantity ?? ''), deliveryDate: latest?.deliveryDate && latest.deliveryDate >= todayISODate() ? latest.deliveryDate : '' });
    setFormErr(''); setOfferOpen(true);
  };

  useEffect(() => { endRef.current?.scrollIntoView({ behavior: 'smooth' }); }, [conv.messages.length]);

  const send = (e: FormEvent) => { e.preventDefault(); if (!text.trim()) return; chatService.sendMessage(conv.id, user.id, text); setText(''); };
  const sendOffer = (e: FormEvent) => {
    e.preventDefault();
    const p = Number(form.price), qn = Number(form.quantity);
    if (!(p > 0) || !(qn > 0)) return setFormErr(t('validation.positive'));
    if (!form.deliveryDate || form.deliveryDate < todayISODate()) return setFormErr(t('validation.futureDate'));
    chatService.makeOffer(conv.id, user.id, p, qn, form.deliveryDate);
    setOfferOpen(false);
  };
  const confirm = () => {
    const orderId = chatService.confirmDeal(conv.id);
    if (orderId) { toast(t('chat.dealConfirmedMsg', { id: orderId })); navigate(`/orders/${orderId}`); }
  };

  return (
    <>
      {/* Header */}
      <header className="flex items-center gap-3 border-b border-brand-100 p-3 sm:p-4">
        <button onClick={() => navigate('/messages')} className="rounded-lg p-1.5 hover:bg-brand-50 md:hidden" aria-label={t('chat.back')}><ArrowLeft className="h-5 w-5" /></button>
        <Avatar name={otherUser?.name ?? '?'} src={otherUser?.photo} size={40} />
        <div className="min-w-0 flex-1">
          <p className="flex items-center gap-1 truncate font-semibold">{otherUser?.name} {otherUser && <VerificationBadge status={otherUser.verification} compact />}</p>
          <p className="truncate text-xs text-ink/60">{otherUser?.businessName} · {otherUser?.location.district}</p>
        </div>
        {listing && (
          <Link to={`/product/${listing.id}`} className="hidden items-center gap-2 rounded-xl border border-brand-100 p-1.5 pr-3 hover:bg-brand-50 sm:flex">
            <div className="h-9 w-9 overflow-hidden rounded-lg"><ProductImage productKey={listing.productKey} src={listing.images[0]} size="sm" /></div>
            <div className="text-xs"><p className="font-semibold">{pn(listing.productKey, listing.customName)}</p><p className="text-ink/60">{formatINR(listing.price, lang)}/{unitLbl}</p></div>
          </Link>
        )}
      </header>

      {/* Negotiation summary */}
      <div className="border-b border-brand-100 bg-brand-50/60 px-4 py-2.5 text-xs">
        <div className="flex flex-wrap items-center gap-x-4 gap-y-1">
          <span className="flex items-center gap-1 font-semibold text-brand-700"><Gavel className="h-3.5 w-3.5" />{t('chat.negotiationPanel')}: {t(`negotiationStatus.${conv.negotiationStatus}`)}</span>
          {listing && <span>{t('chat.listedPrice')}: <b>{formatINR(listing.price, lang)}/{unitLbl}</b></span>}
          {latest ? <span>{t('chat.latestOffer')}: <b>{formatINR(latest.price, lang)}/{unitLbl} × {formatNumber(latest.quantity, lang)} {unitLbl}</b> ({t(`offerStatus.${latest.status}`)})</span> : <span className="text-ink/55">{t('chat.noOffers')}</span>}
        </div>
      </div>

      {/* Enquiry banners */}
      {conv.enquiryStatus === 'pending' && (
        <div className="flex flex-wrap items-center gap-3 border-b border-accent/30 bg-accent-light px-4 py-3 text-sm">
          <Info className="h-4 w-4 text-accent-dark" />
          <span className="flex-1">{isFarmer ? t('chat.enquiryPendingFarmer') : t('chat.enquiryPendingBuyer')}</span>
          {isFarmer && <>
            <button className="btn-primary btn-sm" onClick={() => chatService.setEnquiryStatus(conv.id, 'accepted')}><Check className="h-3.5 w-3.5" />{t('enquiries.accept')}</button>
            <button className="btn-danger btn-sm" onClick={() => chatService.setEnquiryStatus(conv.id, 'rejected')}><X className="h-3.5 w-3.5" />{t('enquiries.reject')}</button>
          </>}
        </div>
      )}
      {conv.enquiryStatus === 'rejected' && <div className="border-b border-red-100 bg-red-50 px-4 py-2.5 text-sm text-red-700">{t('chat.enquiryRejected')}</div>}

      {/* Messages */}
      <div className="flex-1 space-y-3 overflow-y-auto bg-canvas p-4">
        {conv.messages.map((m, i) => {
          const prev = conv.messages[i - 1];
          const showDate = !prev || prev.createdAt.slice(0, 10) !== m.createdAt.slice(0, 10);
          const mine = m.senderId === user.id;
          return (
            <div key={m.id}>
              {showDate && <p className="my-2 text-center text-[11px] font-medium text-ink/45">{formatDate(m.createdAt, lang)}</p>}
              {m.kind === 'system' ? (
                <p className="mx-auto w-fit rounded-full bg-brand-100 px-3 py-1 text-center text-xs font-medium text-brand-700"><CheckCircle2 className="mr-1 inline h-3.5 w-3.5" />{t(`chat.sys_${m.text}`)} · {formatTime(m.createdAt, lang)}</p>
              ) : m.kind === 'offer' && m.offer ? (
                <div className={`flex ${mine ? 'justify-end' : 'justify-start'}`}>
                  <div className={`w-72 max-w-[85%] overflow-hidden rounded-2xl border-2 bg-white shadow-card ${m.offer.status === 'accepted' ? 'border-brand' : m.offer.status === 'pending' ? 'border-accent' : 'border-gray-200'}`}>
                    <div className={`flex items-center justify-between px-3 py-2 text-xs font-semibold ${m.offer.status === 'accepted' ? 'bg-brand text-white' : 'bg-accent-light text-accent-dark'}`}>
                      <span className="flex items-center gap-1"><Handshake className="h-3.5 w-3.5" />{t('chat.offerBy', { name: nameOf(m.senderId) })}</span><span>{t(`offerStatus.${m.offer.status}`)}</span>
                    </div>
                    <dl className="grid grid-cols-3 gap-1 p-3 text-center text-xs">
                      <div><dt className="text-ink/55">{t('chat.price')}</dt><dd className="font-bold text-brand-700">{formatINR(m.offer.price, lang)}<span className="font-normal">/{unitLbl}</span></dd></div>
                      <div><dt className="text-ink/55">{t('chat.quantity')}</dt><dd className="font-bold">{formatNumber(m.offer.quantity, lang)} {unitLbl}</dd></div>
                      <div><dt className="text-ink/55">{t('chat.delivery')}</dt><dd className="font-bold">{formatDate(m.offer.deliveryDate, lang)}</dd></div>
                    </dl>
                    <p className="border-t border-brand-50 px-3 py-1.5 text-center text-xs">{t('chat.totalAmount')}: <b>{formatINR(m.offer.price * m.offer.quantity, lang)}</b></p>
                    {m.offer.status === 'pending' && !mine && !closed && conv.enquiryStatus !== 'pending' && (
                      <div className="grid grid-cols-3 gap-1 border-t border-brand-50 p-2">
                        <button className="btn-primary btn-sm" onClick={() => chatService.respondOffer(conv.id, m.offer!.id, user.id, true)}>{t('chat.acceptOffer')}</button>
                        <button className="btn-outline btn-sm" onClick={openOffer}>{t('chat.counter')}</button>
                        <button className="btn-danger btn-sm" onClick={() => chatService.respondOffer(conv.id, m.offer!.id, user.id, false)}>{t('chat.rejectOffer')}</button>
                      </div>
                    )}
                    <p className="px-3 pb-2 text-right text-[10px] text-ink/45">{formatTime(m.createdAt, lang)}</p>
                  </div>
                </div>
              ) : (
                <div className={`flex ${mine ? 'justify-end' : 'justify-start'}`}>
                  <div className={`max-w-[80%] rounded-2xl px-3.5 py-2 text-sm shadow-sm ${mine ? 'rounded-br-sm bg-brand text-white' : 'rounded-bl-sm bg-white text-ink'}`}>
                    <p className="whitespace-pre-wrap break-words">{m.text}</p>
                    <p className={`mt-0.5 text-right text-[10px] ${mine ? 'text-white/70' : 'text-ink/45'}`}>{formatTime(m.createdAt, lang)}</p>
                  </div>
                </div>
              )}
            </div>
          );
        })}
        <div ref={endRef} />
      </div>

      {/* Deal ready */}
      {conv.negotiationStatus === 'agreed' && agreed && (
        <div className="border-t border-brand-200 bg-brand-fresh p-4">
          <p className="text-sm font-semibold text-brand-700">{t('chat.dealReady')}</p>
          <div className="mt-2 grid grid-cols-2 gap-2 text-xs sm:grid-cols-4">
            <div><p className="text-ink/55">{t('chat.finalPrice')}</p><p className="font-bold">{formatINR(agreed.price, lang)}/{unitLbl}</p></div>
            <div><p className="text-ink/55">{t('chat.finalQty')}</p><p className="font-bold">{formatNumber(agreed.quantity, lang)} {unitLbl}</p></div>
            <div><p className="text-ink/55">{t('chat.deliveryDate')}</p><p className="font-bold">{formatDate(agreed.deliveryDate, lang)}</p></div>
            <div><p className="text-ink/55">{t('chat.totalAmount')}</p><p className="font-bold text-brand-700">{formatINR(agreed.price * agreed.quantity, lang)}</p></div>
          </div>
          <button onClick={confirm} className="btn-primary mt-3 w-full"><CheckCircle2 className="h-4 w-4" />{t('chat.confirmDeal')}</button>
        </div>
      )}
      {conv.negotiationStatus === 'dealConfirmed' && conv.orderId && (
        <div className="flex items-center justify-between gap-3 border-t border-brand-200 bg-brand-fresh px-4 py-3 text-sm">
          <span className="font-semibold text-brand-700"><CheckCircle2 className="mr-1 inline h-4 w-4" />{t('negotiationStatus.dealConfirmed')} · {conv.orderId}</span>
          <Link to={`/orders/${conv.orderId}`} className="btn-primary btn-sm"><Package className="h-3.5 w-3.5" />{t('chat.viewOrder')}</Link>
        </div>
      )}

      {/* Offer form */}
      {offerOpen && (
        <form onSubmit={sendOffer} className="animate-fadeUp border-t border-accent/40 bg-accent-light/60 p-4">
          <p className="mb-2 text-sm font-semibold text-accent-dark">{latest ? t('chat.counterOffer') : t('chat.makeOffer')}</p>
          <div className="grid gap-2 sm:grid-cols-3">
            <label className="text-xs">{t('product.offerPrice', { unit: unitLbl })}<input type="number" step="0.01" className="input mt-1" value={form.price} onChange={(e) => setForm({ ...form, price: e.target.value })} /></label>
            <label className="text-xs">{t('product.offerQty', { unit: unitLbl })}<input type="number" step="any" className="input mt-1" value={form.quantity} onChange={(e) => setForm({ ...form, quantity: e.target.value })} /></label>
            <label className="text-xs">{t('chat.deliveryDate')}<input type="date" min={todayISODate()} className="input mt-1" value={form.deliveryDate} onChange={(e) => setForm({ ...form, deliveryDate: e.target.value })} /></label>
          </div>
          {formErr && <p className="field-error">{formErr}</p>}
          <div className="mt-3 flex justify-end gap-2"><button type="button" className="btn-outline btn-sm" onClick={() => setOfferOpen(false)}>{t('common.cancel')}</button><button className="btn-accent btn-sm"><Send className="h-3.5 w-3.5" />{t('chat.sendOffer')}</button></div>
        </form>
      )}

      {/* Composer */}
      {conv.enquiryStatus !== 'rejected' && (
        <form onSubmit={send} className="flex items-center gap-2 border-t border-brand-100 p-3">
          {!closed && conv.enquiryStatus === 'accepted' && <button type="button" onClick={openOffer} className="btn-outline shrink-0 px-3" title={t('chat.makeOffer')}><Handshake className="h-4 w-4" /><span className="hidden sm:inline">{t('chat.makeOffer')}</span></button>}
          <input className="input flex-1" placeholder={t('chat.typeMessage')} value={text} onChange={(e) => setText(e.target.value)} aria-label={t('chat.typeMessage')} />
          <button className="btn-primary shrink-0 px-3" disabled={!text.trim()} aria-label={t('common.send')}><Send className="h-4 w-4" /></button>
        </form>
      )}
    </>
  );
}
