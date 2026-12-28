import type { ApiBoutique } from '../api';
import {
  APP_SETTINGS,
  CATALOG,
  DEPOSIT_METHOD_LABELS,
  RATE_CARDS,
  SERVICES,
  dressItemsTitle,
  dressPrice,
  type DressOrderStatus,
  type DressOrderView,
  type PartnerDressView,
  type Size,
  itemsTitle,
  quoteOrder,
  type AppSettings,
  type DeliveryAgentView,
  type DepositMethod,
  type DesignKind,
  type OrderStatus,
  type OrderView,
  type PaymentView,
  type WalletEntryKind,
  type WalletEntryView,
  type WalletSummary,
  type WithdrawalView,
  type BroadcastView,
  type NotificationView,
  type AppContent,
  type ContentSection,
  type CouponView,
  type ReviewView,
  DEFAULT_CONTENT,
  DEFAULT_COUPONS,
  istDate,
  weekStartIst,
  accessDiff,
  accessOf,
  type AdminAccess,
  DEFAULT_SEO_SETTINGS,
  defaultSeoPages,
  normalisePath,
  seoHead,
  type SeoConfig,
  type SeoRedirect,
} from '../contract';
import { seedOrders } from '../data/orders';
import { seedAgents, seedBoutiques, seedCustomers } from '../data/people';
import type { AdminRole } from '../types/models';

/**
 * An in-memory copy of the Phase 1 and 2 APIs for the tests (same routes, shapes and messages as backend/),
 * so the admin panel is tested end to end without a server. `fetch` is replaced in setup.ts.
 */
type Service = { id: string; name: string; image: string | null; active: boolean; subServices: { id: string; name: string; image?: string | null }[]; designLevels: { id: string; name: string; description: string; kind: DesignKind }[] };
/** `stored`: what a super admin set on top of the role's template (the server's `admin_users.access`). */
type Admin = { id: string; name: string; email: string; role: AdminRole; active: boolean; lastActive: string; stored?: Partial<AdminAccess> | null };

/** An admin as the API answers: what they have now, and whether it was set by hand. */
const adminView = ({ stored, ...a }: Admin) => ({ ...a, access: accessOf(a.role, stored), customAccess: accessDiff(a.role, accessOf(a.role, stored)) !== null });
type Address = { id: string; label: 'Home' | 'Work' | 'Other'; flat: string | null; line1: string; area: string; city: string; pincode: string; isDefault: boolean };
type Customer = {
  id: string;
  phone: string;
  name: string | null;
  email: string | null;
  area: string | null;
  city: string | null;
  referralCode: string | null;
  rewardsBalance: number;
  joinedOn: string;
  status: 'active' | 'blocked';
  lastLoginAt: string | null;
  addresses: Address[];
};
type Activity = { id: string; actorName: string; action: string; summary: string; entityType: string | null; entityId: string | null; createdAt: string };

const ROLE_LABEL: Record<AdminRole, string> = { superAdmin: 'Super admin', manager: 'Manager', support: 'Support' };

let settings: AppSettings;
let services: Service[];
let admins: Admin[];
let activity: Activity[];
let customers: Customer[];
let boutiques: ApiBoutique[];
let orders: OrderView[];
let agents: DeliveryAgentView[];
let withdrawals: WithdrawalView[];
let entries: Array<WalletEntryView & { boutiqueId: string }>;
type FakeDress = PartnerDressView & { approval: 'pending' | 'approved' | 'rejected' };
let dresses: FakeDress[];
let dressOrders: DressOrderView[];
let inbox: NotificationView[];
let broadcasts: BroadcastView[];
let coupons: CouponView[];
let content: AppContent;
let reviews: ReviewView[];
let seq = 0;
let seo: SeoConfig;
let redirects: SeoRedirect[];
/** Admin → SEO text per boutique / dress id. */
let seoText: Record<string, { seoTitle: string | null; seoDescription: string | null; noindex: boolean }>;

const COVER: Record<string, string> = {
  'sri-vani': 'asset:cover/sri-vani',
  'ritu-designer-studio': 'asset:cover/ritu-designer-studio',
  'manju-fashion-hub': 'asset:cover/manju-fashion-hub',
  'trendy-stitches': 'asset:cover/trendy-stitches',
  'elegant-trends': 'asset:cover/elegant-trends',
  'navya-stitch-studio': 'asset:cover/trendy-stitches',
};
/** The sample orders as the admin API sends them (backend/prisma/seed-orders.ts mirrors the same ones). */
const apiOrders = (): OrderView[] =>
  [...seedOrders]
    .sort((a, b) => b.createdOn.localeCompare(a.createdOn))
    .map(o => {
      const stitching = o.items.reduce((t, i) => t + i.price, 0);
      const q = quoteOrder({ stitching, fastrack: o.fastrack, couponDiscount: o.coupon?.amount ?? 0 }, settings);
      const ci = seedCustomers.findIndex(c => c.id === o.customerId);
      const cust = seedCustomers[ci];
      const b = seedBoutiques.find(x => x.id === o.boutiqueId)!;
      const agent = seedAgents.find(a => a.id === o.deliveryAgentId);
      const measured = !['request', 'accepted', 'rejected', 'cancelled'].includes(o.status);
      return {
        id: o.id,
        status: o.status,
        customer: { id: ci >= 0 ? `cus${ci + 1}` : o.customerId, name: o.customerName, area: cust?.area ?? null, phone: cust?.phone },
        boutique: { id: b.id, name: b.name, area: b.area, ownerName: b.owner, ownerAvatar: null, phone: b.phone, image: null },
        items: o.items.map((it, i) => ({
          id: `${o.id}-${i}`, itemId: it.itemId, serviceId: it.itemId, name: it.name, person: it.person, designLevelId: it.designId ?? 'basic',
          designName: it.designName ?? 'Basic Design', designKind: 'included' as const, price: it.price, itemPrice: it.price, designCharge: 0, awaitingQuote: false,
        })),
        title: itemsTitle(o.items),
        fastrack: o.fastrack,
        coupon: o.coupon ?? null,
        visit: { date: o.visit.date, time: o.visit.time, address: o.visit.address, code: o.visit.code },
        referencePhoto: null,
        notes: null,
        bill: { stitching, homeVisit: q.homeVisit, fastrack: q.fastrack, visitWaiver: q.visitWaiver, discount: q.discount, rewards: q.rewards, customerTotal: q.customerTotal, advance: q.advance, balance: q.balance, final: measured },
        earning: { bookingNo: null, commissionPct: settings.commissionPct, commission: q.commission, partnerEarning: q.partnerEarning, freeBooking: false },
        measurements: o.measurements ?? null,
        fabricNote: null,
        advancePayment: o.advancePaidOn ? { paidAt: new Date(o.advancePaidOn).toISOString(), method: o.advanceMethod ?? 'UPI' } : null,
        balancePayment: o.balance ? { method: o.balance.method, paidAt: o.balance.paidOn ? new Date(o.balance.paidOn).toISOString() : null } : null,
        delivery: agent ? { by: 'agent' as const, agent: { ...agent }, at: new Date(o.createdOn).toISOString() } : null,
        rating: o.rating ?? null,
        review: null,
        cancelReason: o.cancelReason ?? null,
        cancelledBy: o.status === 'cancelled' ? ('customer' as const) : null,
        refunded: o.refunded ?? 0,
        createdAt: new Date(o.createdOn).toISOString(),
        deliveredAt: o.deliveredOn ? new Date(o.deliveredOn).toISOString() : null,
        timeline: [{ status: 'request' as OrderStatus, at: new Date(o.createdOn).toISOString(), by: 'customer' as const, note: null }],
        payments: [
          ...(o.advancePaidOn ? [seedPayment(o.id, 'advance', q.advance, o.advanceMethod ?? 'UPI', new Date(o.advancePaidOn).toISOString(), false)] : []),
          ...(o.balance?.paidOn ? [seedPayment(o.id, 'balance', q.balance, o.balance.method === 'cash' ? 'Cash' : 'UPI', new Date(o.balance.paidOn).toISOString(), o.balance.method === 'cash')] : []),
        ],
      };
    });

/** A paid test payment, like the backend seed's. */
const seedPayment = (orderId: string, part: 'advance' | 'balance' | 'dress', amount: number, method: string, at: string, cash: boolean): PaymentView => ({
  id: `pay-${orderId}-${part}`,
  orderId: part === 'dress' ? null : orderId,
  dressOrderId: part === 'dress' ? orderId : null,
  part,
  amount,
  gateway: cash ? 'cash' : 'test',
  status: 'paid',
  method,
  gatewayPaymentId: cash ? null : `pay_test_seed${orderId.toLowerCase()}`,
  failureReason: null,
  refunded: 0,
  createdAt: at,
  paidAt: at,
  refunds: [],
});

/** Gives back `amount` of a payment (test payments are refunded at once). */
function refundOf(o: { refunded: number }, p: PaymentView, amount: number, reason: string) {
  p.refunded += amount;
  o.refunded += amount;
  const at = new Date().toISOString();
  p.refunds.push({ id: `rf-${++seq}`, amount, status: 'processed', reason, failureReason: null, createdAt: at, processedAt: at });
}

const DEPOSIT: Record<string, ApiBoutique['deposit']['status']> = { 'trendy-stitches': 'due', 'lakshmi-tailors': 'waived' };

/** The sample boutiques as the API sends them (backend/prisma/seed-boutiques.ts). */
const apiBoutiques = (): ApiBoutique[] =>
  seedBoutiques.map((b, i) => {
    const approved = b.status === 'approved';
    const card = RATE_CARDS[b.id] ?? RATE_CARDS['sri-vani']!;
    const status = DEPOSIT[b.id] ?? 'paid';
    return {
      id: b.id,
      code: `TLR${2456 + i * 15}`,
      name: b.name,
      tagline: null,
      ownerName: b.owner,
      ownerAvatar: null,
      phone: b.phone,
      email: b.email ?? null,
      address: b.address,
      area: b.area,
      city: 'Hyderabad',
      pincode: null,
      since: b.since,
      about: null,
      tags: [],
      styles: Object.keys(card.prices),
      status: b.status,
      rejectReason: null,
      online: approved,
      rating: b.rating,
      reviewsCount: b.reviews,
      ordersDone: b.ordersDone,
      onTimePct: null,
      priceFrom: Math.min(...Object.values(card.prices)),
      sameDayVisit: true,
      fastrack: false,
      offer: null,
      deliveryDays: { min: 3, max: 4 },
      timings: { opensAt: '10:00 AM', closesAt: '8:00 PM', closedOn: [] },
      image: COVER[b.id] ?? 'asset:cover/shop-inside',
      dressCommissionPct: null,
      rateCard: structuredClone(card),
      gallery: Array.from({ length: b.galleryCount }, (_, j) => ({ id: `${b.id}-p${j + 1}`, url: 'asset:gallery/shopInside', caption: j ? '' : 'Inside the boutique' })),
      bookingsDone: approved ? b.ordersDone : 0,
      freeBookingsLeft: 0,
      deposit: approved
        ? { amount: 2000, status, paidOn: status === 'paid' ? '2025-07-01T05:30:00.000Z' : null, method: status === 'paid' ? 'bank' : null, note: null }
        : { amount: 0, status: 'notDue', paidOn: null, method: null, note: null },
      joinedOn: new Date(b.joinedOn).toISOString(),
      approvedAt: approved ? new Date(b.joinedOn).toISOString() : null,
      lastLoginAt: null,
      walletBalance: 0,
      bank: approved && b.bank.account ? { holder: b.owner, name: b.bank.name, account: b.bank.account, ifsc: b.bank.ifsc } : null,
    };
  });

/* ─── Wallets (Phase 6): every change goes through moveWallet, like backend/src/modules/wallet ─── */

const OPENING: Record<string, number> = { 'sri-vani': 11840, 'ritu-designer-studio': 8650, 'manju-fashion-hub': 5400 };

