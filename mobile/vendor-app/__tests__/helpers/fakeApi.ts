/* eslint-env jest */
import { BANK_ACCOUNT_PATTERN, IFSC_PATTERN, RATE_CARDS, shortName, type BankAccount, type RateCard, type WalletEntryView, type WalletSummary } from '../../src/contract';
import type { MyBoutique } from '../../src/services/api/api';
import { clearSession, saveSession } from '../../src/services/api/session';
import { fakeDressStep, fakeUpload, partnerDressesRoute, resetFakeDresses } from './fakeDresses';
import { fakeOrders, partnerOrdersRoute, resetFakeOrders } from './fakeOrders';

/**
 * An in-memory copy of the partner API for the tests (same routes, shapes and messages as backend/).
 * Every test starts logged out; Sri Vani (9876543210) is an approved partner, any other number is new.
 * The settings and services come from global.__testConfig.
 */
type Partner = { id: string; phone: string; status: 'pending' | 'approved' | 'rejected' | 'blocked'; boutique: MyBoutique | null };

export const TEST_OTP = '1234';
const tokenOf = (p: Partner) => `test-access-${p.id}`;

/** A phone's push token saved for a partner (POST /devices; logout with deviceToken removes it). */
type Device = { token: string; platform: string; partnerId: string };

export const fakeApi: { partners: Partner[]; selfSignup: boolean; down: boolean; seq: number; calls: string[]; gateway: 'test' | 'razorpay'; devices: Device[] } = {
  gateway: 'test',
  devices: [],
  partners: [],
  selfSignup: true,
  down: false,
  seq: 0,
  calls: [],
};

const copyCard = (c: RateCard): RateCard => ({
  prices: { ...c.prices },
  designCharges: Object.fromEntries(Object.entries(c.designCharges).map(([k, v]) => [k, { ...v }])),
});
const ORIGINAL_CARD = copyCard(RATE_CARDS['sri-vani']!);

function boutiqueOf(id: string, fields: { name: string; ownerName: string; address: string; area: string; phone: string; code: string }, status: Partner['status']): MyBoutique {
  return {
    id,
    ...fields,
    tagline: null,
    city: 'Hyderabad',
    tags: [],
    styles: [],
    rating: 0,
    reviewsCount: 0,
    priceFrom: null,
    sameDayVisit: true,
    fastrack: false,
    offer: null,
    deliveryDays: { min: 3, max: 4 },
    image: null,
    online: false,
    ownerAvatar: null,
    since: null,
    ordersDone: 0,
    onTimePct: null,
    rateCard: { prices: {}, designCharges: {} },
    status,
    email: null,
    about: null,
    pincode: null,
    timings: { opensAt: '10:00 AM', closesAt: '8:00 PM', closedOn: [] },
    rejectReason: null,
    gallery: [],
    bookingsDone: 0,
    freeBookingsLeft: 3,
    deposit: { amount: 2000, status: 'notDue', paidOn: null, method: null, note: null },
    walletBalance: 0,
    bank: null,
  };
}

/* ─── Wallet (Phase 6): the backend's rules and messages ─────── */

const SRI_VANI_BANK: BankAccount = { holder: 'Lakshmi Devi', name: 'HDFC Bank', account: '50100234564417', ifsc: 'HDFC0001234' };
const rupee = (n: number) => `₹${n.toLocaleString('en-IN')}`;
const entry = (id: string, kind: WalletEntryView['kind'], amount: number, balanceAfter: number, createdAt: string, extra: Partial<WalletEntryView> = {}): WalletEntryView => ({
  id, kind, amount, balanceAfter, order: null, withdrawal: null, note: null, createdAt, ...extra,
});
/** Sri Vani's wallet as the design shows it: ₹12,400, one of 2 withdrawals used this week. */
export const fakeWallet: {
  withdrawalsThisWeek: number;
  processing: number;
  today: WalletSummary['today'];
  months: WalletSummary['months'];
  entries: WalletEntryView[];
  seq: number;
} = { withdrawalsThisWeek: 0, processing: 0, today: { earnings: 0, orders: 0 }, months: [], entries: [], seq: 0 };

