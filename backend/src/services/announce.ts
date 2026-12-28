import { itemsTitle, WORK_PROGRESS, isWorkStatus, type OrderStatus, type PushData } from '../contract/index.js';
import { prisma } from '../db/prisma.js';
import { afterResponse } from './afterResponse.js';
import { liveDressOrder } from '../realtime/live.js';
import { notify, type Recipient } from './notify.js';

/**
 * What each side hears about (in-app list + push), once the change is saved. Every message says what
 * happened and what to do next, in the same plain words as the snackbars. Nothing here is timed: each
 * one comes from someone's action.
 */

const rupees = (n: number) => `₹${n.toLocaleString('en-IN')}`;
const DAYS = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];
const MONTHS = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
/** "2026-12-27" → "Sat, 27 Dec" */
export function dayLabel(day: string): string {
  const d = new Date(`${day}T00:00:00Z`);
  if (Number.isNaN(d.getTime())) return day;
  return `${DAYS[d.getUTCDay()]}, ${d.getUTCDate()} ${MONTHS[d.getUTCMonth()]}`;
}
const firstName = (name: string | null | undefined) => name?.trim().split(/\s+/)[0] || 'A customer';

const data = (d: PushData): Record<string, string> => ({ kind: d.kind, ...(d.id ? { id: d.id } : {}) });
const customer = (id: string): Recipient => ({ type: 'customer', id });
const partner = (id: string): Recipient => ({ type: 'partner', id });

/** Every admin who can log in (the admin panel's bell). */
async function admins(): Promise<Recipient[]> {
  const rows = await prisma.adminUser.findMany({ where: { active: true }, select: { id: true } });
  return rows.map(r => ({ type: 'admin', id: r.id }));
}

/* ─── Tailoring orders ───────────────────────────────────────── */

type OrderBy = { type: string };

async function orderFacts(id: string) {
  return prisma.order.findUnique({
    where: { id },
    select: {
      id: true,
      visitDate: true,
      visitTime: true,
      advance: true,
      balance: true,
      partnerEarning: true,
      cancelReason: true,
      balanceMethod: true,
      customer: { select: { id: true, name: true } },
      boutique: { select: { name: true, partnerId: true } },
      items: { select: { name: true } },
    },
  });
}

/** A tailoring order moved to `next` (called inside the change; sent after the answer). */
export function announceOrder(orderId: string, next: OrderStatus, by: OrderBy) {
  afterResponse(async () => {
    const o = await orderFacts(orderId);
    if (!o) return;
    const title = itemsTitle(o.items) || 'Your order';
    const d = data({ kind: 'order', id: o.id });
    const toCustomer = (t: string, body: string) => notify(customer(o.customer.id), { title: t, body, data: d });
    const toPartner = (t: string, body: string) => notify(partner(o.boutique.partnerId), { title: t, body, data: d });
    const visit = `${dayLabel(o.visitDate)}, ${o.visitTime}`;

    switch (next) {
      case 'request':
        return toPartner(`New booking · #${o.id}`, `${firstName(o.customer.name)} · ${title} · visit ${visit}. Accept or decline it now.`);
      case 'accepted':
        return toCustomer(`${o.boutique.name} accepted your booking`, `#${o.id} · ${title} · they visit you ${visit}.`);
      case 'rejected':
        return toCustomer('Your booking wasn’t accepted', `#${o.id} · ${o.boutique.name}: ${o.cancelReason ?? 'they can’t take it'}. Please book another boutique.`);
      case 'awaitingPayment':
        return toCustomer('Measurements done · pay the advance', `#${o.id} · pay ${rupees(o.advance)} to start the stitching.`);
      case 'fabricCollected':
        return toPartner(`Advance paid · #${o.id}`, `${firstName(o.customer.name)} paid ${rupees(o.advance)} · you can start the work.`);
      case 'outForDelivery':
        return toCustomer(
          'Your order is on the way',
          o.balance > 0
            ? `#${o.id} · ${o.balanceMethod === 'cash' ? `pay ${rupees(o.balance)} in cash when it arrives` : `pay the balance ${rupees(o.balance)} in the app`}, then confirm you got it.`
            : `#${o.id} · confirm in the app once you get it.`,
        );
      case 'delivered':
        await toPartner(`Delivered · #${o.id}`, `${rupees(o.partnerEarning)} goes into your wallet.`);
        if (by.type !== 'customer') await toCustomer('Your order is delivered', `#${o.id} · ${title}. Thank you! Rate ${o.boutique.name} in the app.`);
        return;
      case 'cancelled':
        if (by.type !== 'customer') await toCustomer('Your order was cancelled', `#${o.id} · ${o.cancelReason ?? 'Cancelled by our team'}. Any money you paid is refunded.`);
        if (by.type !== 'partner') await toPartner(`Order cancelled · #${o.id}`, `${by.type === 'customer' ? `${firstName(o.customer.name)} cancelled it` : 'Our team cancelled it'}${o.cancelReason ? `: ${o.cancelReason}` : ''}.`);
        return;
      default:
        if (isWorkStatus(next)) {
          return next === 'ready'
            ? toCustomer('Your order is ready', `#${o.id} · ${title} · ${o.boutique.name} will send it to you soon.`)
            : toCustomer(WORK_PROGRESS[next].label, `#${o.id} · ${title} · ${o.boutique.name} is on it.`);
        }
    }
  });
}