function moveWallet(b: ApiBoutique, kind: WalletEntryKind, amount: number, extra: Partial<Pick<WalletEntryView, 'order' | 'withdrawal' | 'note' | 'createdAt'>> = {}) {
  b.walletBalance += amount;
  entries.unshift({ id: `we-${++seq}`, boutiqueId: b.id, kind, amount, balanceAfter: b.walletBalance, order: null, withdrawal: null, note: null, createdAt: new Date().toISOString(), ...extra });
}

const withdrawalRef = (w: WithdrawalView) => ({ id: w.id, status: w.status, reference: w.reference, rejectReason: w.rejectReason });

function seedWallets() {
  withdrawals = [];
  entries = [];
  for (const [id, amount] of Object.entries(OPENING)) moveWallet(boutiques.find(b => b.id === id)!, 'adjustment', amount, { note: 'Opening balance (sample data)' });
  const ask = (id: string, boutiqueId: string, amount: number, paid: string | null) => {
    const b = boutiques.find(x => x.id === boutiqueId)!;
    const w: WithdrawalView = { id, boutique: { id: b.id, name: b.name }, amount, status: paid ? 'paid' : 'requested', bank: b.bank!, reference: paid, rejectReason: null, requestedAt: new Date().toISOString(), settledAt: paid ? new Date().toISOString() : null };
    withdrawals.unshift(w);
    moveWallet(b, 'withdrawal', -amount, { withdrawal: withdrawalRef(w) });
  };
  ask('WD1001', 'manju-fashion-hub', 3000, 'UTR4417880021');
  ask('WD1002', 'sri-vani', 2500, null);
  ask('WD1003', 'ritu-designer-studio', 4000, null);
}

/** What a delivered order adds (a cash balance is already with the boutique). */
function creditDelivery(o: OrderView) {
  const b = boutiques.find(x => x.id === o.boutique.id);
  if (!b || !o.earning || entries.some(e => e.order?.id === o.id)) return;
  const cashKept = o.balancePayment?.method === 'cash' ? o.bill.balance : 0;
  moveWallet(b, 'earning', o.earning.partnerEarning - cashKept, {
    order: { id: o.id, title: itemsTitle(o.items), customer: o.customer.name, orderValue: o.earning.partnerEarning + o.earning.commission, commission: o.earning.commission, cashKept },
  });
}

const thisWeek = (boutiqueId: string) => {
  const from = weekStartIst(new Date()).toISOString();
  return withdrawals.filter(w => w.boutique.id === boutiqueId && w.status !== 'rejected' && w.requestedAt >= from);
};
const nextMonday = () => istDate(new Date(weekStartIst(new Date()).getTime() + 7 * 86_400_000));

function walletSummaryOf(b: ApiBoutique): WalletSummary {
  const delivered = orders.filter(o => o.boutique.id === b.id && o.status === 'delivered' && o.earning);
  const sum = (rows: OrderView[]) => ({ earnings: rows.reduce((t, o) => t + o.earning!.partnerEarning, 0), commission: rows.reduce((t, o) => t + o.earning!.commission, 0), orders: rows.length });
  const today = istDate(new Date());
  const month = today.slice(0, 7);
  const day = (o: OrderView) => istDate(new Date(o.deliveredAt ?? o.createdAt));
  const months = Array.from({ length: 6 }, (_, i) => {
    const d = new Date(`${month}-01T00:00:00Z`);
    d.setUTCMonth(d.getUTCMonth() - 5 + i);
    const key = d.toISOString().slice(0, 7);
    return { month: key, ...sum(delivered.filter(o => day(o).startsWith(key))) };
  });
  const t = sum(delivered.filter(o => day(o) === today));
  return {
    balance: b.walletBalance,
    withdrawalsThisWeek: thisWeek(b.id).length,
    withdrawalsPerWeek: settings.withdrawalsPerWeek,
    resetsOn: nextMonday(),
    processing: withdrawals.filter(w => w.boutique.id === b.id && w.status === 'requested').reduce((n, w) => n + w.amount, 0),
    bank: b.bank,
    today: { earnings: t.earnings, orders: t.orders },
    month: sum(delivered.filter(o => day(o).startsWith(month))),
    months,
  };
}

const WITHDRAWAL_ORDER = { requested: 0, paid: 1, rejected: 2 } as const;

function walletRoute(method: string, path: string, q: URLSearchParams, body: Record<string, unknown>): Response | null {
  if (path === '/admin/money/summary' && method === 'GET') {
    const delivered = orders.filter(o => o.status === 'delivered' && o.earning);
    const toPay = withdrawals.filter(w => w.status === 'requested');
    const paid = withdrawals.filter(w => w.status === 'paid');
    return ok({
      commission: delivered.reduce((t, o) => t + o.earning!.commission, 0),
      deliveredOrders: delivered.length,
      partnerEarnings: delivered.reduce((t, o) => t + o.earning!.partnerEarning, 0),
      freeBookingOrders: delivered.filter(o => o.earning!.freeBooking).length,
      wallets: boutiques.reduce((t, b) => t + Math.max(0, b.walletBalance), 0),
      owedByBoutiques: boutiques.reduce((t, b) => t + Math.max(0, -b.walletBalance), 0),
      withdrawalsToPay: toPay.reduce((t, w) => t + w.amount, 0),
      withdrawalsToPayCount: toPay.length,
      paidOut: paid.reduce((t, w) => t + w.amount, 0),
      paidOutCount: paid.length,
      ...dressMoney(),
    });
  }
  if (path === '/admin/money/commission' && method === 'GET') {
    const rows = orders
      .filter(o => o.status === 'delivered' && o.earning && (!q.get('boutiqueId') || o.boutique.id === q.get('boutiqueId')))
      .map(o => ({
        orderId: o.id,
        deliveredAt: o.deliveredAt,
        boutique: { id: o.boutique.id, name: o.boutique.name },
        customer: { id: o.customer.id, name: o.customer.name },
        bookingNo: o.earning!.bookingNo,
        freeBooking: o.earning!.freeBooking,
        orderValue: o.earning!.partnerEarning + o.earning!.commission,
        commissionPct: o.earning!.commissionPct,
        commission: o.earning!.commission,
        partnerEarning: o.earning!.partnerEarning,
        balanceMethod: o.balancePayment?.method ?? null,
        walletCredit: o.earning!.partnerEarning - (o.balancePayment?.method === 'cash' ? o.bill.balance : 0),
      }));
    return pageOf(rows, q);
  }
  if (path === '/admin/withdrawals' && method === 'GET') {
    const search = (q.get('search') ?? '').toLowerCase();
    const rows = withdrawals
      .filter(
        w =>
          (!q.get('status') || w.status === q.get('status')) &&
          (!q.get('boutiqueId') || w.boutique.id === q.get('boutiqueId')) &&
          (!search || [w.id, w.boutique.name, w.reference ?? ''].some(v => v.toLowerCase().includes(search))),
      )
      .sort((a, b) => WITHDRAWAL_ORDER[a.status] - WITHDRAWAL_ORDER[b.status] || b.requestedAt.localeCompare(a.requestedAt));
    return pageOf(rows, q);
  }
  const wm = path.match(/^\/admin\/withdrawals\/([^/]+)\/(pay|reject)$/);
  if (wm && method === 'POST') {
    const w = withdrawals.find(x => x.id === decodeURIComponent(wm[1]!));
    if (!w) return fail(404, 'We couldn’t find this withdrawal.', 'not_found');
    if (w.status !== 'requested') return fail(409, 'This withdrawal is already paid or rejected.', 'withdrawal_settled');
    const b = boutiques.find(x => x.id === w.boutique.id)!;
    w.settledAt = new Date().toISOString();
    const entry = entries.find(e => e.withdrawal?.id === w.id && e.kind === 'withdrawal');
    if (wm[2] === 'pay') {
      const reference = String(body.reference ?? '').trim();
      if (reference.length < 6) return fail(422, 'Please check the highlighted details and try again.', 'validation_failed', { reference: 'Enter the bank reference (UTR) of the transfer.' });
      Object.assign(w, { status: 'paid', reference });
      if (entry) entry.withdrawal = withdrawalRef(w);
      log(`Paid ${w.id} (${rupees(w.amount)}) to ${b.name}`, 'withdrawal.pay');
      return ok(w, `${w.id} paid · ${rupees(w.amount)} sent to ${b.name}.`);
    }
    Object.assign(w, { status: 'rejected', rejectReason: String(body.reason) });
    if (entry) entry.withdrawal = withdrawalRef(w);
    moveWallet(b, 'withdrawalReturned', w.amount, { withdrawal: withdrawalRef(w) });
    log(`Rejected ${w.id} for ${b.name}`, 'withdrawal.reject');
    return ok(w, `${w.id} rejected · ${rupees(w.amount)} is back in the boutique’s wallet.`);
  }
  if (path === '/admin/wallets' && method === 'GET') {
    const search = (q.get('search') ?? '').toLowerCase();
    const balance = q.get('balance');
    const rows = boutiques
      .filter(b => b.status === 'approved' || b.walletBalance !== 0)
      .filter(b => (!search || [b.name, b.ownerName, b.area].some(v => v.toLowerCase().includes(search))) && (!balance || (balance === 'owed' ? b.walletBalance > 0 : balance === 'negative' ? b.walletBalance < 0 : b.walletBalance === 0)))
      .sort((a, b) => b.walletBalance - a.walletBalance)
      .map(b => ({ boutique: { id: b.id, name: b.name, ownerName: b.ownerName, area: b.area }, balance: b.walletBalance, withdrawalsThisWeek: thisWeek(b.id).length, processing: walletSummaryOf(b).processing, bank: b.bank }));
    return pageOf(rows, q);
  }
  const bm = path.match(/^\/admin\/wallets\/([^/]+)(?:\/(entries|adjust))?$/);
  if (bm) {
    const b = boutiques.find(x => x.id === decodeURIComponent(bm[1]!));
    if (!b) return fail(404, 'We couldn’t find this boutique. It may not be live right now.', 'not_found');
    if (!bm[2] && method === 'GET') return ok(walletSummaryOf(b));
    if (bm[2] === 'entries' && method === 'GET') {
      const rows = entries.filter(e => e.boutiqueId === b.id && (!q.get('kind') || e.kind === q.get('kind'))).map(({ boutiqueId: _b, ...e }) => e);
      return pageOf(rows, q);
    }
    if (bm[2] === 'adjust' && method === 'POST') {
      const amount = Number(body.amount);
      if (!amount) return fail(422, 'Please check the highlighted details and try again.', 'validation_failed', { amount: 'Enter the amount to add (or a minus amount to take off).' });
      moveWallet(b, 'adjustment', amount, { note: String(body.note) });
      log(`Adjusted ${b.name}’s wallet by ${rupees(amount)}`, 'wallet.adjust');
      const bal = b.walletBalance;
      return ok(walletSummaryOf(b), `${b.name}’s wallet ${amount >= 0 ? `+${rupees(amount)}` : `−${rupees(-amount)}`} · balance ${bal < 0 ? `−${rupees(-bal)}` : rupees(bal)}.`);
    }
  }
  return null;
}