function resetFakeWallet() {
  fakeWallet.withdrawalsThisWeek = 1;
  fakeWallet.processing = 0;
  fakeWallet.seq = 1001;
  fakeWallet.today = { earnings: 2850, orders: 2 };
  fakeWallet.months = [
    ['2026-07', 24800, 4376, 19], ['2026-08', 28600, 5047, 22], ['2026-09', 31200, 5506, 24],
    ['2026-10', 35900, 6335, 28], ['2026-11', 33400, 5894, 26], ['2026-12', 40970, 7230, 32],
  ].map(([month, earnings, commission, orders]) => ({ month: month as string, earnings: earnings as number, commission: commission as number, orders: orders as number }));
  fakeWallet.entries = [
    entry('we-4', 'earning', 1530, 12400, '2026-11-28T12:00:00.000Z', { order: { id: 'MB1014', title: 'Kurthi Set', customer: 'Anitha R', orderValue: 1800, commission: 270, cashKept: 0 } }),
    entry('we-3', 'withdrawal', -9850, 10870, '2026-12-01T05:00:00.000Z', { withdrawal: { id: 'WD1001', status: 'paid', reference: 'UTR881203', rejectReason: null } }),
    entry('we-2', 'earning', 560, 20720, '2026-11-27T12:00:00.000Z', { order: { id: 'MB1011', title: 'Gown', customer: 'Sneha Reddy', orderValue: 1900, commission: 285, cashKept: 1140 } }),
    entry('we-1', 'earning', 1275, 20160, '2026-11-25T12:00:00.000Z', { order: { id: 'MB1008', title: 'Blouse × 2', customer: 'Divya K', orderValue: 1500, commission: 225, cashKept: 0 } }),
  ];
}

function walletOf(b: MyBoutique, perWeek: number): WalletSummary {
  return {
    balance: b.walletBalance,
    withdrawalsThisWeek: fakeWallet.withdrawalsThisWeek,
    withdrawalsPerWeek: perWeek,
    resetsOn: '2026-12-28',
    processing: fakeWallet.processing,
    bank: b.bank,
    today: fakeWallet.today,
    month: { earnings: fakeWallet.months[5]!.earnings, commission: fakeWallet.months[5]!.commission, orders: fakeWallet.months[5]!.orders },
    months: fakeWallet.months,
  };
}

/** The customer confirmed a delivery: the earning goes into the wallet (the cash she paid is taken off). */
export function creditFakeWallet(phone: string, amount: number, order: NonNullable<WalletEntryView['order']>) {
  const b = fakeApi.partners.find(p => p.phone === phone)?.boutique;
  if (!b) return;
  b.walletBalance += amount;
  fakeWallet.entries.unshift(entry(`we-${++fakeWallet.seq}`, 'earning', amount, b.walletBalance, new Date().toISOString(), { order }));
}

export function resetFakeApi() {
  fakeGoogle.routeCalls = 0;
  resetFakeWallet();
  fakeApi.gateway = 'test';
  fakeApi.selfSignup = true;
  fakeApi.down = false;
  fakeApi.seq = 0;
  fakeApi.calls = [];
  fakeApi.devices = [];
  const sriVani = boutiqueOf(
    'sri-vani',
    { name: 'Sri Vani Boutique', ownerName: 'Lakshmi Devi', address: 'Road No. 10, Jubilee Hills', area: 'Jubilee Hills', phone: '9876543210', code: 'TLR2456' },
    'approved',
  );
  Object.assign(sriVani, {
    walletBalance: 12400,
    bank: { ...SRI_VANI_BANK },
    rating: 4.8,
    reviewsCount: 3200,
    since: 2014,
    online: true,
    ownerAvatar: 'asset:person/lakshmi',
    image: 'asset:cover/sri-vani',
    rateCard: copyCard(ORIGINAL_CARD),
    gallery: [
      { id: 'ph-1', url: 'asset:gallery/shopInside', caption: 'Inside the boutique' },
      { id: 'ph-2', url: 'asset:gallery/redBlouse', caption: 'Red blouse' },
    ],
  });
  fakeApi.partners = [{ id: 'ptn-sri-vani', phone: '9876543210', status: 'approved', boutique: sriVani }];
  resetFakeOrders();
  resetFakeDresses();
  clearSession();
}