/** The boutique started its trip to her, or reached her door (see modules/trips). */
export function announceTrip(orderId: string, kind: 'visit' | 'delivery', what: 'started' | 'reached') {
  afterResponse(async () => {
    const o = await orderFacts(orderId);
    if (!o) return;
    const d = data({ kind: 'order', id: o.id });
    const send = (title: string, body: string) => notify(customer(o.customer.id), { title, body, data: d });
    if (what === 'started') {
      return kind === 'visit'
        ? send(`${o.boutique.name} is on the way`, `#${o.id} · coming for your home visit. Follow them on the map in the app.`)
        : send(`${o.boutique.name} is bringing your order`, `#${o.id} · follow them on the map in the app.`);
    }
    return kind === 'visit'
      ? send(`${o.boutique.name} is at your door`, `#${o.id} · show your visit code in the app.`)
      : send(`${o.boutique.name} is at your door`, o.balance > 0 && o.balanceMethod !== 'cash' ? `#${o.id} · pay the balance ${rupees(o.balance)} in the app, then confirm you got it.` : `#${o.id} · confirm in the app once you get it.`);
  });
}

/** The home visit moved: the customer moved it (the boutique hears), or our team did (both hear). */
export function announceReschedule(orderId: string, by: 'customer' | 'admin') {
  afterResponse(async () => {
    const o = await orderFacts(orderId);
    if (!o) return;
    const body = `#${o.id} · the home visit is now ${dayLabel(o.visitDate)}, ${o.visitTime}.`;
    const d = data({ kind: 'order', id: o.id });
    const to = by === 'customer' ? [partner(o.boutique.partnerId)] : [customer(o.customer.id), partner(o.boutique.partnerId)];
    await notify(to, { title: 'Home visit moved', body, data: d });
  });
}

/* ─── The boutique: approval, free bookings, deposit ─────────── */

async function partnerOf(boutiqueId: string) {
  return prisma.boutique.findUnique({ where: { id: boutiqueId }, select: { name: true, partnerId: true, depositAmount: true, rejectReason: true } });
}

export type BoutiqueNews =
  | { type: 'approved' }
  | { type: 'rejected' }
  | { type: 'lastFreeBooking' }
  | { type: 'depositDue' }
  | { type: 'depositPaid'; amount: number }
  | { type: 'depositWaived' };

export function announceBoutique(boutiqueId: string, news: BoutiqueNews) {
  afterResponse(async () => {
    const b = await partnerOf(boutiqueId);
    if (!b) return;
    const d = data({ kind: 'boutique' });
    const send = (title: string, body: string) => notify(partner(b.partnerId), { title, body, data: d });
    switch (news.type) {
      case 'approved':
        return send(`${b.name} is live`, 'Customers can book you now. Go online to take orders.');
      case 'rejected':
        return send('Your boutique wasn’t approved', b.rejectReason ? `${b.rejectReason}. Please contact our team.` : 'Please contact our team.');
      case 'lastFreeBooking':
        return send('1 free booking left', `After it, pay the ${rupees(b.depositAmount)} security deposit to keep taking orders.`);
      case 'depositDue':
        return send('Security deposit due', `Pay ${rupees(b.depositAmount)} in the app to take new orders. Your current orders carry on as usual.`);
      case 'depositPaid':
        return send('Deposit received', `${rupees(news.amount)} security deposit paid · you can take new orders again.`);
      case 'depositWaived':
        return send('Deposit not needed', 'Our team waived your security deposit · you can take new orders.');
    }
  });
}

/** A new boutique sent its details: the admins check it. */
export function announceNewBoutique(boutiqueId: string) {
  afterResponse(async () => {
    const b = await prisma.boutique.findUnique({ where: { id: boutiqueId }, select: { name: true, area: true } });
    if (!b) return;
    await notify(await admins(), { title: 'New boutique to approve', body: `${b.name}, ${b.area} sent its details.`, data: data({ kind: 'boutique', id: boutiqueId }) });
  });
}

/* ─── Wallet ─────────────────────────────────────────────────── */