export function resetFakeApi() {
  fakeGoogle.routeCalls = 0;
  settings = structuredClone(APP_SETTINGS);
  services = SERVICES.map(s => ({ ...structuredClone(s), image: null }));
  admins = [
    { id: 'ad-1', name: 'Admin', email: 'admin@mystyleboutique.in', role: 'superAdmin', active: true, lastActive: '2026-12-24T11:00:00.000Z' },
    { id: 'ad-2', name: 'Operations Manager', email: 'ops@mystyleboutique.in', role: 'manager', active: true, lastActive: '2026-12-24T09:30:00.000Z' },
    { id: 'ad-3', name: 'Support Desk', email: 'support@mystyleboutique.in', role: 'support', active: true, lastActive: '2026-12-23T20:10:00.000Z' },
  ];
  // The same people as the sample data (real ids, like the API's).
  customers = seedCustomers
    .map((c, i): Customer => ({
      id: `cus${i + 1}`,
      phone: c.phone,
      name: c.name,
      email: c.email ?? null,
      area: c.area,
      city: c.city,
      referralCode: c.referralCode,
      rewardsBalance: c.rewardsBalance,
      joinedOn: new Date(c.joinedOn).toISOString(),
      status: c.status === 'blocked' ? 'blocked' : 'active',
      lastLoginAt: null,
      addresses: c.addresses.map((a, j) => ({ id: `${i}-${a.id}`, label: a.label, flat: null, line1: a.line, area: a.area, city: a.city, pincode: a.pincode, isDefault: j === 0 })),
    }))
    .sort((a, b) => b.joinedOn.localeCompare(a.joinedOn));
  boutiques = apiBoutiques();
  agents = seedAgents.map(a => ({ ...a }));
  orders = apiOrders();
  seedWallets();
  seedDresses();
  inbox = [
    { id: 'nt-2', title: 'Withdrawal to pay', body: 'Sri Vani Boutique asked for ₹4,000 (WD1003).', data: { kind: 'wallet', id: 'WD1003' }, readAt: null, createdAt: '2026-12-24T10:00:00.000Z' },
    { id: 'nt-1', title: 'New boutique to approve', body: 'Kavya Couture, Kondapur sent its details.', data: { kind: 'boutique', id: 'kavya-couture' }, readAt: '2026-12-23T10:00:00.000Z', createdAt: '2026-12-23T09:00:00.000Z' },
  ];
  broadcasts = [{ id: 'bc-1', audience: 'everyone', title: 'Welcome to My Style Boutique', body: 'Tailors at your doorstep and ready-made dresses from boutiques near you.', reach: 18, sentBy: 'Admin', sentAt: '2026-11-01T03:30:00.000Z' }];
  coupons = [
    ...DEFAULT_COUPONS.map((c, i) => ({ ...structuredClone(c), active: true, uses: [412, 96, 58, 31][i] ?? 0, createdAt: '2026-10-01T00:00:00.000Z' })),
    { code: 'DIWALI200', title: '₹200 off', description: 'Diwali offer', flat: 200, minOrder: 1500, active: false, uses: 233, validTill: '2026-11-15', createdAt: '2026-10-01T00:00:00.000Z' },
  ];
  content = structuredClone(DEFAULT_CONTENT);
  seo = { settings: structuredClone(DEFAULT_SEO_SETTINGS), pages: defaultSeoPages() };
  redirects = [{ id: 'rd-1', from: '/sri-vani-boutique', to: '/boutiques/sri-vani', permanent: true, hits: 42, createdAt: '2026-12-01T10:00:00.000Z' }];
  seoText = {};
  reviews = [
    { orderId: 'MB1011', boutique: { id: 'sri-vani', name: 'Sri Vani Boutique' }, customerName: 'Sneha Reddy', rating: 5, text: 'Beautiful gown, loved the finishing!', title: 'Gown', hidden: false, createdAt: '2026-12-13T13:30:00.000Z' },
    { orderId: 'MB0987', boutique: { id: 'ritu-designer-studio', name: 'Ritu Designer Studio' }, customerName: 'Priya Sharma', rating: 5, text: 'Perfect fitting. Will book again!', title: 'Blouse', hidden: false, createdAt: '2026-11-18T12:30:00.000Z' },
    { orderId: 'MB0990', boutique: { id: 'trendy-stitches', name: 'Trendy Stitches' }, customerName: 'Swathi G', rating: 2, text: 'Call me on 98xxxxxx for cheaper stitching outside the app.', title: 'Kurti', hidden: true, createdAt: '2026-11-20T04:30:00.000Z' },
  ];
  activity = [{ id: 'act-1', actorName: 'Admin', action: 'settings.update', summary: 'Tailoring commission 12% → 15%', entityType: 'settings', entityId: 'platform', createdAt: '2026-12-20T10:00:00.000Z' }];
}

/** A test can make the next calls fail like a server that's down. */
/** `signedInAs`: which sample admin /auth/me answers with (a test may log in as the manager or support). */
export const fakeApiState = { down: false, signedInAs: 'ad-1', calls: [] as string[] };

/** A sample admin's access, as a super admin set it (tests: log in as them with fakeApiState.signedInAs). */
export function setFakeAccess(adminId: string, stored: Partial<AdminAccess> | null) {
  const a = admins.find(x => x.id === adminId);
  if (a) a.stored = stored;
}
export const fakeAdmin = (id: string) => admins.find(x => x.id === id);

/** What the boutique's phone and the server did to an order (a trip starting…), for tests. */
export function patchFakeOrder(id: string, patch: Partial<OrderView>) {
  const o = orders.find(x => x.id === id);
  if (o) Object.assign(o, patch);
  return o;
}

/** Google's Routes API calls (the live trip map), counted: nothing may be asked on a timer. */
export const fakeGoogle = { routeCalls: 0 };
const gJson = (body: unknown) => new Response(JSON.stringify(body), { status: 200, headers: { 'Content-Type': 'application/json' } });
/** Google's encoded polyline for points (the format the Routes API answers with). */
/* eslint-disable no-bitwise -- the polyline format is bit-packed */
function encodePolyline(points: Array<[number, number]>): string {
  let out = '';
  let prev = [0, 0];
  const one = (v: number) => {
    let n = v < 0 ? ~(v << 1) : v << 1;
    while (n >= 0x20) {
      out += String.fromCharCode((0x20 | (n & 0x1f)) + 63);
      n >>= 5;
    }
    out += String.fromCharCode(n + 63);
  };
  for (const [lat, lng] of points) {
    const p = [Math.round(lat * 1e5), Math.round(lng * 1e5)];
    one(p[0]! - prev[0]!);
    one(p[1]! - prev[1]!);
    prev = p;
  }
  return out;
}
/* eslint-enable no-bitwise */

/** Google's Routes API (the live trip map): a straight road from the origin to the door, 1 minute per 300 m. */
function googleRoute(body: Record<string, unknown>): Response {
  fakeGoogle.routeCalls += 1;
  const at = (w: unknown) => (w as { location: { latLng: { latitude: number; longitude: number } } }).location.latLng;
  const a = at(body.origin);
  const b = at(body.destination);
  const mid: [number, number] = [(a.latitude + b.latitude) / 2, (a.longitude + b.longitude) / 2];
  const metres = Math.hypot((b.latitude - a.latitude) * 111320, (b.longitude - a.longitude) * 111320 * Math.cos((a.latitude * Math.PI) / 180));
  const encodedPolyline = encodePolyline([[a.latitude, a.longitude], mid, [b.latitude, b.longitude]]);
  return gJson({ routes: [{ polyline: { encodedPolyline }, duration: `${Math.round(metres / 5)}s` }] });
}


/** The boutique accepted a request in its app (not through the panel). */
export function acceptElsewhere(id: string) {
  const o = orders.find(x => x.id === id);
  if (o) o.status = 'accepted';
}

/** A test changes a setting as if the admin had saved it earlier. */
export function setFakeSettings(patch: Partial<AppSettings>) {
  settings = { ...settings, ...patch };
}

const json = (status: number, body: unknown) => new Response(JSON.stringify(body), { status, headers: { 'content-type': 'application/json' } });
const ok = (data: unknown, message?: string) => json(200, message ? { data, message } : { data });
const fail = (status: number, message: string, code: string, fields?: Record<string, string>) => json(status, { message, code, ...(fields ? { fields } : {}) });
const log = (summary: string, action = 'change') => activity.unshift({ id: `act-${++seq + 100}`, actorName: 'Admin', action, summary, entityType: null, entityId: null, createdAt: new Date().toISOString() });
const slug = (s: string) => s.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '') || 'item';
const freeId = (name: string) => {
  const taken = new Set(services.flatMap(s => [s.id, ...s.subServices.map(t => t.id)]));
  const base = slug(name);
  if (!taken.has(base)) return base;
  let n = 2;
  while (taken.has(`${base}-${n}`)) n++;
  return `${base}-${n}`;
};
const pageOf = <T,>(rows: T[], q: URLSearchParams) => {
  const page = Number(q.get('page') ?? 1);
  const limit = Number(q.get('limit') ?? 15);
  return json(200, { data: rows.slice((page - 1) * limit, page * limit), meta: { page, limit, total: rows.length, totalPages: Math.max(1, Math.ceil(rows.length / limit)) } });
};

