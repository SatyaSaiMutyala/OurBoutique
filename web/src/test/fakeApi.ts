import { APP_SETTINGS, DEFAULT_CONTENT, DEFAULT_COUPONS, DEFAULT_SERVICES, RATE_CARDS, type AppConfig, type AppContent, type BoutiqueCard, type BoutiqueDetail, type NotificationView, type ReviewView } from '../contract';
import { SAMPLE_BOUTIQUES } from '../data/boutiques';
import { addresses as SAMPLE_ADDRESSES, currentUser } from '../data/user';
import { saveSession } from '../services/api/session';
import { dressOrdersRoute, resetFakeDresses, shopRoute } from './fakeDresses';
import { fakeOrders, moveRewards, ordersRoute, resetFakeOrders, rewardsOf, TEST_SCRATCH_WIN } from './fakeOrders';

/**
 * An in-memory copy of the API for the tests (same routes, shapes and messages as backend/), so the
 * website is tested end to end without a server. Priya (the sample customer) is logged in at the
 * start of every test; `fetch` is replaced in setup.ts.
 */
type Address = { id: string; label: 'Home' | 'Work' | 'Other'; flat: string | null; line1: string; area: string; city: string; pincode: string; latitude?: number | null; longitude?: number | null; isDefault: boolean };
type Customer = { id: string; phone: string; name: string | null; email: string | null; area: string | null; city: string | null; referralCode: string; joinedOn: string; addresses: Address[]; saved: string[]; pushOn: boolean; inbox: NotificationView[] };

export const TEST_OTP = '1234';
const tokenOf = (c: Customer) => `test-access-${c.id}`;

export const fakeApi: { config: AppConfig; customers: Customer[]; boutiques: BoutiqueDetail[]; reviews: ReviewView[]; down: boolean; seq: number } = {
  config: freshConfig(),
  customers: [],
  boutiques: [],
  reviews: [],
  down: false,
  seq: 0,
};

/** The sample boutiques as the API sends them (photos are plain URLs here). */
const ORIGINAL_CARDS = Object.fromEntries(Object.entries(RATE_CARDS).map(([id, card]) => [id, structuredClone(card)]));
function sampleBoutiques(): BoutiqueDetail[] {
  return SAMPLE_BOUTIQUES.map(b => ({
    id: b.id,
    name: b.name,
    tagline: null,
    address: b.address,
    area: b.area,
    city: 'Hyderabad',
    tags: [...b.tags],
    styles: [...b.categories],
    rating: b.rating,
    reviewsCount: b.reviewsCount,
    distanceKm: b.distanceKm,
    priceFrom: b.priceFrom,
    sameDayVisit: b.homeVisitToday,
    fastrack: b.fastrack,
    offer: b.offer ?? null,
    deliveryDays: { min: Number(b.deliveryDays[0]), max: Number(b.deliveryDays[2]) },
    image: b.image,
    online: true,
    ownerName: b.owner,
    ownerAvatar: b.ownerAvatar,
    since: b.since,
    ordersDone: b.ordersDone,
    onTimePct: b.onTimePct,
    rateCard: structuredClone(ORIGINAL_CARDS[b.id] ?? ORIGINAL_CARDS['sri-vani']!),
    about: null,
    timings: { opensAt: '10:00 AM', closesAt: '8:00 PM', closedOn: [] },
    gallery: b.gallery.map((url, i) => ({ id: `${b.id}-p${i + 1}`, url, caption: '' })),
  }));
}
const cardOf = ({ about: _a, timings: _t, gallery: _g, ...card }: BoutiqueDetail): BoutiqueCard => card;

function freshConfig(): AppConfig {
  return { settings: structuredClone(APP_SETTINGS), services: structuredClone([...DEFAULT_SERVICES]), coupons: structuredClone([...DEFAULT_COUPONS]), content: structuredClone(DEFAULT_CONTENT) as AppContent };
}