/** Our team moves Sri Vani's dress order on (admin panel); delivered puts her earning in the wallet. */
export function dressStep(id: string, to: Parameters<typeof fakeDressStep>[1]) {
  fakeDressStep(id, to, (amount, order) => creditFakeWallet('9876543210', amount, order));
}

/** Sri Vani's saved login, for tests that open a screen directly (the app starts on the boutique). */
export function logInSriVani() {
  saveSession({ accessToken: 'test-access-ptn-sri-vani', refreshToken: 'test-refresh-ptn-sri-vani-000000000000' });
}

const json = (status: number, body: unknown) => new Response(JSON.stringify(body), { status, headers: { 'content-type': 'application/json' } });
const ok = (data: unknown, message?: string) => json(200, message ? { data, message } : { data });
const fail = (status: number, message: string, code: string, fields?: Record<string, string>) => json(status, { message, code, ...(fields ? { fields } : {}) });

function route(method: string, path: string, headers: Headers, body: Record<string, unknown>, form: FormData | null, query: URLSearchParams): Response {
  if (method === 'GET' && path === '/config') return ok((globalThis as unknown as { __testConfig: unknown }).__testConfig);

  if (method === 'POST' && path === '/auth/otp/request') {
    const digits = String(body.phone ?? '').replace(/\D/g, '');
    if (!/^[6-9]\d{9}$/.test(digits)) return fail(422, 'Please check the highlighted details and try again.', 'validation_failed', { phone: 'Enter a valid 10-digit mobile number.' });
    const p = fakeApi.partners.find(x => x.phone === digits);
    if (!p && !fakeApi.selfSignup) return fail(403, 'This number isn’t registered as a partner. Please contact our team to join.', 'partner_not_registered');
    if (p?.status === 'blocked') return fail(403, 'Your partner account is blocked. Please contact support.', 'account_blocked');
    if (p?.status === 'rejected') return fail(403, 'Your boutique wasn’t approved. Please contact our team.', 'account_rejected');
    return ok({ phone: `+91${digits}`, expiresInSeconds: 300, resendInSeconds: 30, testOtp: TEST_OTP }, 'We sent a 4-digit code.');
  }
  if (method === 'POST' && path === '/auth/otp/verify') {
    const phone = String(body.phone ?? '').replace(/\D/g, '');
    if (body.code !== TEST_OTP) return fail(400, 'That code isn’t right. 2 tries left.', 'otp_wrong');
    let p = fakeApi.partners.find(x => x.phone === phone);
    const isNew = !p;
    if (!p) {
      p = { id: `ptn-${++fakeApi.seq}`, phone, status: 'pending', boutique: null };
      fakeApi.partners.push(p);
    }
    return ok({ accessToken: tokenOf(p), refreshToken: `test-refresh-${p.id}-000000000000`, isNew, account: { id: p.id, phone: p.phone, name: p.boutique?.ownerName ?? null } });
  }
  if (method === 'POST' && path === '/auth/logout') {
    if (typeof body.deviceToken === 'string') fakeApi.devices = fakeApi.devices.filter(d => d.token !== body.deviceToken);
    return ok(null, 'You’re logged out.');
  }
  if (path === '/devices' && method === 'POST') {
    const token = headers.get('authorization')?.replace(/^Bearer /, '');
    const me = fakeApi.partners.find(p => tokenOf(p) === token);
    if (!me) return fail(401, 'Your session has ended. Please log in again.', 'unauthorized');
    fakeApi.devices = [...fakeApi.devices.filter(d => d.token !== body.token), { token: String(body.token), platform: String(body.platform), partnerId: me.id }];
    return json(201, { data: { platform: body.platform } });
  }

  if (path === '/uploads' && method === 'POST') {
    const token = headers.get('authorization')?.replace(/^Bearer /, '');
    if (!fakeApi.partners.some(p => tokenOf(p) === token)) return fail(401, 'Your session has ended. Please log in again.', 'unauthorized');
    const res = fakeUpload();
    return json(res.status, res.body);
  }

  if (path.startsWith('/partner/')) {
    const token = headers.get('authorization')?.replace(/^Bearer /, '');
    const me = fakeApi.partners.find(p => tokenOf(p) === token);
    if (!me) return fail(401, 'Your session has ended. Please log in again.', 'unauthorized');
    const settings = (globalThis as unknown as { __testConfig: { settings: Parameters<typeof partnerOrdersRoute>[4] } }).__testConfig.settings;
    const order = partnerOrdersRoute(method, path, body, me, settings);
    if (order) return json(order.status, order.body);
    if (path === '/partner/boutique' && method === 'GET') return ok({ status: me.status, boutique: me.boutique });
    if (path === '/partner/boutique' && method === 'POST') {
      if (me.boutique) return fail(400, 'You’ve already sent your boutique’s details.', 'boutique_exists');
      const name = String(body.name ?? '').trim();
      if (fakeApi.partners.some(p => p.boutique?.name.toLowerCase() === name.toLowerCase())) {
        return fail(422, `“${name}” is already on My Boutique. Please use your boutique’s full name.`, 'validation_failed', { name: `“${name}” is already on My Boutique. Please use your boutique’s full name.` });
      }
      me.boutique = boutiqueOf(
        name.toLowerCase().replace(/[^a-z0-9]+/g, '-'),
        { name, ownerName: String(body.ownerName), address: String(body.address), area: String(body.area), phone: me.phone, code: `TLR${9000 + fakeApi.partners.length}` },
        me.status,
      );
      return json(201, { data: me.boutique, message: `Thanks! We’re checking ${name}. We’ll let you know once it’s approved.` });
    }
    if (!me.boutique) return fail(404, 'Please send your boutique’s details first.', 'not_found');
    const dress = partnerDressesRoute(method, path, body, me.status === 'approved');
    if (dress) return json(dress.status, dress.body);
    if (path === '/partner/bank' && method === 'PUT') {
      const fields: Record<string, string> = {};
      const account = String(body.account ?? '').replace(/\s/g, '');
      const ifsc = String(body.ifsc ?? '').trim().toUpperCase();
      if (String(body.holder ?? '').trim().length < 2) fields.holder = 'Enter the name on the account.';
      if (String(body.name ?? '').trim().length < 2) fields.name = 'Enter the bank’s name.';
      if (!BANK_ACCOUNT_PATTERN.test(account)) fields.account = 'Enter the account number (9–18 digits).';
      if (!IFSC_PATTERN.test(ifsc)) fields.ifsc = 'Enter the IFSC like HDFC0001234.';
      if (Object.keys(fields).length) return fail(422, 'Please check the highlighted details and try again.', 'validation_failed', fields);
      me.boutique.bank = { holder: String(body.holder).trim(), name: String(body.name).trim(), account, ifsc };
      return ok(me.boutique.bank, 'Bank account saved · your withdrawals go here.');
    }
    // Reviews (Phase 9): rated orders, newest first, 15 a page, with the star summary — like GET /partner/reviews.
    if (path === '/partner/reviews' && method === 'GET') {
      const rated = fakeOrders.list
        .filter(o => o.rating)
        .map(o => ({ orderId: o.id, boutique: { id: me.boutique?.id ?? '', name: me.boutique?.name ?? '' }, customerName: shortName(o.customer.name), rating: o.rating!, text: o.review, title: o.title, hidden: false, createdAt: o.deliveredAt ?? o.createdAt }))
        .sort((x, y) => y.createdAt.localeCompare(x.createdAt));
      const page = Number(query.get('page') ?? 1);
      const limit = Number(query.get('limit') ?? 15);
      const stars = { 1: 0, 2: 0, 3: 0, 4: 0, 5: 0 } as Record<1 | 2 | 3 | 4 | 5, number>;
      for (const r of rated) stars[Math.round(r.rating) as 1 | 2 | 3 | 4 | 5] += 1;
      const rating = rated.length ? Math.round((rated.reduce((t, r) => t + r.rating, 0) / rated.length) * 10) / 10 : 0;
      return json(200, { data: rated.slice((page - 1) * limit, page * limit), meta: { page, limit, total: rated.length, totalPages: Math.max(1, Math.ceil(rated.length / limit)), summary: { rating, count: rated.length, stars } } });
    }
    if (path.startsWith('/partner/wallet')) {
      if (me.status !== 'approved') return fail(403, 'Your boutique is waiting for approval. We’ll let you know once it’s live.', 'partner_pending');
      const b = me.boutique;
      if (path === '/partner/wallet' && method === 'GET') return ok(walletOf(b, settings.withdrawalsPerWeek));
      if (path === '/partner/wallet/entries' && method === 'GET') {
        const page = Number(query.get('page') ?? 1);
        const limit = Number(query.get('limit') ?? 15);
        const items = fakeWallet.entries.slice((page - 1) * limit, page * limit);
        return json(200, { data: items, meta: { page, limit, total: fakeWallet.entries.length, totalPages: Math.max(1, Math.ceil(fakeWallet.entries.length / limit)) } });
      }
      if (path === '/partner/wallet/withdraw' && method === 'POST') {
        if (b.walletBalance <= 0) return fail(400, 'There’s nothing in your wallet to withdraw yet.', 'wallet_empty');
        if (!b.bank) return fail(400, 'Add your bank account first · we pay withdrawals only to your own account.', 'bank_missing');
        if (fakeWallet.withdrawalsThisWeek >= settings.withdrawalsPerWeek) return fail(400, `You can withdraw ${settings.withdrawalsPerWeek === 1 ? 'once' : `${settings.withdrawalsPerWeek} times`} a week · next from Mon, 28 Dec.`, 'withdraw_limit');
        const amount = typeof body.amount === 'number' ? body.amount : b.walletBalance;
        const id = `WD${++fakeWallet.seq}`;
        b.walletBalance -= amount;
        fakeWallet.withdrawalsThisWeek += 1;
        fakeWallet.processing += amount;
        fakeWallet.entries.unshift(entry(`we-${fakeWallet.seq}`, 'withdrawal', -amount, b.walletBalance, new Date().toISOString(), { withdrawal: { id, status: 'requested', reference: null, rejectReason: null } }));
        const withdrawal = { id, boutique: { id: b.id, name: b.name }, amount, status: 'requested', bank: b.bank, reference: null, rejectReason: null, requestedAt: new Date().toISOString(), settledAt: null };
        return ok({ withdrawal, wallet: walletOf(b, settings.withdrawalsPerWeek) }, `Withdrawal of ${rupee(amount)} requested · reaches ${b.bank.name.split(' ')[0]} ··${b.bank.account.slice(-4)} in 1–2 working days.`);
      }
    }
    if (path === '/partner/deposit/checkout' && method === 'POST') {
      const d = me.boutique.deposit;
      if (d.status !== 'due' || d.amount <= 0) return fail(400, 'There’s no security deposit to pay right now.', 'deposit_not_due');
      return ok({
        paymentId: `p-deposit-${me.boutique.id}`,
        gateway: fakeApi.gateway,
        keyId: fakeApi.gateway === 'razorpay' ? 'rzp_test_key' : null,
        gatewayOrderId: `order_test_deposit_${me.boutique.id}`,
        amount: d.amount,
        amountPaise: d.amount * 100,
        currency: 'INR',
        name: 'My Boutique',
        description: 'Security deposit',
        prefill: { name: me.boutique.ownerName, contact: `+91${me.phone}` },
      });
    }
    if (path === '/partner/deposit/checkout/verify' && method === 'POST') {
      const okSignature = body.signature === 'test' ? /^pay_test_/.test(String(body.gatewayPaymentId)) : body.signature === 'rzp-signature';
      if (!okSignature) return fail(400, 'We couldn’t confirm this payment. If money left your account, it comes back within 5–7 days.', 'payment_not_verified');
      const d = me.boutique.deposit;
      if (d.status !== 'due') return ok({ status: me.status, boutique: me.boutique }, 'Your deposit was already settled · this payment will be refunded.');
      me.boutique.deposit = { ...d, status: 'paid', paidOn: new Date().toISOString(), method: 'razorpay', note: 'Paid in the partner app · UPI' };
      return ok({ status: me.status, boutique: me.boutique }, `Security deposit ₹${d.amount.toLocaleString('en-IN')} paid · you can take new orders again.`);
    }
    if (path === '/partner/boutique' && method === 'PATCH') {
      if (body.online === true && me.status !== 'approved') return fail(400, 'You can go online once your boutique is approved.', 'not_approved');
      Object.assign(me.boutique, body);
      return ok(me.boutique, 'Profile saved.');
    }
    if (path === '/partner/prices' && method === 'PUT') {
      me.boutique.rateCard = copyCard(body as unknown as RateCard);
      return ok(me.boutique.rateCard, 'Prices saved · customers see them now.');
    }
    if (path === '/partner/photos' && method === 'POST') {
      const photo = { id: `ph-new-${++fakeApi.seq}`, url: `https://photos.example.com/up-${fakeApi.seq}.jpg`, caption: captionOf(form) };
      me.boutique.gallery.push(photo);
      return json(201, { data: photo, message: 'Photo added to your gallery.' });
    }
  }
  return fail(404, 'This page or action doesn’t exist.', 'route_not_found');
}