function route(method: string, path: string, q: URLSearchParams, body: Record<string, unknown>): Response {
  const me = { type: 'admin', ...adminView(admins.find(a => a.id === fakeApiState.signedInAs) ?? admins[0]!) };
  const tokens = { accessToken: 'test-access', refreshToken: 'test-refresh-token-0000000000', expiresIn: 900, refreshExpiresAt: '2027-01-24T00:00:00.000Z' };

  if (method === 'POST' && path === '/auth/admin/login') {
    const a = admins.find(x => x.email === body.email);
    if (!a || String(body.password ?? '').length < 6) return fail(401, 'Email or password is wrong.', 'wrong_login');
    if (!a.active) return fail(403, 'This admin account is turned off. Ask a super admin.', 'admin_inactive');
    return ok({ ...tokens, account: { type: 'admin', ...adminView(a) } });
  }
  if (method === 'POST' && path === '/auth/refresh') return ok(tokens);
  if (method === 'POST' && path === '/auth/logout') return ok(null, 'You’ve been logged out.');
  if (method === 'GET' && path === '/auth/me') return ok(me);

  /* Notifications (Phase 8) */
  if (method === 'GET' && path === '/notifications') return pageOf(inbox, q);
  if (method === 'GET' && path === '/notifications/unread-count') return ok({ unread: inbox.filter(n => !n.readAt).length });
  if (method === 'POST' && path === '/notifications/read-all') {
    inbox.forEach(n => (n.readAt ??= new Date().toISOString()));
    return ok(null, 'All notifications marked as read.');
  }
  const readMatch = /^\/notifications\/([^/]+)\/read$/.exec(path);
  if (method === 'POST' && readMatch) {
    const n = inbox.find(x => x.id === readMatch[1]);
    if (n) n.readAt ??= new Date().toISOString();
    return ok(null, 'Marked as read.');
  }
  const activeCustomers = customers.filter(c => c.status === 'active').length;
  const liveBoutiques = boutiques.filter(b => b.status === 'approved').length;
  const reach = { customers: activeCustomers, boutiques: liveBoutiques, everyone: activeCustomers + liveBoutiques };
  if (method === 'GET' && path === '/admin/broadcasts/reach') return ok(reach);
  if (method === 'GET' && path === '/admin/broadcasts') {
    const search = (q.get('search') ?? '').toLowerCase();
    const audience = q.get('audience');
    return pageOf(broadcasts.filter(b => (!audience || b.audience === audience) && (!search || `${b.title} ${b.body}`.toLowerCase().includes(search))), q);
  }
  if (method === 'POST' && path === '/admin/broadcasts') {
    const title = String(body.title ?? '').trim();
    const text = String(body.body ?? '').trim();
    if (title.length < 3) return fail(422, 'Please check the highlighted details and try again.', 'validation_failed', { title: 'Enter a title (3–60 letters).' });
    if (text.length < 5) return fail(422, 'Please check the highlighted details and try again.', 'validation_failed', { body: 'Enter the message (5–200 letters).' });
    const n = reach[body.audience as keyof typeof reach];
    const b: BroadcastView = { id: `bc-${++seq}`, audience: body.audience as BroadcastView['audience'], title, body: text, reach: n, sentBy: 'Admin', sentAt: new Date().toISOString() };
    broadcasts.unshift(b);
    log(`Sent “${title}” to ${n} ${b.audience}`, 'broadcast.send');
    return json(201, { data: b, message: `Notification sent to ${n.toLocaleString('en-IN')} ${n === 1 ? 'person' : 'people'}.` });
  }

  if (path === '/admin/settings') {
    if (method === 'GET') return ok(settings);
    const changed = Object.keys(body).filter(k => JSON.stringify(body[k]) !== JSON.stringify(settings[k as keyof AppSettings]));
    if (!changed.length) return fail(400, 'Nothing to save — change a setting first.', 'nothing_changed');
    settings = { ...settings, ...body };
    log(changed.join(', '), 'settings.update');
    const rewardsOnly = changed.every(k => ['referralReward', 'scratchMin', 'scratchMax'].includes(k));
    return ok(settings, rewardsOnly ? 'Rewards saved · new referrals and scratch cards use them.' : 'Settings saved. The apps use them from the next order.');
  }

  if (path === '/admin/services' && method === 'GET') return ok(services);
  if (path === '/admin/services' && method === 'POST') {
    const name = String(body.name);
    if (services.some(s => s.name.toLowerCase() === name.toLowerCase())) return fail(409, `A service called ${name} already exists.`, 'service_name_taken');
    const s: Service = { id: freeId(name), name, image: (body.image as string | null | undefined) ?? null, active: true, subServices: [], designLevels: [] };
    services.push(s);
    log(`Added service ${name}`);
    return json(201, { data: s, message: `Service ${name} added · boutiques can now set a price for it.` });
  }
  if (path === '/admin/services/order' && method === 'PUT') {
    const ids = body.ids as string[];
    services = ids.map(id => services.find(s => s.id === id)!);
    return ok(services, 'Service order saved.');
  }
  const m = path.match(/^\/admin\/services\/([^/]+)(?:\/(types|design-levels)(?:\/([^/]+))?)?$/);
  if (m) {
    const s = services.find(x => x.id === decodeURIComponent(m[1]!));
    if (!s) return fail(404, 'We couldn’t find this service. It may have been deleted.', 'not_found');
    const [, , kind, childId] = m;
    if (!kind) {
      if (method === 'DELETE') {
        services = services.filter(x => x !== s);
        return ok({ id: s.id }, `Service ${s.name} deleted.`);
      }
      const before = { ...s };
      Object.assign(s, body);
      const msg = body.active !== undefined && body.active !== before.active ? (s.active ? `${s.name} is now shown to customers.` : `${s.name} is now hidden from customers.`) : body.name !== undefined && body.name !== before.name ? `Service renamed to ${s.name}.` : `${s.name} saved.`;
      return ok(s, msg);
    }
    if (kind === 'types') {
      if (method === 'POST') {
        const t = { id: freeId(String(body.name)), name: String(body.name), image: (body.image as string | null | undefined) ?? null };
        s.subServices.push(t);
        return json(201, { data: s, message: `${t.name} added to ${s.name}.` });
      }
      const t = s.subServices.find(x => x.id === childId);
      if (!t) return fail(404, 'We couldn’t find this type. It may have been removed.', 'not_found');
      if (method === 'DELETE') {
        s.subServices = s.subServices.filter(x => x !== t);
        return ok(s, `${t.name} removed from ${s.name}.`);
      }
      const renamed = body.name !== undefined && body.name !== t.name;
      if (body.name !== undefined) t.name = String(body.name);
      if (body.image !== undefined) t.image = body.image as string | null;
      return ok(s, renamed ? `Type renamed to ${t.name}.` : `${t.name} saved.`);
    }
    if (method === 'POST') {
      const l = { id: slug(String(body.name)), name: String(body.name), description: String(body.description ?? ''), kind: body.kind as DesignKind };
      s.designLevels.push(l);
      return json(201, { data: s, message: `${s.name}: design level “${l.name}” saved.` });
    }
    const l = s.designLevels.find(x => x.id === childId);
    if (!l) return fail(404, 'We couldn’t find this design level. It may have been removed.', 'not_found');
    if (method === 'DELETE') {
      s.designLevels = s.designLevels.filter(x => x !== l);
      return ok(s, `${l.name} design removed from ${s.name}.`);
    }
    Object.assign(l, body);
    return ok(s, `${s.name}: design level “${l.name}” saved.`);
  }

  if (path === '/admin/admins' && method === 'GET') {
    const search = (q.get('search') ?? '').toLowerCase();
    return pageOf(admins.filter(a => !search || a.name.toLowerCase().includes(search) || a.email.includes(search)).map(adminView), q);
  }
  if (path === '/admin/admins' && method === 'POST') {
    if (admins.some(a => a.email === body.email)) return fail(409, 'Another admin already uses this email.', 'email_taken');
    const role = body.role as AdminRole;
    const a: Admin = { id: `ad-${admins.length + 1}`, name: String(body.name), email: String(body.email), role, active: true, lastActive: new Date().toISOString(), stored: body.access ? accessDiff(role, accessOf(role, body.access)) : null };
    admins.push(a);
    log(`Added ${a.name} (${a.email}) as ${ROLE_LABEL[a.role]}`);
    return json(201, { data: adminView(a), message: `${a.name} added as ${ROLE_LABEL[a.role]}. Share the password with them so they can log in.` });
  }
  const am = path.match(/^\/admin\/admins\/([^/]+)$/);
  if (am && method === 'PATCH') {
    const a = admins.find(x => x.id === am[1]);
    if (!a) return fail(404, 'We couldn’t find this admin.', 'not_found');
    if (body.active === false && a.role === 'superAdmin' && admins.filter(x => x.role === 'superAdmin' && x.active).length === 1) return fail(409, 'Keep at least one super admin who can log in.', 'last_super_admin');
    const turned = body.active !== undefined && body.active !== a.active;
    if (body.access && a.id === fakeApiState.signedInAs) return fail(403, 'You can’t do this to your own account.', 'not_yourself');
    const { password: _password, access, ...rest } = body;
    const roleChanged = body.role !== undefined && body.role !== a.role;
    Object.assign(a, rest);
    if (access || roleChanged) a.stored = accessDiff(a.role, accessOf(a.role, { ...(roleChanged ? {} : a.stored ?? {}), ...(access as object | undefined) }));
    if (turned) log(a.active ? `Let ${a.name} log in again` : `Turned off ${a.name}’s login`);
    if (access && !turned && Object.keys(rest).length === 0) return ok(adminView(a), `${a.name}’s access saved. It applies from their next click.`);
    return ok(adminView(a), turned ? (a.active ? `${a.name} can log in again.` : `${a.name} can no longer log in.`) : `${a.name} saved.`);
  }
  if (path === '/admin/activity' && method === 'GET') return pageOf(activity, q);

  if (path === '/admin/customers' && method === 'GET') {
    const search = (q.get('search') ?? '').toLowerCase();
    const digits = search.replace(/\D/g, '');
    const status = q.get('status');
    const rows = customers.filter(
      c =>
        (!status || c.status === status) &&
        (!search || (/^[\d\s+-]+$/.test(search) ? c.phone.includes(digits) : [c.name, c.email, c.area, c.city, c.referralCode].some(v => v?.toLowerCase().includes(search)))),
    );
    return pageOf(rows.map(({ addresses: _a, ...c }) => c), q);
  }
  if (path === '/admin/customers' && method === 'POST') {
    if (customers.some(c => c.phone === body.phone)) return fail(409, 'Another customer already uses this mobile number.', 'phone_taken');
    const c: Customer = {
      id: `cus${customers.length + 100}`,
      phone: String(body.phone),
      name: String(body.name),
      email: body.email ? String(body.email) : null,
      area: body.area ? String(body.area) : null,
      city: body.city ? String(body.city) : null,
      referralCode: `${String(body.name).split(' ')[0]!.toUpperCase()}123`,
      rewardsBalance: 0,
      joinedOn: new Date().toISOString(),
      status: 'active',
      lastLoginAt: null,
      addresses: [],
    };
    customers.unshift(c);
    log(`Added customer ${c.name} (${c.phone})`, 'customer.create');
    return json(201, { data: c, message: `Customer ${c.name} added · they can log in with ${c.phone}.` });
  }
  const cm = path.match(/^\/admin\/customers\/([^/]+)$/);
  if (cm) {
    const c = customers.find(x => x.id === cm[1]);
    if (!c) return fail(404, 'We couldn’t find this customer.', 'not_found');
    if (method === 'GET') return ok(c);
    if (method === 'PATCH') {
      if (body.phone && customers.some(x => x.phone === body.phone && x.id !== c.id)) return fail(409, 'Another customer already uses this mobile number.', 'phone_taken');
      const statusChanged = body.status !== undefined && body.status !== c.status;
      Object.assign(c, { ...body, ...(body.email === '' ? { email: null } : {}) });
      if (statusChanged) log(c.status === 'blocked' ? `Blocked ${c.name}` : `Unblocked ${c.name}`, `customer.${c.status === 'blocked' ? 'block' : 'unblock'}`);
      const message = statusChanged ? (c.status === 'blocked' ? `${c.name} blocked · they can’t log in or book.` : `${c.name} unblocked · they can book again.`) : `${c.name}’s details saved.`;
      return ok(c, message);
    }
  }

  const rw = path.match(/^\/admin\/customers\/([^/]+)\/rewards$/);
  if (rw && method === 'POST') {
    const c = customers.find(x => x.id === rw[1]);
    if (!c) return fail(404, 'We couldn’t find this customer.', 'not_found');
    const amount = Number(body.amount);
    if (amount < 0 && c.rewardsBalance + amount < 0) return fail(400, `Her rewards are ${rupees(c.rewardsBalance)} · you can take at most that.`, 'rewards_below_zero');
    c.rewardsBalance += amount;
    log(`${amount > 0 ? 'Added' : 'Took'} ${rupees(Math.abs(amount))} ${amount > 0 ? 'to' : 'from'} ${c.name}’s rewards: ${String(body.note)}`, 'customer.rewards');
    return ok(c, `${amount >= 0 ? 'Added' : 'Took'} ${rupees(Math.abs(amount))} ${amount >= 0 ? 'to' : 'from'} her rewards · balance ${rupees(c.rewardsBalance)}.`);
  }
  const offers = offersRoute(method, path, q, body);
  if (offers) return offers;

  const boutiqueRoute = boutiquesRoute(method, path, q, body);
  if (boutiqueRoute) return boutiqueRoute;
  const orderRoute = ordersRoute(method, path, q, body);
  if (orderRoute) return orderRoute;
  const moneyRoute = walletRoute(method, path, q, body);
  if (moneyRoute) return moneyRoute;
  const shopRoute = dressRoute(method, path, q, body);
  if (shopRoute) return shopRoute;

  return fail(404, 'This page or action doesn’t exist.', 'route_not_found');
}

const SECTION_NAME: Record<ContentSection, string> = { banners: 'Banners', shopCategories: 'Shop categories', looks: 'Looks', popularSearches: 'Popular searches', faqs: 'FAQs', support: 'Support contacts', policies: 'Policies' };