/** Back to the start: Priya with her two addresses, logged in. */
export function resetFakeApi() {
  fakeApi.config = freshConfig();
  Object.assign(fakeGoogle, { suggestCalls: 0, detailCalls: 0, geocodeCalls: 0, routeCalls: 0 });
  fakeApi.boutiques = sampleBoutiques();
  fakeApi.reviews = [
    { orderId: 'MB1011', boutique: { id: 'sri-vani', name: 'Sri Vani Boutique' }, customerName: 'Sneha R.', rating: 5, text: 'Beautiful gown, loved the finishing!', title: 'Gown', hidden: false, createdAt: '2026-12-13T13:30:00.000Z' },
    { orderId: 'MB1008', boutique: { id: 'sri-vani', name: 'Sri Vani Boutique' }, customerName: 'Divya K.', rating: 4, text: null, title: 'Blouse', hidden: false, createdAt: '2026-11-25T06:30:00.000Z' },
  ];
  fakeApi.down = false;
  fakeApi.seq = 0;
  const priya: Customer = {
    id: 'cus-priya',
    phone: currentUser.phone,
    name: currentUser.fullName,
    email: 'priya.sharma@example.com',
    area: currentUser.area,
    city: currentUser.city,
    referralCode: currentUser.referralCode,
    joinedOn: '2025-08-14T04:50:00.000Z',
    addresses: SAMPLE_ADDRESSES.map(a => ({ id: a.id, label: a.label, flat: null, line1: a.line1, area: a.area, city: a.city, pincode: a.pincode, isDefault: !!a.isDefault })),
    saved: [],
    pushOn: true,
    inbox: [
      { id: 'nt-2', title: 'Your order is on the way', body: '#MB1042 · Lehenga Stitching', data: { kind: 'order', id: 'MB1042' }, readAt: null, createdAt: '2026-12-24T10:30:00.000Z' },
      { id: 'nt-1', title: 'Welcome to My Style Boutique', body: 'Book a tailor at home in two taps.', data: { kind: 'broadcast' }, readAt: '2026-12-20T05:00:00.000Z', createdAt: '2026-12-20T04:30:00.000Z' },
    ],
  };
  fakeApi.customers = [priya];
  resetFakeOrders();
  resetFakeDresses();
  saveSession({ accessToken: tokenOf(priya), refreshToken: 'test-refresh-token-0000000000' });
}

const json = (status: number, body: unknown) => new Response(JSON.stringify(body), { status, headers: { 'content-type': 'application/json' } });
const ok = (data: unknown, message?: string) => json(200, message ? { data, message } : { data });
const fail = (status: number, message: string, code: string, fields?: Record<string, string>) => json(status, { message, code, ...(fields ? { fields } : {}) });

const profileOf = (c: Customer) => ({ id: c.id, phone: c.phone, name: c.name, email: c.email, area: c.area, city: c.city, referralCode: c.referralCode, rewardsBalance: rewardsOf(c.id).balance, joinedOn: c.joinedOn, pushOn: c.pushOn });
const ordered = (list: Address[]) => [...list].sort((a, b) => Number(b.isDefault) - Number(a.isDefault));

function checkAddress(body: Record<string, unknown>, partial: boolean) {
  const fields: Record<string, string> = {};
  const str = (k: string) => (typeof body[k] === 'string' ? (body[k] as string).trim() : undefined);
  if ((!partial || body.line1 !== undefined) && (str('line1') ?? '').length < 3) fields.line1 = 'Please enter the house and street.';
  if ((!partial || body.area !== undefined) && (str('area') ?? '').length < 2) fields.area = 'Please enter at least 2 characters.';
  if ((!partial || body.pincode !== undefined) && !/^\d{6}$/.test(str('pincode') ?? '')) fields.pincode = 'Enter the 6-digit PIN code.';
  return Object.keys(fields).length ? fail(422, 'Please check the highlighted details and try again.', 'validation_failed', fields) : null;
}