/** React Native's FormData keeps its parts in `_parts` ([name, value] pairs). */
const captionOf = (form: FormData | null) => {
  const parts = (form as unknown as { _parts?: [string, unknown][] } | null)?._parts ?? [];
  return String(parts.find(([k]) => k === 'caption')?.[1] ?? '');
};

export const partnerOf = (phone: string) => fakeApi.partners.find(p => p.phone === phone);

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

/** Google's Routes API: a straight road from the origin to the destination, 1 minute per 300 m. */
export const fakeGoogle = { routeCalls: 0 };
function googleRoute(body: Record<string, unknown>): Response {
  fakeGoogle.routeCalls += 1;
  const at = (w: unknown) => (w as { location: { latLng: { latitude: number; longitude: number } } }).location.latLng;
  const a = at(body.origin);
  const b = at(body.destination);
  const mid: [number, number] = [(a.latitude + b.latitude) / 2, (a.longitude + b.longitude) / 2];
  const metres = Math.hypot((b.latitude - a.latitude) * 111320, (b.longitude - a.longitude) * 111320 * Math.cos((a.latitude * Math.PI) / 180));
  const encodedPolyline = encodePolyline([[a.latitude, a.longitude], mid, [b.latitude, b.longitude]]);
  return new Response(JSON.stringify({ routes: [{ polyline: { encodedPolyline }, duration: `${Math.round(metres / 5)}s` }] }), { status: 200, headers: { 'Content-Type': 'application/json' } });
}

export async function fakeFetch(input: RequestInfo | URL, init: RequestInit = {}): Promise<Response> {
  const url = new URL(typeof input === 'string' ? input : input instanceof URL ? input.href : input.url);
  if (url.host === 'routes.googleapis.com') return googleRoute(JSON.parse(String(init.body)) as Record<string, unknown>);
  const path = url.pathname.replace(/^\/api/, '');
  const method = (init.method ?? 'GET').toUpperCase();
  fakeApi.calls.push(`${method} ${path}`);
  if (fakeApi.down) throw new TypeError('Network request failed');
  const form = init.body instanceof FormData ? init.body : null;
  const body = typeof init.body === 'string' ? (JSON.parse(init.body) as Record<string, unknown>) : {};
  return route(method, path, new Headers(init.headers), body, form, url.searchParams);
}