/** Offers, app content, reviews and photo uploads (Phase 9: backend/src/modules/{offers,content,reviews,uploads}). */
function offersRoute(method: string, path: string, q: URLSearchParams, body: Record<string, unknown>): Response | null {
  if (path === '/uploads' && method === 'POST') {
    const purpose = String(body.purpose ?? 'banner');
    const file = body.file as File | undefined;
    if (file && file.size > 8 * 1024 * 1024) return fail(413, 'This file is too big. Please choose one under 8 MB.', 'upload_too_large');
    return json(201, { data: { id: `up-${++seq}`, url: `http://localhost:5000/uploads/${purpose}/test-${seq}.jpg` }, message: 'Uploaded.' });
  }

  if (path === '/admin/coupons' && method === 'GET') {
    const search = (q.get('search') ?? '').toLowerCase();
    const active = q.get('active');
    return pageOf(coupons.filter(c => (!active || String(c.active) === active) && (!search || [c.code, c.title, c.description].some(v => v.toLowerCase().includes(search)))), q);
  }
  if (path === '/admin/coupons' && method === 'POST') {
    const code = String(body.code).toUpperCase();
    if (coupons.some(c => c.code === code)) return fail(409, `A coupon ${code} already exists.`, 'coupon_exists');
    if (customers.some(c => c.referralCode === code)) return fail(409, `${code} is a customer’s referral code · choose another code.`, 'coupon_exists');
    const c = { ...clean(body), code, active: body.active !== false, uses: 0, createdAt: new Date().toISOString() } as CouponView;
    coupons.unshift(c);
    log(`Added coupon ${code}`, 'coupon.create');
    return json(201, { data: c, message: `Coupon ${code} saved.` });
  }
  const cp = path.match(/^\/admin\/coupons\/([^/]+)$/);
  if (cp) {
    const c = coupons.find(x => x.code === cp[1]);
    if (!c) return fail(404, 'We couldn’t find this coupon. It may have been deleted.', 'not_found');
    if (method === 'DELETE') {
      coupons = coupons.filter(x => x !== c);
      return ok(null, `Coupon ${c.code} deleted.`);
    }
    if (method === 'PATCH') {
      const onlySwitch = Object.keys(body).length === 1 && 'active' in body;
      Object.assign(c, clean(body));
      for (const k of Object.keys(body)) if (body[k] === null) delete (c as Record<string, unknown>)[k];
      return ok(c, onlySwitch ? (c.active ? `Coupon ${c.code} turned on · customers can use it now.` : `Coupon ${c.code} turned off · customers can’t use it now.`) : `Coupon ${c.code} saved.`);
    }
  }


  /* SEO */
  if (path === '/admin/seo' && method === 'GET') return ok(seo);
  if (path === '/admin/seo' && method === 'PATCH') {
    const st = (body.settings ?? {}) as Partial<SeoConfig['settings']>;
    const pg = (body.pages ?? {}) as Partial<SeoConfig['pages']>;
    if (st.siteUrl !== undefined && st.siteUrl !== '' && !/^https:\/\/[a-z0-9.-]+\.[a-z]{2,}$/i.test(st.siteUrl.replace(/\/+$/, ''))) {
      return fail(422, 'Please check the highlighted details and try again.', 'validation_failed', { 'settings.siteUrl': 'Enter the website address like https://www.mystyleboutique.in (https, no page after it).' });
    }
    const changed = (Object.keys(st) as (keyof SeoConfig['settings'])[]).filter(k => st[k] !== seo.settings[k]);
    const pagesChanged = (Object.keys(pg) as (keyof SeoConfig['pages'])[]).filter(k => JSON.stringify(pg[k]) !== JSON.stringify(seo.pages[k]));
    if (!changed.length && !pagesChanged.length) return fail(400, 'Nothing to save — change something first.', 'nothing_changed');
    seo = { settings: { ...seo.settings, ...st, ...(st.siteUrl !== undefined ? { siteUrl: st.siteUrl.replace(/\/+$/, '') } : {}) }, pages: { ...seo.pages, ...pg } };
    log(`Changed SEO: ${[...changed, ...pagesChanged].join(', ')}`, 'seo.update');
    return ok(seo, 'SEO saved · Google sees it the next time it visits; shared links show it now.');
  }
  if (path === '/admin/seo/check' && method === 'GET') {
    const issues = [
      ...(!seo.settings.siteUrl ? [{ level: 'error', area: 'general', text: 'Add the website address — without it there is no sitemap and shared links have no address.' }] : []),
      ...(!seo.settings.googleVerification ? [{ level: 'warning', area: 'general', text: 'Add the Google Search Console code to see how the website does in Google and send it the sitemap.' }] : []),
    ];
    return ok({ issues, errors: issues.filter(i => i.level === 'error').length, warnings: issues.filter(i => i.level === 'warning').length, sitemapUrl: seo.settings.siteUrl ? `${seo.settings.siteUrl}/sitemap.xml` : null, robotsUrl: seo.settings.siteUrl ? `${seo.settings.siteUrl}/robots.txt` : null });
  }
  if (path === '/admin/seo/redirects' && method === 'GET') {
    const search = (q.get('search') ?? '').toLowerCase();
    return pageOf(redirects.filter(r => !search || `${r.from} ${r.to}`.toLowerCase().includes(search)), q);
  }
  if (path === '/admin/seo/redirects' && method === 'POST') {
    const from = normalisePath(String(body.from ?? '').replace(/^https?:\/\/[^/]+/i, ''));
    const to = String(body.to ?? '').trim();
    if (redirects.some(r => r.from === from)) return fail(409, `${from} already has a redirect · edit that one instead.`, 'redirect_taken');
    if (normalisePath(to) === from) return fail(400, 'The old and new addresses are the same.', 'redirect_self', { to: 'The old and new addresses are the same.' });
    const r: SeoRedirect = { id: `rd-${++seq}`, from, to, permanent: body.permanent !== false, hits: 0, createdAt: new Date().toISOString() };
    redirects.unshift(r);
    log(`Added redirect ${from} → ${to}`, 'seo.redirect.add');
    return json(201, { data: r, message: `${from} now sends people on to its new address.` });
  }
  const rdm = path.match(/^\/admin\/seo\/redirects\/([^/]+)$/);
  if (rdm) {
    const r = redirects.find(x => x.id === rdm[1]);
    if (!r) return fail(404, 'We couldn’t find this redirect. It may have been deleted.', 'not_found');
    if (method === 'DELETE') {
      redirects = redirects.filter(x => x !== r);
      return ok(null, `Redirect for ${r.from} deleted.`);
    }
    if (method === 'PATCH') {
      Object.assign(r, body.from !== undefined ? { from: normalisePath(String(body.from)) } : {}, body.to !== undefined ? { to: body.to } : {}, body.permanent !== undefined ? { permanent: body.permanent } : {});
      return ok(r, `Redirect for ${r.from} saved.`);
    }
  }
  const sim = path.match(/^\/admin\/seo\/(boutiques|dresses)(?:\/([^/]+))?$/);
  if (sim) {
    const kind = sim[1];
    const all = kind === 'boutiques'
      ? boutiques.map(b => ({ id: b.id, name: b.name, subtitle: `${b.area}, ${b.city}`, visible: b.status === 'approved', hasPhoto: !!b.image?.startsWith('http'), path: `/boutiques/${b.id}` }))
      : dresses.map(d => ({ id: d.id, name: d.name, subtitle: d.boutique.name, visible: d.approval === 'approved' && d.live, hasPhoto: true, path: `/shop/product/${d.id}` }));
    if (!sim[2] && method === 'GET') {
      const search = (q.get('search') ?? '').toLowerCase();
      const status = q.get('status');
      const view = all.map(it => {
        const t = seoText[it.id] ?? { seoTitle: null, seoDescription: null, noindex: false };
        const autoTitle = seoHead('/', { config: { ...seo, pages: { ...seo.pages, home: { title: `${it.name} — built`, description: `${it.name} built description.`, image: '', noindex: false } } } });
        const auto = { title: autoTitle.title, description: autoTitle.description, indexed: true };
        const google = { title: t.seoTitle ? `${t.seoTitle}${seo.settings.titleSeparator}${seo.settings.siteName}` : auto.title, description: t.seoDescription ?? auto.description, indexed: !t.noindex };
        return { ...it, ...t, google, auto };
      });
      return pageOf(
        view.filter(v => (!search || v.name.toLowerCase().includes(search)) && (!status || (status === 'hidden' ? v.noindex : status === 'custom' ? !v.noindex && (v.seoTitle || v.seoDescription) : !v.noindex && !v.seoTitle && !v.seoDescription))),
        q,
      );
    }
    if (sim[2] && method === 'PATCH') {
      const it = all.find(x => x.id === sim[2]);
      if (!it) return fail(404, 'We couldn’t find what you were looking for.', 'not_found');
      const before = seoText[it.id] ?? { seoTitle: null, seoDescription: null, noindex: false };
      const next = { ...before, ...(body as Partial<typeof before>) };
      if (JSON.stringify(next) === JSON.stringify(before)) return fail(400, 'Nothing to save — change something first.', 'nothing_changed');
      seoText[it.id] = next;
      return ok(null, `${it.name}’s Google text saved.`);
    }
  }

  if (path === '/admin/content' && method === 'GET') return ok(content);
  const cs = path.match(/^\/admin\/content\/([a-zA-Z]+)$/);
  if (cs && method === 'PUT') {
    const section = cs[1] as ContentSection;
    if (!(section in content)) return fail(422, 'Unknown section.', 'validation');
    if (JSON.stringify(content[section]) === JSON.stringify(body)) return fail(400, 'Nothing to save — change something first.', 'no_change');
    (content as Record<ContentSection, unknown>)[section] = body;
    log(`Changed ${SECTION_NAME[section]} in App content`, 'content.update');
    return ok(content, `${SECTION_NAME[section]} saved · the apps show it the next time they open.`);
  }

  if (path === '/admin/reviews' && method === 'GET') {
    const search = (q.get('search') ?? '').toLowerCase();
    const rating = q.get('rating');
    const hidden = q.get('hidden');
    const boutiqueId = q.get('boutiqueId');
    return pageOf(
      reviews.filter(
        r =>
          (!boutiqueId || r.boutique.id === boutiqueId) &&
          (!hidden || String(r.hidden) === hidden) &&
          (!rating || (rating === 'low' ? r.rating <= 3 : rating === 'high' ? r.rating >= 4 : r.rating === Number(rating))) &&
          (!search || [r.orderId, r.text ?? '', r.customerName, r.boutique.name].some(v => v.toLowerCase().includes(search))),
      ),
      q,
    );
  }
  const rv = path.match(/^\/admin\/reviews\/([^/]+)$/);
  if (rv) {
    const r = reviews.find(x => x.orderId === rv[1]);
    if (!r) return fail(404, 'We couldn’t find this review. It may have been removed.', 'not_found');
    if (method === 'DELETE') {
      reviews = reviews.filter(x => x !== r);
      return ok(null, 'Review removed · the boutique’s rating is updated.');
    }
    if (method === 'PATCH') {
      if (r.hidden === body.hidden) return fail(400, r.hidden ? 'This review is already hidden.' : 'This review is already shown.', 'no_change');
      r.hidden = Boolean(body.hidden);
      return ok(r, r.hidden ? 'Review hidden · customers don’t see it and it doesn’t count in the rating.' : 'Review shown again · it counts in the boutique’s rating.');
    }
  }
  return null;
}

/** A coupon body without its empty (null) fields. */
const clean = (body: Record<string, unknown>) => Object.fromEntries(Object.entries(body).filter(([, v]) => v !== null && v !== ''));

const STATUS_WORD = { pending: 'waiting for approval', approved: 'approved', rejected: 'rejected', blocked: 'blocked' } as const;