function route(method: string, path: string, headers: Headers, body: Record<string, unknown>, q: URLSearchParams, form?: FormData): Response {
  if (method === 'GET' && path === '/config') return ok(fakeApi.config);
  const shop = shopRoute(method, path);
  if (shop) return json(shop.status, shop.body);
  if (method === 'GET' && path === '/boutiques') {
    const limit = Number(q.get('limit') ?? 15);
    const page = Number(q.get('page') ?? 1);
    const rows = fakeApi.boutiques.map(cardOf);
    return json(200, { data: rows.slice((page - 1) * limit, page * limit), meta: { page, limit, total: rows.length, totalPages: Math.max(1, Math.ceil(rows.length / limit)) } });
  }
  // A boutique's reviews (visible ones, 15 a page, with the star summary in meta).
  const rv = path.match(/^\/boutiques\/([^/]+)\/reviews$/);
  if (rv && method === 'GET') {
    const id = decodeURIComponent(rv[1]!);
    if (!fakeApi.boutiques.some(b => b.id === id)) return fail(404, 'We couldn’t find this boutique.', 'not_found');
    const items = fakeApi.reviews.filter(r => r.boutique.id === id);
    const page = Number(q.get('page') ?? 1);
    const limit = Number(q.get('limit') ?? 15);
    const stars = { 1: 0, 2: 0, 3: 0, 4: 0, 5: 0 } as Record<1 | 2 | 3 | 4 | 5, number>;
    for (const r of items) stars[r.rating as 1 | 2 | 3 | 4 | 5] += 1;
    const rating = items.length ? Math.round((items.reduce((t, r) => t + r.rating, 0) / items.length) * 10) / 10 : 0;
    return json(200, {
      data: items.slice((page - 1) * limit, page * limit),
      meta: { page, limit, total: items.length, totalPages: Math.max(1, Math.ceil(items.length / limit)), summary: { rating, count: items.length, stars } },
    });
  }
  const bm = path.match(/^\/boutiques\/([^/]+)$/);
  if (method === 'GET' && bm) {
    const b = fakeApi.boutiques.find(x => x.id === decodeURIComponent(bm[1]!));
    return b ? ok(b) : fail(404, 'We couldn’t find this boutique. It may not be live right now.', 'not_found');
  }

  if (method === 'POST' && path === '/auth/otp/request') {
    const digits = String(body.phone ?? '').replace(/\D/g, '');
    if (!/^[6-9]\d{9}$/.test(digits)) return fail(422, 'Please check the highlighted details and try again.', 'validation_failed', { phone: 'Enter a valid 10-digit mobile number.' });
    return ok({ phone: `+91${digits}`, expiresInSeconds: 300, resendInSeconds: 30, testOtp: TEST_OTP }, `We sent a 4-digit code to +91 ${digits.slice(0, 5)} ${digits.slice(5)}.`);
  }
  if (method === 'POST' && path === '/auth/otp/verify') {
    const phone = String(body.phone ?? '').replace(/\D/g, '');
    if (body.code !== TEST_OTP) return fail(400, 'That code isn’t right. 2 tries left.', 'otp_wrong');
    let c = fakeApi.customers.find(x => x.phone === phone);
    const isNew = !c;
    if (!c) {
      c = { id: `cus-${++fakeApi.seq}`, phone, name: null, email: null, area: null, city: null, referralCode: 'MSBTEST01', joinedOn: new Date().toISOString(), addresses: [], saved: [], pushOn: true, inbox: [] };
      fakeApi.customers.push(c);
    }
    return ok({
      accessToken: tokenOf(c),
      refreshToken: `test-refresh-${c.id}-000000000000`,
      expiresIn: 900,
      isNew,
      account: { type: 'customer', id: c.id, phone: `+91${c.phone}`, name: c.name, email: c.email, status: 'active', createdAt: c.joinedOn, profileComplete: !!c.name },
    });
  }
  if (method === 'POST' && path === '/auth/logout') return ok(null, 'You’ve been logged out.');
  if (method === 'POST' && path === '/auth/refresh') return fail(401, 'Your session has ended. Please log in again.', 'session_expired');

  if (path.startsWith('/me/') || path.startsWith('/notifications')) {
    const token = headers.get('authorization')?.replace(/^Bearer /, '');
    const me = fakeApi.customers.find(c => tokenOf(c) === token);
    if (!me) return fail(401, 'Please log in to continue.', 'unauthorized');

    const order = ordersRoute(method, path, body, me, {
      settings: fakeApi.config.settings,
      boutiques: fakeApi.boutiques,
      referralCodes: [...fakeApi.customers.map(c => ({ code: c.referralCode, customerId: c.id })), { code: 'SNEHA100', customerId: 'cus-sneha' }],
      referralReward: fakeApi.config.settings.referralReward,
    });
    if (order) return json(order.status, order.body);
    const dressOrder = dressOrdersRoute(method, path, body, me);
    if (dressOrder) return json(dressOrder.status, dressOrder.body);

    if (path === '/me/profile' && method === 'GET') return ok(profileOf(me));
    // Rewards (Phase 9): GET /me/rewards, POST /me/rewards/cards/:id/scratch.
    const rewardsView = () => {
      const r = rewardsOf(me.id);
      const won = r.entries.filter(e => e.kind === 'scratch' || e.kind === 'referral');
      return { balance: r.balance, totalWon: won.reduce((t, e) => t + e.amount, 0), cards: r.cards, referralCode: me.referralCode, referralReward: fakeApi.config.settings.referralReward, referrals: r.entries.filter(e => e.kind === 'referral').length, entries: r.entries };
    };
    if (path === '/me/rewards' && method === 'GET') return ok(rewardsView());
    const sc = path.match(/^\/me\/rewards\/cards\/([^/]+)\/scratch$/);
    if (sc && method === 'POST') {
      const card = rewardsOf(me.id).cards.find(c => c.id === decodeURIComponent(sc[1]!));
      if (!card) return fail(404, 'We couldn’t find this scratch card.', 'not_found');
      if (card.scratched) return fail(409, 'You’ve already scratched this card.', 'already_scratched');
      Object.assign(card, { scratched: true, amount: TEST_SCRATCH_WIN });
      moveRewards(me.id, 'scratch', TEST_SCRATCH_WIN, card.orderId);
      return ok(rewardsView(), `You won ₹${TEST_SCRATCH_WIN} · it comes off your next booking.`);
    }
    if (path === '/me/profile' && method === 'PATCH') {
      if (typeof body.name === 'string' && body.name.trim().length < 2) return fail(422, 'Please check the highlighted details and try again.', 'validation_failed', { name: 'Please enter at least 2 characters.' });
      Object.assign(me, body);
      const onlyPush = Object.keys(body).length === 1 && typeof body.pushOn === 'boolean';
      return ok(profileOf(me), onlyPush ? (body.pushOn ? 'Order updates turned on.' : 'Order updates turned off · you still see them in the app.') : 'Your profile is saved.');
    }

    if (path === '/notifications/unread-count' && method === 'GET') return ok({ unread: me.inbox.filter(n => !n.readAt).length });
    if (path === '/notifications' && method === 'GET') {
      const page = Number(q.get('page') ?? 1);
      const limit = Number(q.get('limit') ?? 15);
      const total = me.inbox.length;
      return json(200, { data: me.inbox.slice((page - 1) * limit, page * limit), meta: { page, limit, total, totalPages: Math.max(1, Math.ceil(total / limit)) } });
    }
    if (path === '/notifications/read-all' && method === 'POST') {
      me.inbox.forEach(n => (n.readAt ??= new Date().toISOString()));
      return ok(null);
    }
    const nm = path.match(/^\/notifications\/([^/]+)\/read$/);
    if (nm && method === 'POST') {
      const n = me.inbox.find(x => x.id === decodeURIComponent(nm[1]!));
      if (!n) return fail(404, 'We couldn’t find this notification.', 'not_found');
      n.readAt ??= new Date().toISOString();
      return ok(null);
    }

    if (path === '/me/addresses' && method === 'GET') return ok(ordered(me.addresses));
    if (path === '/me/addresses' && method === 'POST') {
      const bad = checkAddress(body, false);
      if (bad) return bad;
      if ((typeof body.latitude === 'number') !== (typeof body.longitude === 'number')) return fail(422, 'Please check the highlighted details and try again.', 'validation_failed', { latitude: 'Please drop the pin on the map again.' });
      const isDefault = me.addresses.length === 0 || body.isDefault === true;
      if (isDefault) me.addresses.forEach(a => (a.isDefault = false));
      const a: Address = { id: `addr-${++fakeApi.seq}`, label: (body.label as Address['label']) ?? 'Home', flat: null, line1: String(body.line1), area: String(body.area), city: String(body.city), pincode: String(body.pincode), latitude: (body.latitude as number | undefined) ?? null, longitude: (body.longitude as number | undefined) ?? null, isDefault };
      me.addresses.push(a);
      return json(201, { data: a, message: 'Address saved.' });
    }
    const am = path.match(/^\/me\/addresses\/([^/]+)$/);
    if (am) {
      const a = me.addresses.find(x => x.id === decodeURIComponent(am[1]!));
      if (!a) return fail(404, 'We couldn’t find this address. It may have been removed.', 'not_found');
      if (method === 'PATCH') {
        const bad = checkAddress(body, true);
        if (bad) return bad;
        const { isDefault, ...rest } = body;
        Object.assign(a, rest);
        if (isDefault === true) me.addresses.forEach(x => (x.isDefault = x === a));
        return ok(a, isDefault === true ? 'This is now your default address.' : 'Address updated.');
      }
      if (method === 'DELETE') {
        me.addresses = me.addresses.filter(x => x !== a);
        if (a.isDefault && me.addresses[0]) me.addresses[0].isDefault = true;
        return ok(null, 'Address removed.');
      }
    }

    if (path === '/me/saved-boutiques' && method === 'GET') return ok(me.saved);
    const sm = path.match(/^\/me\/saved-boutiques\/([^/]+)$/);
    if (sm) {
      const id = decodeURIComponent(sm[1]!);
      if (method === 'PUT') {
        if (!me.saved.includes(id)) me.saved.unshift(id);
        return ok(me.saved, 'Saved to your boutiques.');
      }
      if (method === 'DELETE') {
        me.saved = me.saved.filter(x => x !== id);
        return ok(me.saved, 'Removed from saved boutiques.');
      }
    }
  }

  // A reference photo (multipart): kept by id, like POST /api/uploads.
  if (path === '/uploads' && method === 'POST') {
    if (!fakeApi.customers.some(c => tokenOf(c) === headers.get('authorization')?.replace(/^Bearer /, ''))) return fail(401, 'Please log in to continue.', 'unauthorized');
    if (form?.get('purpose') !== 'reference-photo' || !form.get('file')) return fail(400, 'Please choose a photo to upload.', 'upload_missing');
    const id = `up-${++fakeApi.seq}`;
    fakeOrders.uploads.set(id, `https://cdn.test/uploads/${id}.jpg`);
    return json(201, { data: { id, url: fakeOrders.uploads.get(id) }, message: 'Uploaded.' });
  }

  return fail(404, 'This page or action doesn’t exist.', 'route_not_found');
}