export function announceWithdrawal(withdrawalId: string, what: 'requested' | 'paid' | 'rejected') {
  afterResponse(async () => {
    const w = await prisma.withdrawal.findUnique({
      where: { id: withdrawalId },
      select: { id: true, amount: true, bankName: true, bankAccount: true, reference: true, rejectReason: true, boutique: { select: { name: true, partnerId: true } } },
    });
    if (!w) return;
    const d = data({ kind: 'wallet', id: w.id });
    const to = `${w.bankName.split(' ')[0]} ··${w.bankAccount.slice(-4)}`;
    if (what === 'requested') {
      return notify(await admins(), { title: 'Withdrawal to pay', body: `${w.boutique.name} asked for ${rupees(w.amount)} (${w.id}).`, data: d });
    }
    if (what === 'paid') return notify(partner(w.boutique.partnerId), { title: 'Withdrawal paid', body: `${rupees(w.amount)} sent to ${to}${w.reference ? ` · UTR ${w.reference}` : ''}.`, data: d });
    return notify(partner(w.boutique.partnerId), { title: 'Withdrawal not paid', body: `${rupees(w.amount)} is back in your wallet${w.rejectReason ? ` · ${w.rejectReason}` : ''}.`, data: d });
  });
}

/* ─── Ready-made dresses ─────────────────────────────────────── */

async function dressOrderFacts(id: string) {
  return prisma.dressOrder.findUnique({
    where: { id },
    select: {
      id: true,
      total: true,
      refunded: true,
      cancelReason: true,
      cancelledBy: true,
      customer: { select: { id: true, name: true } },
      lines: { select: { name: true, qty: true, vendorPrice: true, boutique: { select: { id: true, partnerId: true } } } },
    },
  });
}

export type DressOrderNews = 'placed' | 'soldOut' | 'packed' | 'shipped' | 'delivered' | 'cancelled';

export function announceDressOrder(orderId: string, news: DressOrderNews, by?: { type: string }) {
  // Open apps and the admin panel show it at once (also the steps nobody is told about).
  liveDressOrder(orderId);
  afterResponse(async () => {
    const o = await dressOrderFacts(orderId);
    if (!o) return;
    const d = data({ kind: 'dressOrder', id: o.id });
    const toCustomer = (title: string, body: string) => notify(customer(o.customer.id), { title, body, data: d });
    // Each boutique hears only about its own pieces.
    const byBoutique = new Map<string, { partnerId: string; names: string[]; earning: number }>();
    for (const l of o.lines) {
      const part = byBoutique.get(l.boutique.id) ?? { partnerId: l.boutique.partnerId, names: [], earning: 0 };
      part.names.push(l.qty > 1 ? `${l.name} × ${l.qty}` : l.name);
      part.earning += l.vendorPrice * l.qty;
      byBoutique.set(l.boutique.id, part);
    }
    const toBoutiques = async (title: string, body: (p: { names: string[]; earning: number }) => string) => {
      for (const p of byBoutique.values()) await notify(partner(p.partnerId), { title, body: body(p), data: d });
    };

    switch (news) {
      case 'placed':
        return toBoutiques(`New dress order · #${o.id}`, p => `${p.names.join(', ')} · pack it for delivery.`);
      case 'soldOut':
        return toCustomer('Sorry, a dress sold out', `#${o.id} · it sold out while you paid. Your ${rupees(o.total)} is being refunded.`);
      case 'packed':
        return toCustomer('Your order is packed', `#${o.id} · it will be on its way to you soon.`);
      case 'shipped':
        return toCustomer('Your order is on the way', `#${o.id} · it’s on its way to you.`);
      case 'delivered':
        await toCustomer('Your order is delivered', `#${o.id} · enjoy your new dress!`);
        return toBoutiques(`Delivered · #${o.id}`, p => `${rupees(p.earning)} goes into your wallet.`);
      case 'cancelled':
        if (by?.type !== 'customer') await toCustomer('Your order was cancelled', `#${o.id} · ${o.cancelReason ?? 'Cancelled by our team'}. Your money is refunded.`);
        return toBoutiques(`Dress order cancelled · #${o.id}`, p => `${p.names.join(', ')} · don’t pack it; the pieces are back on sale.`);
    }
  });
}

/** Our team approved or rejected a dress; or a new one waits for approval (admins). */
export function announceDress(dressId: string, news: 'approved' | 'rejected' | 'waiting') {
  afterResponse(async () => {
    const dress = await prisma.dress.findUnique({ where: { id: dressId }, select: { id: true, name: true, rejectReason: true, boutique: { select: { name: true, partnerId: true } } } });
    if (!dress) return;
    const d = data({ kind: 'dress', id: dress.id });
    if (news === 'waiting') return notify(await admins(), { title: 'Dress to approve', body: `${dress.boutique.name} added ${dress.name}.`, data: d });
    if (news === 'approved') return notify(partner(dress.boutique.partnerId), { title: 'Dress approved', body: `${dress.name} is in the shop now.`, data: d });
    return notify(partner(dress.boutique.partnerId), { title: 'Dress not approved', body: `${dress.name}${dress.rejectReason ? ` · ${dress.rejectReason}` : ''}. Edit it to send it again.`, data: d });
  });
}