/** Admin → Boutiques (backend/src/modules/boutiques/admin.routes.ts). */
function boutiquesRoute(method: string, path: string, q: URLSearchParams, body: Record<string, unknown>): Response | null {
  if (path === '/admin/boutiques/pending-count' && method === 'GET') return ok({ pending: boutiques.filter(b => b.status === 'pending').length });
  if (path === '/admin/boutiques' && method === 'GET') {
    const search = (q.get('search') ?? '').toLowerCase();
    const digits = search.replace(/\D/g, '');
    const [status, deposit, online] = [q.get('status'), q.get('deposit'), q.get('online')];
    const order = { pending: 0, approved: 1, rejected: 2, blocked: 3 };
    const rows = boutiques
      .filter(
        b =>
          (!status || b.status === status) &&
          (!deposit || b.deposit.status === deposit) &&
          (!online || b.online === (online === 'yes')) &&
          (!search || (/^[\d\s+-]+$/.test(search) ? b.phone.includes(digits) : [b.name, b.ownerName, b.area, b.address, b.code].some(v => v.toLowerCase().includes(search)))),
      )
      .sort((a, b) => order[a.status] - order[b.status] || b.joinedOn.localeCompare(a.joinedOn));
    return pageOf(rows, q);
  }
  if (path === '/admin/boutiques' && method === 'POST') {
    if (boutiques.some(b => b.phone === body.phone)) return fail(409, 'This mobile number already has a boutique.', 'phone_taken');
    const name = String(body.name);
    if (boutiques.some(b => b.name.toLowerCase() === name.toLowerCase())) {
      const msg = `A boutique called ${name} already exists. Please use a different name.`;
      return fail(422, msg, 'validation_failed', { name: msg });
    }
    const b: ApiBoutique = {
      ...apiBoutiques()[0]!,
      id: slug(name),
      code: 'TLR9001',
      name,
      ownerName: String(body.ownerName),
      phone: String(body.phone),
      email: body.email ? String(body.email) : null,
      area: String(body.area),
      address: String(body.address),
      since: (body.since as number | null) ?? null,
      dressCommissionPct: (body.dressCommissionPct as number | null) ?? null,
      status: 'approved',
      online: true,
      rating: 0,
      reviewsCount: 0,
      ordersDone: 0,
      gallery: [],
      image: null,
      bookingsDone: 0,
      freeBookingsLeft: settings.freeBookings,
      deposit: { amount: settings.securityDeposit, status: settings.freeBookings === 0 && settings.securityDeposit > 0 ? 'due' : 'notDue', paidOn: null, method: null, note: null },
      joinedOn: new Date().toISOString(),
      approvedAt: new Date().toISOString(),
    };
    boutiques.unshift(b);
    log(`Added boutique ${name} (${b.phone})`, 'boutique.create');
    return json(201, { data: b, message: `${name} added and live · the owner logs in with ${b.phone}.` });
  }
  const m = path.match(/^\/admin\/boutiques\/([^/]+)(?:\/([a-z]+))?(?:\/([^/]+))?$/);
  if (!m) return null;
  const b = boutiques.find(x => x.id === decodeURIComponent(m[1]!));
  if (!b) return fail(404, 'We couldn’t find this boutique. It may not be live right now.', 'not_found');
  const action = m[2];

  if (!action && method === 'GET') return ok(b);
  if (!action && method === 'PATCH') {
    if (body.phone && body.phone !== b.phone && boutiques.some(x => x.phone === body.phone)) return fail(409, 'This mobile number already has a boutique.', 'phone_taken');
    if (body.online === true && b.status !== 'approved') return fail(400, `Approve ${b.name} first, then it can take orders.`, 'not_approved');
    const keys = Object.keys(body);
    if (body.freeBookingsLeft !== undefined) {
      const left = Number(body.freeBookingsLeft);
      if (b.deposit.amount > 0 && b.deposit.status === 'notDue' && left === 0) b.deposit.status = 'due';
      if (b.deposit.status === 'due' && left > 0) b.deposit.status = 'notDue';
    }
    Object.assign(b, { ...body, ...(body.email === '' ? { email: null } : {}) });
    const only = (k: string) => keys.length === 1 && keys[0] === k;
    const message = only('freeBookingsLeft')
      ? `${b.name} has ${b.freeBookingsLeft} free booking${b.freeBookingsLeft === 1 ? '' : 's'} left.`
      : only('online')
        ? b.online
          ? `${b.name} is online · customers can book them.`
          : `${b.name} is offline · hidden from new bookings.`
        : only('dressCommissionPct')
          ? `${b.name}: dress commission set to ${b.dressCommissionPct}%.`
          : only('bank')
            ? `${b.name}’s bank account saved.`
            : `${b.name} saved.`;
    return ok(b, message);
  }
  if (method === 'POST' && (action === 'approve' || action === 'reject' || action === 'block' || action === 'unblock')) {
    const next = action === 'reject' ? 'rejected' : action === 'block' ? 'blocked' : 'approved';
    if (action === 'unblock' && b.status !== 'blocked') return fail(409, `${b.name} is already unblocked.`, 'not_blocked');
    if (action === 'approve' && b.status === 'blocked') return fail(409, `${b.name} is blocked. Unblock it instead.`, 'blocked');
    if (b.status === next) return fail(409, `${b.name} is already ${STATUS_WORD[next]}.`, 'same_status');
    if (action === 'approve' && !b.approvedAt) {
      b.approvedAt = new Date().toISOString();
      b.freeBookingsLeft = settings.freeBookings;
      b.deposit = { amount: settings.securityDeposit, status: settings.freeBookings === 0 && settings.securityDeposit > 0 ? 'due' : 'notDue', paidOn: null, method: null, note: null };
    }
    b.status = next;
    b.online = next === 'approved';
    if (action === 'reject') b.rejectReason = String(body.reason);
    log(`${action === 'approve' ? 'Approved' : action === 'reject' ? 'Rejected' : action === 'block' ? 'Blocked' : 'Unblocked'} ${b.name}`, `boutique.${action}`);
    const message = {
      approve: `${b.name} approved · customers can book them now.`,
      reject: `${b.name} rejected · the owner sees your reason.`,
      block: `${b.name} blocked · they can’t log in or take orders.`,
      unblock: `${b.name} unblocked · they’re live again.`,
    }[action];
    return ok(b, message);
  }
  if (method === 'PATCH' && action === 'prices') {
    const prices = (body.prices ?? {}) as Record<string, number | null>;
    const charges = (body.designCharges ?? {}) as Record<string, Record<string, number>>;
    if (!Object.keys(prices).length && !Object.keys(charges).length) return fail(400, 'Nothing to save — change a price first.', 'nothing_to_save');
    for (const [id, price] of Object.entries(prices)) {
      if (price === null) delete b.rateCard.prices[id];
      else b.rateCard.prices[id] = price;
    }
    for (const [sid, levels] of Object.entries(charges)) b.rateCard.designCharges[sid] = { ...b.rateCard.designCharges[sid], ...levels };
    b.rateCard = structuredClone(b.rateCard);
    log(`Changed ${b.name}’s prices`, 'boutique.prices');
    return ok(b, 'Prices saved · customers see them now.');
  }
  if (method === 'POST' && action === 'deposit') {
    const status = b.deposit.status;
    if (body.action === 'paid') {
      if (!body.method) return fail(422, 'Please check the highlighted details and try again.', 'validation_failed', { method: 'Please choose how the deposit was paid.' });
      if (status !== 'notDue' && status !== 'due') return fail(409, 'This deposit is already paid, waived or refunded.', 'deposit_closed');
      if (body.method === 'wallet') {
        if (b.walletBalance < b.deposit.amount) return fail(400, `The wallet has only ${rupees(Math.max(0, b.walletBalance))}; the deposit is ${rupees(b.deposit.amount)}.`, 'wallet_too_low');
        moveWallet(b, 'deposit', -b.deposit.amount, { note: 'Security deposit' });
      }
      b.deposit = { ...b.deposit, status: 'paid', method: body.method as DepositMethod, paidOn: new Date().toISOString(), note: (body.note as string) ?? null };
      log(`Marked ${b.name}’s deposit paid (${DEPOSIT_METHOD_LABELS[body.method as DepositMethod]})`, 'boutique.deposit.paid');
      return ok(b, `Security deposit marked paid for ${b.name}.`);
    }
    if (body.action === 'waived') {
      if (status !== 'notDue' && status !== 'due') return fail(409, 'This deposit is already paid, waived or refunded.', 'deposit_closed');
      b.deposit = { ...b.deposit, status: 'waived', note: (body.note as string) ?? null };
      return ok(b, `Security deposit waived for ${b.name}.`);
    }
    if (status !== 'paid') return fail(409, 'Only a paid deposit can be refunded.', 'deposit_not_paid');
    if (body.method === 'wallet') moveWallet(b, 'deposit', b.deposit.amount, { note: 'Security deposit refunded' });
    b.deposit = { ...b.deposit, status: 'refunded', note: (body.note as string) ?? null };
    return ok(b, `Security deposit refunded to ${b.name}.`);
  }
  if (method === 'DELETE' && action === 'photos') {
    b.gallery = b.gallery.filter(p => p.id !== m[3]);
    return ok(null, 'Photo removed from the gallery.');
  }
  return null;
}

const rupees = (n: number) => `₹${n.toLocaleString('en-IN')}`;
const WORK_LABEL: Partial<Record<OrderStatus, string>> = { fabricCollected: 'Fabric collected', cutting: 'Cutting', stitching: 'Stitching', qualityCheck: 'Quality check', ready: 'Ready for delivery' };