/**
 * Google's address APIs (Places API (New) and Geocoding), as the address pin calls them: a few fixed
 * places in Hyderabad. Counted, so tests can check nothing is asked on a timer.
 */
export const fakeGoogle = { suggestCalls: 0, detailCalls: 0, geocodeCalls: 0, routeCalls: 0 };
const PLACES = [{ placeId: 'pl-inorbit', main: 'Inorbit Mall', secondary: 'Madhapur, Hyderabad, Telangana', lat: 17.4344, lng: 78.3866, area: 'Madhapur', pincode: '500081' }];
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

function google(url: URL, init: RequestInit): Response {
  if (url.host === 'routes.googleapis.com') return googleRoute(JSON.parse(String(init.body)) as Record<string, unknown>);
  if (url.pathname === '/v1/places:autocomplete') {
    fakeGoogle.suggestCalls += 1;
    const input = String((JSON.parse(String(init.body)) as { input: string }).input).toLowerCase();
    const hits = PLACES.filter(p => p.main.toLowerCase().includes(input));
    return gJson({ suggestions: hits.map(p => ({ placePrediction: { placeId: p.placeId, text: { text: `${p.main}, ${p.secondary}` }, structuredFormat: { mainText: { text: p.main }, secondaryText: { text: p.secondary } } } })) });
  }
  const detail = url.pathname.match(/^\/v1\/places\/(.+)$/);
  if (detail) {
    fakeGoogle.detailCalls += 1;
    const p = PLACES.find(x => x.placeId === decodeURIComponent(detail[1]!));
    if (!p) return new Response('{}', { status: 404 });
    return gJson({
      location: { latitude: p.lat, longitude: p.lng },
      displayName: { text: p.main },
      types: ['shopping_mall', 'establishment'],
      formattedAddress: `${p.main}, ${p.area}, Hyderabad, Telangana ${p.pincode}, India`,
      addressComponents: [
        { longText: p.area, shortText: p.area, types: ['sublocality_level_1', 'sublocality'] },
        { longText: 'Hyderabad', shortText: 'Hyderabad', types: ['locality'] },
        { longText: p.pincode, shortText: p.pincode, types: ['postal_code'] },
      ],
    });
  }
  if (url.pathname === '/maps/api/geocode/json') {
    fakeGoogle.geocodeCalls += 1;
    return gJson({
      status: 'OK',
      results: [
        {
          types: ['street_address'],
          formatted_address: '8-2-120, Road No. 2, Banjara Hills, Hyderabad, Telangana 500034, India',
          address_components: [
            { long_name: '8-2-120', short_name: '8-2-120', types: ['street_number'] },
            { long_name: 'Road No. 2', short_name: 'Rd 2', types: ['route'] },
            { long_name: 'Banjara Hills', short_name: 'Banjara Hills', types: ['sublocality_level_1', 'sublocality'] },
            { long_name: 'Hyderabad', short_name: 'Hyderabad', types: ['locality'] },
            { long_name: '500034', short_name: '500034', types: ['postal_code'] },
          ],
        },
      ],
    });
  }
  return new Response('{}', { status: 404 });
}

export async function fakeFetch(input: RequestInfo | URL, init: RequestInit = {}): Promise<Response> {
  if (fakeApi.down) throw new TypeError('Failed to fetch');
  const href = typeof input === 'string' ? input : input instanceof URL ? input.href : input.url;
  // A photo picked on the device (object URL): its bytes.
  if (href.startsWith('blob:')) return new Response(new Blob(['photo'], { type: 'image/jpeg' }));
  const url = new URL(href);
  if (url.host.endsWith('googleapis.com')) return google(url, init);
  const path = url.pathname.replace(/^\/api/, '');
  const body = typeof init.body === 'string' ? (JSON.parse(init.body) as Record<string, unknown>) : {};
  const form = init.body instanceof FormData ? init.body : undefined;
  return route((init.method ?? 'GET').toUpperCase(), path, new Headers(init.headers), body, url.searchParams, form);
}