/** Admin → Tailoring orders and Delivery partners (backend/src/modules/orders/admin.routes.ts). */
function ordersRoute(method: string, path: string, q: URLSearchParams, body: Record<string, unknown>): Response | null {
  if (path === '/admin/orders/open-count' && method === 'GET') return ok({ requests: orders.filter(o => o.status === 'request').length });
  if (path === '/admin/orders' && method === 'GET') {
    const statuses = (q.get('status') ?? '').split(',').filter(Boolean);
    const search = (q.get('search') ?? '').toLowerCase();
    const rows = orders.filter(
      o =>
        (!statuses.length || statuses.includes(o.status)) &&
        (!q.get('boutiqueId') || o.boutique.id === q.get('boutiqueId')) &&
        (!q.get('customerId') || o.customer.id === q.get('customerId')) &&
        (!q.get('speed') || o.fastrack === (q.get('speed') === 'fastrack')) &&
        (!search || [o.id, o.customer.name, o.boutique.name].some(v => v.toLowerCase().includes(search))),
    );
    return pageOf(rows, q);
  }
  const m = path.match(/^\/admin\/orders\/([^/]+)(\/actions)?$/);
  if (m) {
    const o = orders.find(x => x.id === m[1]);
    if (!o) return fail(404, 'We couldn’t find this order.', 'not_found');
    if (method === 'GET' && !m[2]) return ok(o);
    if (method !== 'POST' || !m[2]) return null;
    const moved = () => fail(409, 'This order has moved on · please refresh to see where it is now.', 'order_status');
    const now = new Date().toISOString();
    const step = (status: OrderStatus) => { o.status = status; o.timeline.push({ status, at: now, by: 'admin', note: null }); };
    let message = `${o.id} saved.`;
    switch (body.action) {
      case 'accept':
        if (o.status !== 'request') return moved();
        step('accepted');
        message = `${o.id} accepted · the customer can see the visit.`;
        break;
      case 'reject':
        if (o.status !== 'request') return moved();
        step('rejected');
        o.cancelReason = String(body.reason);
        message = `${o.id} declined · the customer has been told.`;
        break;
      case 'cancel': {
        const paid = (o.payments ?? []).filter(p => p.status === 'paid');
        const refund = paid.reduce((t, p) => t + p.amount - p.refunded, 0);
        step('cancelled');
        Object.assign(o, { cancelReason: String(body.reason), cancelledBy: 'admin' });
        for (const p of paid) if (p.amount > p.refunded) refundOf(o, p, p.amount - p.refunded, `Order cancelled: ${String(body.reason)}`);
        message = refund ? `${o.id} cancelled · ${rupees(refund)} will be refunded.` : `${o.id} cancelled · nothing was charged.`;
        break;
      }
      case 'reschedule':
        o.visit = { ...o.visit, date: String(body.date), time: String(body.time) };
        message = `Visit moved to ${String(body.date)}, ${String(body.time)}.`;
        break;
      case 'stage':
        if (o.status === body.status) return fail(400, `The order is already at ${WORK_LABEL[o.status]}.`, 'stage_same');
        step(body.status as OrderStatus);
        message = `Stage updated · ${WORK_LABEL[o.status]}.`;
        break;
      case 'handover':
      case 'assignAgent': {
        if (body.agentId && !settings.deliveryPartners) return fail(400, 'Delivery partners are switched off. The boutique delivers this order itself.', 'delivery_partners_off');
        const agent = body.agentId ? agents.find(a => a.id === body.agentId) : null;
        if (body.agentId && !agent?.active) return fail(400, `${agent?.name ?? 'This delivery partner'} isn’t taking deliveries right now. Please choose another delivery partner.`, 'agent_inactive');
        o.delivery = { by: agent ? 'agent' : 'self', agent: agent ? { ...agent } : null, at: now };
        if (o.status === 'ready') step('outForDelivery');
        message = agent ? `Handed to ${agent.name} · the customer pays the balance and confirms delivery.` : 'Handed over · the customer pays the balance and confirms delivery.';
        break;
      }
      case 'advancePaid':
        if (o.status !== 'awaitingPayment') return fail(409, 'There’s nothing to pay on this order right now.', 'order_status');
        o.advancePayment = { paidAt: now, method: String(body.via ?? 'Recorded by admin') };
        o.payments = [...(o.payments ?? []), { ...seedPayment(o.id, 'advance', o.bill.advance, o.advancePayment.method, now, false), gateway: 'manual', gatewayPaymentId: null }];
        step('fabricCollected');
        message = `Advance ${rupees(o.bill.advance)} paid · stitching starts now.`;
        break;
      case 'balancePaid':
        if (o.status !== 'outForDelivery') return fail(409, 'There’s nothing to pay on this order right now.', 'order_status');
        o.balancePayment = { method: body.method as 'online' | 'cash', paidAt: now };
        o.payments = [...(o.payments ?? []), { ...seedPayment(o.id, 'balance', o.bill.balance, body.method === 'cash' ? 'Cash' : 'Recorded by admin', now, body.method === 'cash'), ...(body.method === 'cash' ? {} : { gateway: 'manual' as const, gatewayPaymentId: null }) }];
        message = body.method === 'cash' ? `${o.id}: ${rupees(o.bill.balance)} collected in cash.` : `Balance ${rupees(o.bill.balance)} paid · confirm when you receive your order.`;
        break;
      case 'delivered':
        if (!o.balancePayment) return fail(400, 'Please pay the balance (or choose cash) before confirming delivery.', 'balance_due');
        step('delivered');
        o.deliveredAt = now;
        creditDelivery(o);
        message = 'Delivery confirmed · thank you for booking with us!';
        break;
      default:
        return fail(422, 'Please check the highlighted details and try again.', 'validation_failed');
    }
    log(`${message} (by the admin)`, `order.${String(body.action)}`);
    return ok(o, message);
  }

  type Owned = { p: PaymentView; o: { refunded: number }; customer: { id: string; name: string }; boutique?: { id: string; name: string } };
  const allPayments = (): Owned[] =>
    [
      ...orders.flatMap(o => (o.payments ?? []).map(p => ({ p, o, customer: { id: o.customer.id, name: o.customer.name }, boutique: { id: o.boutique.id, name: o.boutique.name } }))),
      ...dressOrders.flatMap(o => (o.payments ?? []).map(p => ({ p, o, customer: { id: o.customer.id ?? '', name: o.customer.name } }))),
    ].sort((a, b) => (b.p.paidAt ?? b.p.createdAt).localeCompare(a.p.paidAt ?? a.p.createdAt));
  const listed = ({ p, customer, boutique }: Owned): PaymentView => ({ ...p, customer, ...(boutique ? { boutique } : {}) });
  if (path === '/admin/payments' && method === 'GET') {
    const search = (q.get('search') ?? '').toLowerCase();
    const rows = allPayments().filter(
      ({ p, customer, boutique }) =>
        (!q.get('part') || p.part === q.get('part')) &&
        (!q.get('method') || (q.get('method') === 'cash') === (p.gateway === 'cash')) &&
        (!q.get('status') || (q.get('status') === 'refunded' ? p.refunded > 0 : p.status === q.get('status'))) &&
        (!search || [p.orderId ?? p.dressOrderId ?? '', customer.name, boutique?.name ?? '', p.method ?? '', p.gatewayPaymentId ?? ''].some(v => v.toLowerCase().includes(search))),
    );
    return pageOf(rows.map(listed), q);
  }
  if (path === '/admin/payments/summary' && method === 'GET') {
    const paid = allPayments().filter(({ p }) => p.status === 'paid');
    const online = paid.filter(({ p }) => p.gateway !== 'cash');
    const cash = paid.filter(({ p }) => p.gateway === 'cash');
    const refunds = paid.flatMap(({ p }) => p.refunds);
    return ok({
      gateway: 'test',
      online: online.reduce((t, { p }) => t + p.amount, 0),
      onlineCount: online.length,
      cash: cash.reduce((t, { p }) => t + p.amount, 0),
      cashCount: cash.length,
      refunded: refunds.filter(r => r.status === 'processed').reduce((t, r) => t + r.amount, 0),
      refundsPending: 0,
      refundsPendingCount: 0,
      refundsFailed: 0,
      checkoutsOpen: 0,
    });
  }
  const pm = path.match(/^\/admin\/payments\/([^/]+)\/refund$/);
  if (pm && method === 'POST') {
    const hit = allPayments().find(x => x.p.id === pm[1]);
    if (!hit) return fail(404, 'We couldn’t find this payment.', 'not_found');
    const left = hit.p.amount - hit.p.refunded;
    const amount = Number(body.amount);
    if (!(amount >= 1 && amount <= left)) return fail(400, `Only ${rupees(left)} of this payment can still be refunded.`, 'refund_too_much');
    refundOf(hit.o, hit.p, amount, String(body.reason));
    const message = hit.p.gateway === 'cash' || hit.p.gateway === 'manual' ? `Refund of ${rupees(amount)} recorded · pay it back to the customer yourself.` : `${rupees(amount)} refunded.`;
    log(`${message} (${hit.p.orderId ?? hit.p.dressOrderId})`, 'payment.refund');
    return ok(listed(hit), message);
  }

  if (path === '/admin/delivery-agents' && method === 'GET') {
    const active = q.get('active');
    const search = (q.get('search') ?? '').toLowerCase();
    const rows = agents.filter(a => (!active || a.active === (active === 'yes')) && (!search || [a.name, a.area, a.phone].some(v => v.toLowerCase().includes(search))));
    return pageOf(rows, q);
  }
  if (path === '/admin/delivery-agents' && method === 'POST') {
    if (agents.some(a => a.phone === body.phone)) return fail(409, 'This number already belongs to another delivery partner.', 'phone_taken');
    const a: DeliveryAgentView = { id: `ag-${++seq}`, name: String(body.name), phone: String(body.phone), area: String(body.area), vehicle: String(body.vehicle), active: true };
    agents.push(a);
    return json(201, { data: a, message: `${a.name} added as a delivery partner.` });
  }
  const am = path.match(/^\/admin\/delivery-agents\/([^/]+)$/);
  if (am && method === 'PATCH') {
    const a = agents.find(x => x.id === am[1]);
    if (!a) return fail(404, 'We couldn’t find this delivery partner.', 'not_found');
    if (body.phone && agents.some(x => x.phone === body.phone && x.id !== a.id)) return fail(409, 'This number already belongs to another delivery partner.', 'phone_taken');
    Object.assign(a, body);
    return ok(a, `${a.name} saved.`);
  }
  return null;
}

/* ─── Ready-made dresses (Phase 7), like backend/src/modules/dresses and prisma/seed-dresses.ts ─── */

const DRESS_STOCK = [12, 8, 4, 10, 15, 6, 6, 5, 9, 3];
const DRESS_SOLD = [214, 168, 96, 131, 88, 142, 77, 63, 54, 41];
const APPROVAL_ORDER = { pending: 0, approved: 1, rejected: 2 } as const;

const dressPctOf = (boutiqueId: string) => boutiques.find(b => b.id === boutiqueId)?.dressCommissionPct ?? settings.defaultDressCommissionPct;
const dressStatus = (d: Pick<FakeDress, 'approval' | 'live'>): FakeDress['status'] => (d.approval !== 'approved' ? d.approval : d.live ? 'live' : 'hidden');
/** Prices follow the boutique's commission, as the server works them out on every read. */
const dressOut = (d: FakeDress): PartnerDressView => {
  const pct = dressPctOf(d.boutique.id);
  const price = dressPrice(d.vendorPrice, pct);
  const { approval: _a, ...view } = d;
  return { ...view, price, mrp: Math.max(d.mrp, price), commissionPct: pct, status: dressStatus(d) };
};

type DressOrderSeed = { id: string; phone: string; lines: { dressId: string; size: Size }[]; status: Exclude<DressOrderStatus, 'unpaid' | 'cancelled'>; placedOn: string; paidWith: string; agentId?: string; deliveredOn?: string };
const DRESS_ORDERS: DressOrderSeed[] = [
  { id: 'SO2042', phone: '9848123456', lines: [{ dressId: 'maroon-embroidered-lehenga', size: 'M' }], status: 'placed', placedOn: '2026-12-24T10:12:00+05:30', paidWith: 'Card' },
  { id: 'SO2040', phone: '8790123456', lines: [{ dressId: 'blue-flared-western', size: 'S' }, { dressId: 'royal-blue-skater', size: 'M' }], status: 'packed', placedOn: '2026-12-23T17:45:00+05:30', paidWith: 'UPI' },
  { id: 'SO2039', phone: '9849012345', lines: [{ dressId: 'navy-off-shoulder-gown', size: 'M' }], status: 'shipped', placedOn: '2026-12-22T13:20:00+05:30', paidWith: 'UPI', agentId: 'ag-imran' },
  { id: 'SO2038', phone: '9876543210', lines: [{ dressId: 'green-embroidered-salwar', size: 'M' }, { dressId: 'floral-print-kurti', size: 'M' }], status: 'delivered', placedOn: '2026-11-22T18:40:00+05:30', paidWith: 'UPI', agentId: 'ag-ramesh', deliveredOn: '2026-11-25T14:00:00+05:30' },
  { id: 'SO2036', phone: '9849012345', lines: [{ dressId: 'pink-embroidered-kurti', size: 'M' }], status: 'placed', placedOn: '2026-12-24T09:10:00+05:30', paidWith: 'UPI' },
  { id: 'SO2021', phone: '9885012345', lines: [{ dressId: 'black-embroidered-kurti', size: 'L' }], status: 'delivered', placedOn: '2026-12-02T16:00:00+05:30', paidWith: 'UPI', agentId: 'ag-suresh', deliveredOn: '2026-12-05T12:30:00+05:30' },
];

const agentRef = (id: string | undefined) => {
  const a = agents.find(x => x.id === id);
  return a ? { id: a.id, name: a.name, phone: a.phone } : null;
};

/** Each boutique gets its own pieces' price when the parcel is delivered (one entry per boutique). */
function creditDressDelivery(o: DressOrderView) {
  const byBoutique = new Map<string, number>();
  for (const l of o.lines) byBoutique.set(l.boutique.id, (byBoutique.get(l.boutique.id) ?? 0) + (l.vendorPrice ?? 0) * l.qty);
  for (const [id, amount] of byBoutique) {
    const b = boutiques.find(x => x.id === id);
    if (!b || entries.some(e => e.order?.id === o.id && e.boutiqueId === id)) continue;
    const mine = o.lines.filter(l => l.boutique.id === id);
    const value = mine.reduce((t, l) => t + l.price * l.qty, 0);
    moveWallet(b, 'earning', amount, { order: { id: o.id, title: dressItemsTitle(mine), customer: o.customer.name, orderValue: value, commission: value - amount, cashKept: 0 }, ...(o.deliveredAt ? { createdAt: o.deliveredAt } : {}) });
  }
}

function seedDresses() {
  dresses = CATALOG.map((p, i): FakeDress => {
    const b = boutiques.find(x => x.id === p.boutiqueId);
    return {
      id: p.id,
      name: p.name,
      categoryId: p.categoryId,
      boutique: { id: p.boutiqueId, name: b?.name ?? p.boutiqueId, area: b?.area ?? '' },
      price: p.price,
      mrp: p.mrp,
      photos: p.photoKeys.map(k => `asset:product/${k}`),
      sizes: [...p.sizes],
      fabric: p.fabric,
      description: p.description,
      rating: p.rating,
      reviews: p.reviews,
      stock: DRESS_STOCK[i] ?? 5,
      vendorPrice: p.vendorPrice,
      commissionPct: 0,
      status: 'live',
      live: p.id !== 'royal-blue-skater',
      rejectReason: null,
      sold: DRESS_SOLD[i] ?? 0,
      createdAt: new Date(Date.UTC(2026, 8 + (i % 3), 3 + i * 2, 5, 30)).toISOString(),
      approval: 'approved',
    };
  });
  dressOrders = [];
  for (const s of DRESS_ORDERS) {
    const c = customers.find(x => x.phone === s.phone);
    const a = c?.addresses[0];
    if (!c || !a) continue;
    const placed = new Date(s.placedOn);
    const at = (hours: number) => new Date(placed.getTime() + hours * 3_600_000).toISOString();
    const packedAt = s.status !== 'placed' ? at(20) : null;
    const lines = s.lines.map((l, i) => {
      const d = dresses.find(x => x.id === l.dressId)!;
      const out = dressOut(d);
      return { id: `${s.id}-${i}`, dressId: d.id, name: d.name, photo: d.photos[0] ?? null, boutique: { id: d.boutique.id, name: d.boutique.name }, size: l.size, qty: 1, price: out.price, vendorPrice: d.vendorPrice, packedAt, mrp: out.mrp };
    });
    const total = lines.reduce((t, l) => t + l.price * l.qty, 0);
    const earning = lines.reduce((t, l) => t + l.vendorPrice * l.qty, 0);
    const o: DressOrderView = {
      id: s.id,
      status: s.status,
      lines: lines.map(({ mrp: _m, ...l }) => l),
      total,
      mrpTotal: lines.reduce((t, l) => t + l.mrp * l.qty, 0),
      address: `${a.label} — ${[a.flat, a.line1, a.area].filter(Boolean).join(', ')}, ${a.city} ${a.pincode}`,
      area: a.area,
      paidWith: s.paidWith,
      createdAt: placed.toISOString(),
      placedAt: placed.toISOString(),
      packedAt,
      shippedAt: s.status === 'shipped' || s.status === 'delivered' ? at(26) : null,
      deliveredAt: s.deliveredOn ? new Date(s.deliveredOn).toISOString() : null,
      cancelledAt: null,
      cancelReason: null,
      refunded: 0,
      agent: agentRef(s.agentId),
      customer: { id: c.id, name: c.name ?? 'Customer', phone: c.phone },
      earning,
      commission: total - earning,
      payments: [seedPayment(s.id, 'dress', total, s.paidWith, placed.toISOString(), false)],
    };
    dressOrders.push(o);
    if (o.status === 'delivered') creditDressDelivery(o);
  }
  dressOrders.sort((x, y) => y.createdAt.localeCompare(x.createdAt));
}

/** A test can put a dress back to waiting for approval (as a boutique adding one with approval on). */
export function makeDressPending(id: string) {
  const d = dresses.find(x => x.id === id);
  if (d) d.approval = 'pending';
}

/** The dress part of GET /admin/money/summary (delivered orders). */
function dressMoney() {
  const delivered = dressOrders.filter(o => o.status === 'delivered');
  return {
    dressCommission: delivered.reduce((t, o) => t + (o.commission ?? 0), 0),
    dressOrders: delivered.length,
    dressSales: delivered.reduce((t, o) => t + o.total, 0),
    dressEarnings: delivered.reduce((t, o) => t + (o.earning ?? 0), 0),
  };
}

const DRESS_ORDER_STATUSES: DressOrderStatus[] = ['unpaid', 'placed', 'packed', 'shipped', 'delivered', 'cancelled'];
const inDay = (iso: string, from: string | null, to: string | null) => {
  const day = istDate(new Date(iso));
  return (!from || day >= from) && (!to || day <= to);
};

/** Admin → Dresses and Dress orders (backend/src/modules/dresses/admin.routes.ts). */
function dressRoute(method: string, path: string, q: URLSearchParams, body: Record<string, unknown>): Response | null {
  if (path === '/admin/dresses' && method === 'GET') {
    const search = (q.get('search') ?? '').toLowerCase();
    const status = q.get('status');
    const rows = dresses
      .filter(
        d =>
          (!status || (status === 'soldOut' ? dressStatus(d) === 'live' && d.stock === 0 : status === 'live' ? dressStatus(d) === 'live' && d.stock > 0 : dressStatus(d) === status)) &&
          (!q.get('boutiqueId') || d.boutique.id === q.get('boutiqueId')) &&
          (!q.get('categoryId') || d.categoryId === q.get('categoryId')) &&
          inDay(d.createdAt, q.get('from'), q.get('to')) &&
          (!search || [d.name, d.id, d.fabric, d.boutique.name].some(v => v.toLowerCase().includes(search))),
      )
      .sort((x, y) => APPROVAL_ORDER[x.approval] - APPROVAL_ORDER[y.approval] || y.createdAt.localeCompare(x.createdAt));
    return pageOf(rows.map(dressOut), q);
  }
  if (path === '/admin/dresses/counts' && method === 'GET') {
    return ok({ pending: dresses.filter(d => d.approval === 'pending').length, toPack: dressOrders.filter(o => o.status === 'placed').length, toPickUp: dressOrders.filter(o => o.status === 'packed').length });
  }
  const dm = path.match(/^\/admin\/dresses\/([^/]+)(?:\/(approve|reject))?$/);
  if (dm) {
    const d = dresses.find(x => x.id === dm[1]);
    if (!d) return fail(404, 'We couldn’t find this dress. It may have been removed.', 'not_found');
    const action = dm[2];
    if (!action && method === 'GET') return ok(dressOut(d));
    if (!action && method === 'PATCH') {
      const keys = Object.keys(body);
      const price = dressPrice(Number(body.vendorPrice ?? d.vendorPrice), dressPctOf(d.boutique.id));
      if (body.mrp != null && Number(body.mrp) < price) return fail(400, `MRP can’t be less than what customers pay (${rupees(price)}).`, 'validation_failed', { mrp: `MRP can’t be less than ${rupees(price)}.` });
      const { mrp, photos: _p, ...rest } = body as Partial<FakeDress> & { mrp?: number | null };
      Object.assign(d, rest);
      if (keys.includes('mrp') || keys.includes('vendorPrice')) d.mrp = mrp ?? price;
      const message = keys.length === 1 && keys[0] === 'live' ? (d.live ? `${d.name} is live in the shop.` : `${d.name} is hidden from customers.`) : `${d.name} saved.`;
      log(`${message.replace(/\.$/, '')} (${d.boutique.name})`, 'dress.update');
      return ok(dressOut(d), message);
    }
    if (action === 'approve' && method === 'POST') {
      if (d.approval === 'approved') return fail(400, 'This dress is already approved.', 'already_approved');
      Object.assign(d, { approval: 'approved', rejectReason: null });
      log(`Approved ${d.name} (${d.boutique.name})`, 'dress.approve');
      return ok(dressOut(d), `${d.name} approved · customers can buy it now.`);
    }
    if (action === 'reject' && method === 'POST') {
      Object.assign(d, { approval: 'rejected', rejectReason: String(body.reason) });
      log(`Rejected ${d.name} (${d.boutique.name}): ${String(body.reason)}`, 'dress.reject');
      return ok(dressOut(d), `${d.name} rejected · the boutique sees your reason.`);
    }
    if (!action && method === 'DELETE') {
      dresses = dresses.filter(x => x !== d);
      log(`Removed ${d.name} (${d.boutique.name})`, 'dress.remove');
      return ok(null, `${d.name} removed.`);
    }
  }

  if (path === '/admin/dress-orders' && method === 'GET') {
    const status = q.get('status');
    const asked = status === 'open' ? ['placed', 'packed', 'shipped'] : (status?.split(',').filter(s => (DRESS_ORDER_STATUSES as string[]).includes(s)) ?? []);
    const search = (q.get('search') ?? '').toLowerCase();
    const rows = dressOrders.filter(
      o =>
        (asked.length ? asked.includes(o.status) : o.status !== 'unpaid') &&
        (!q.get('boutiqueId') || o.lines.some(l => l.boutique.id === q.get('boutiqueId'))) &&
        (!q.get('customerId') || o.customer.id === q.get('customerId')) &&
        inDay(o.createdAt, q.get('from'), q.get('to')) &&
        (!search || [o.id, o.customer.name, o.customer.phone ?? '', ...o.lines.flatMap(l => [l.name, l.boutique.name])].some(v => v.toLowerCase().includes(search))),
    );
    return pageOf(rows, q);
  }
  const om = path.match(/^\/admin\/dress-orders\/([^/]+)(\/actions)?$/);
  if (!om) return null;
  const o = dressOrders.find(x => x.id === om[1]);
  if (!o) return fail(404, 'We couldn’t find this order.', 'not_found');
  if (!om[2] && method === 'GET') return ok(o);
  if (!om[2] || method !== 'POST') return null;
  const movedOn = () => fail(409, 'This order has already moved on. Pull down to refresh.', 'order_status');
  const now = new Date().toISOString();
  let message: string;
  switch (body.action) {
    case 'assignAgent': {
      if (o.status !== 'placed' && o.status !== 'packed') return fail(400, 'This order has already moved on. Pull down to refresh.', 'order_status');
      if (!settings.deliveryPartners) return fail(400, 'Delivery partners are switched off. The boutique delivers this order itself.', 'delivery_partners_off');
      const a = agents.find(x => x.id === body.agentId && x.active);
      if (!a) return fail(404, 'We couldn’t find this delivery partner.', 'not_found');
      o.agent = agentRef(a.id);
      message = `${a.name} will pick up ${o.id}.`;
      break;
    }
    case 'packed':
      if (o.status !== 'placed') return movedOn();
      for (const l of o.lines) l.packedAt ??= now;
      Object.assign(o, { status: 'packed', packedAt: now });
      message = `#${o.id} marked packed.`;
      break;
    case 'pickedUp':
      if (o.status === 'placed') return fail(400, 'Every boutique has to pack its part before the pickup.', 'not_packed');
      if (o.status !== 'packed') return movedOn();
      if (settings.deliveryPartners && !o.agent) return fail(400, `Assign a delivery partner to ${o.id} first.`, 'agent_needed');
      Object.assign(o, { status: 'shipped', shippedAt: now });
      message = `#${o.id} picked up · on the way to the customer.`;
      break;
    case 'delivered':
      if (o.status !== 'shipped') return movedOn();
      Object.assign(o, { status: 'delivered', deliveredAt: now });
      creditDressDelivery(o);
      message = `#${o.id} delivered · ${rupees(o.earning ?? 0)} added to the boutiques’ wallets.`;
      break;
    case 'cancel': {
      if (o.status === 'delivered' || o.status === 'cancelled' || o.status === 'unpaid') return movedOn();
      Object.assign(o, { status: 'cancelled', cancelledAt: now, cancelReason: String(body.reason) });
      for (const l of o.lines) {
        const d = dresses.find(x => x.id === l.dressId);
        if (d) Object.assign(d, { stock: d.stock + l.qty, sold: Math.max(0, d.sold - l.qty) });
      }
      const left = (o.payments ?? []).reduce((t, p) => t + (p.status === 'paid' ? p.amount - p.refunded : 0), 0);
      const amount = Math.min(left, body.refund === undefined ? left : Number(body.refund));
      let rest = amount;
      for (const p of o.payments ?? []) {
        const take = Math.min(rest, p.amount - p.refunded);
        if (take > 0) refundOf(o, p, take, String(body.reason));
        rest -= take;
      }
      message = amount > 0 ? `#${o.id} cancelled · ${rupees(amount)} will be refunded.` : `#${o.id} cancelled.`;
      break;
    }
    default:
      return fail(400, 'Choose what to do with this order.', 'validation_failed');
  }
  log(`${message.replace(/\.$/, '')} (by the admin)`, `dressOrder.${String(body.action)}`);
  return ok(o, message);
}

export async function fakeFetch(input: RequestInfo | URL, init: RequestInit = {}): Promise<Response> {
  if (fakeApiState.down) throw new TypeError('Failed to fetch');
  const url = new URL(typeof input === 'string' ? input : input instanceof URL ? input.href : input.url);
  if (url.host === 'routes.googleapis.com') return googleRoute(JSON.parse(String(init.body)) as Record<string, unknown>);
  const path = url.pathname.replace(/^\/api/, '');
  // A multipart upload: its fields as plain values (the file stays a File).
  const body =
    typeof init.body === 'string'
      ? (JSON.parse(init.body) as Record<string, unknown>)
      : init.body instanceof FormData
        ? Object.fromEntries(init.body.entries())
        : {};
  const method = (init.method ?? 'GET').toUpperCase();
  fakeApiState.calls.push(`${method} ${path}`);
  return route(method, path, url.searchParams, body);
}

resetFakeApi();
