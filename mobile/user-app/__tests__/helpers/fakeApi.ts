/* eslint-env jest */
import { images } from '../../src/assets/images';
import { RATE_CARDS, REWARD_SETTINGS, type BoutiqueCard, type BoutiqueDetail, type ReviewView } from '../../src/contract';
import { SAMPLE_GALLERY_KEYS, photoCaption } from '../../src/data/boutiqueGallery';
import { sampleBoutiqueInfo } from '../../src/data/boutiqueInfo';
import { SAMPLE_BOUTIQUES } from '../../src/data/boutiques';
import { homeAddress, userEmail, workAddress } from '../../src/data/user';
import { saveSession } from '../../src/services/api/session';
import { dressOrdersRoute, resetFakeDresses, shopRoute } from './fakeDresses';
import { fakeOrders, moveRewards, ordersRoute, resetFakeOrders, rewardsOf, TEST_SCRATCH_WIN } from './fakeOrders';

/**
 * An in-memory copy of the API for the tests (same routes, shapes and messages as backend/). Every test
 * starts with Priya logged in: her two addresses and two saved boutiques. `fetch` is set in jest.setup.js;
 * the settings and services come from global.__testConfig.
 */
type Address = { id: string; label: 'Home' | 'Work' | 'Other'; flat: string | null; line1: string; area: string; city: string; pincode: string; latitude?: number | null; longitude?: number | null; isDefault: boolean };
type Customer = { id: string; phone: string; name: string | null; email: string | null; area: string | null; city: string | null; referralCode: string; joinedOn: string; addresses: Address[]; saved: string[]; pushOn: boolean };

export const TEST_OTP = '1234';
const tokenOf = (c: Customer) => `test-access-${c.id}`;

/** A phone's push token saved for an account (POST /devices; logout with deviceToken removes it). */
type Device = { token: string; platform: string; customerId: string };

export const fakeApi: { customers: Customer[]; boutiques: BoutiqueDetail[]; reviews: ReviewView[]; down: boolean; seq: number; calls: string[]; devices: Device[] } = {
  customers: [],
  devices: [],
  boutiques: [],
  reviews: [],
  down: false,
  seq: 0,
  calls: [],
};

/* The sample boutiques as the API sends them (bundled pictures as "asset:" keys). */
const ORIGINAL_CARDS = Object.fromEntries(
  Object.entries(RATE_CARDS).map(([id, c]) => [id, { prices: { ...c.prices }, designCharges: Object.fromEntries(Object.entries(c.designCharges).map(([k, v]) => [k, { ...v }])) }]),
);
const COVER_KEYS = ['sri-vani', 'ritu-designer-studio', 'manju-fashion-hub', 'trendy-stitches', 'elegant-trends'];
const { tailorLakshmi, customerYoung, customerElder } = images.people;
const personKey = (avatar: unknown) => (avatar === tailorLakshmi ? 'lakshmi' : avatar === customerElder ? 'elder' : avatar === customerYoung ? 'young' : null);
const reviewsCount = (label: string) => Math.round(parseFloat(label) * (label.endsWith('k') ? 1000 : 1));

function sampleBoutiques(): BoutiqueDetail[] {
  return SAMPLE_BOUTIQUES.map(b => {
    const info = sampleBoutiqueInfo(b.id);
    const avatar = personKey(info?.ownerAvatar);
    const card = ORIGINAL_CARDS[b.id] ?? ORIGINAL_CARDS['sri-vani']!;
    return {
      id: b.id,
      name: b.name,
      tagline: b.tagline,
      address: b.address,
      area: b.area,
      city: 'Hyderabad',
      tags: [...b.tags],
      styles: [...b.categories],
      rating: b.rating,
      reviewsCount: reviewsCount(b.reviews),
      distanceKm: b.distanceKm,
      priceFrom: b.priceFrom,
      sameDayVisit: b.homeVisitToday,
      fastrack: !!b.fastrack,
      offer: b.offer ?? null,
      deliveryDays: { min: Number(b.deliveryDays[0]), max: Number(b.deliveryDays[2]) },
      image: `asset:cover/${COVER_KEYS.includes(b.id) ? b.id : 'shop-inside'}`,
      online: true,
      ownerName: info?.owner ?? 'Owner',
      ownerAvatar: avatar ? `asset:person/${avatar}` : null,
      since: info?.since ?? 2020,
      ordersDone: info?.ordersDone ?? 0,
      onTimePct: info?.onTimePct ?? null,
      rateCard: { prices: { ...card.prices }, designCharges: Object.fromEntries(Object.entries(card.designCharges).map(([k, v]) => [k, { ...v }])) },
      about: null,
      timings: { opensAt: '10:00 AM', closesAt: '8:00 PM', closedOn: [] },
      gallery: (SAMPLE_GALLERY_KEYS[b.id] ?? []).map((key, i) => ({ id: `${b.id}-photo-${i + 1}`, url: `asset:gallery/${key}`, caption: photoCaption(key) })),
    };
  });
}
const cardOf = ({ about: _a, timings: _t, gallery: _g, ...card }: BoutiqueDetail): BoutiqueCard => card;

const toApi = (a: typeof homeAddress, isDefault: boolean): Address => ({ id: a.id, label: a.label, flat: a.flat || null, line1: a.line1, area: a.area, city: a.city, pincode: a.pincode, isDefault });

export function resetFakeApi() {
  Object.assign(fakeGoogle, { suggestCalls: 0, detailCalls: 0, geocodeCalls: 0, routeCalls: 0 });
  fakeApi.down = false;
  fakeApi.seq = 0;
  fakeApi.calls = [];
  fakeApi.devices = [];
  fakeApi.boutiques = sampleBoutiques();
  fakeApi.reviews = [
    { orderId: 'MB1011', boutique: { id: 'sri-vani', name: 'Sri Vani Boutique' }, customerName: 'Priya S.', rating: 5, text: 'Perfect fitting for both me and Amma. Loved the latkans!', title: 'Blouse × 2', hidden: false, createdAt: '2026-12-13T13:30:00.000Z' },
    { orderId: 'MB1008', boutique: { id: 'sri-vani', name: 'Sri Vani Boutique' }, customerName: 'Sneha R.', rating: 4, text: null, title: 'Blouse', hidden: false, createdAt: '2026-11-25T06:30:00.000Z' },
    { orderId: 'MB0990', boutique: { id: 'ritu-designer-studio', name: 'Ritu Designer Studio' }, customerName: 'Priya S.', rating: 5, text: 'Lovely gown, the fitting was spot on.', title: 'Gown', hidden: false, createdAt: '2026-11-10T08:00:00.000Z' },
  ];
  const priya: Customer = {
    id: 'cus-priya',
    phone: '9876543210',
    name: 'Priya Sharma',
    email: userEmail,
    area: 'Jubilee Hills',
    city: 'Hyderabad',
    referralCode: 'PRIYA100',
    joinedOn: '2025-08-14T04:50:00.000Z',
    addresses: [toApi(homeAddress, true), toApi(workAddress, false)],
    saved: ['sri-vani', 'manju-fashion-hub'],
    pushOn: true,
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

/** A multipart field: React Native's FormData keeps parts ({ fieldName, string | uri }); Node's has get(). */
function formField(form: FormData | undefined, name: string): unknown {
  const f = form as unknown as { getParts?: () => Array<{ fieldName: string; string?: string; uri?: string }>; get?: (k: string) => unknown } | undefined;
  if (f?.getParts) {
    const part = f.getParts().find(p => p.fieldName === name);
    return part?.string ?? part?.uri;
  }
  return f?.get?.(name) ?? undefined;
}

type Settings = Parameters<typeof ordersRoute>[4]['settings'];
const testSettings = () => (globalThis as unknown as { __testConfig: { settings: Settings } }).__testConfig.settings;

function route(method: string, path: string, query: URLSearchParams, headers: Headers, body: Record<string, unknown>, form?: FormData): Response {
  if (method === 'GET' && path === '/config') return ok((globalThis as unknown as { __testConfig: unknown }).__testConfig);
  const shop = shopRoute(method, path);
  if (shop) return json(shop.status, shop.body);

  if (method === 'GET' && path === '/boutiques') {
    const limit = Number(query.get('limit') ?? 15);
    const items = fakeApi.boutiques.slice(0, limit).map(cardOf);
    return json(200, { data: items, meta: { page: 1, limit, total: fakeApi.boutiques.length, totalPages: Math.max(1, Math.ceil(fakeApi.boutiques.length / limit)) } });
  }
  // A boutique's reviews (visible ones, 15 a page, with the star summary in meta).
  const rv = path.match(/^\/boutiques\/([^/]+)\/reviews$/);
  if (rv && method === 'GET') {
    const id = decodeURIComponent(rv[1]!);
    if (!fakeApi.boutiques.some(b => b.id === id)) return fail(404, 'We couldn’t find this boutique.', 'not_found');
    const items = fakeApi.reviews.filter(r => r.boutique.id === id);
    const page = Number(query.get('page') ?? 1);
    const limit = Number(query.get('limit') ?? 15);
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
    return ok({ phone: `+91${digits}`, expiresInSeconds: 300, resendInSeconds: 30, testOtp: TEST_OTP }, 'We sent a 4-digit code.');
  }
  if (method === 'POST' && path === '/auth/otp/verify') {
    const phone = String(body.phone ?? '').replace(/\D/g, '');
    if (body.code !== TEST_OTP) return fail(400, 'That code isn’t right. 2 tries left.', 'otp_wrong');
    let c = fakeApi.customers.find(x => x.phone === phone);
    if (!c) {
      c = { id: `cus-${++fakeApi.seq}`, phone, name: null, email: null, area: null, city: null, referralCode: 'MSBTEST01', joinedOn: new Date().toISOString(), addresses: [], saved: [], pushOn: true };
      fakeApi.customers.push(c);
    }
    return ok({ accessToken: tokenOf(c), refreshToken: `test-refresh-${c.id}-000000000000`, expiresIn: 900, isNew: false, account: { type: 'customer', id: c.id, phone: `+91${c.phone}`, name: c.name, profileComplete: !!c.name } });
  }
  if (method === 'POST' && path === '/auth/logout') {
    if (typeof body.deviceToken === 'string') fakeApi.devices = fakeApi.devices.filter(d => d.token !== body.deviceToken);
    return ok(null, 'You’ve been logged out.');
  }
  if (method === 'POST' && path === '/auth/refresh') return fail(401, 'Your session has ended. Please log in again.', 'session_expired');

  if (path.startsWith('/me/') || path === '/devices') {
    const token = headers.get('authorization')?.replace(/^Bearer /, '');
    const me = fakeApi.customers.find(c => tokenOf(c) === token);
    if (!me) return fail(401, 'Please log in to continue.', 'unauthorized');

    const order = ordersRoute(method, path, body, me, {
      settings: testSettings(),
      boutiques: fakeApi.boutiques,
      referralCodes: [...fakeApi.customers.map(c => ({ code: c.referralCode, customerId: c.id })), { code: 'SNEHA100', customerId: 'cus-sneha' }],
    });
    if (order) return json(order.status, order.body);
    const dressOrder = dressOrdersRoute(method, path, body, me);
    if (dressOrder) return json(dressOrder.status, dressOrder.body);

    if (path === '/devices' && method === 'POST') {
      fakeApi.devices = [...fakeApi.devices.filter(d => d.token !== body.token), { token: String(body.token), platform: String(body.platform), customerId: me.id }];
      return json(201, { data: { platform: body.platform } });
    }
    if (path === '/me/profile' && method === 'GET') return ok(profileOf(me));
    // Rewards (Phase 9): GET /me/rewards, POST /me/rewards/cards/:id/scratch.
    const rewardsView = () => {
      const r = rewardsOf(me.id);
      const won = r.entries.filter(e => e.kind === 'scratch' || e.kind === 'referral');
      return { balance: r.balance, totalWon: won.reduce((t, e) => t + e.amount, 0), cards: r.cards, referralCode: me.referralCode, referralReward: REWARD_SETTINGS.referralReward, referrals: r.entries.filter(e => e.kind === 'referral').length, entries: r.entries };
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
      Object.assign(me, { ...body, ...(body.email === '' ? { email: null } : {}) });
      const onlyPush = Object.keys(body).length === 1 && typeof body.pushOn === 'boolean';
      return ok(profileOf(me), onlyPush ? (body.pushOn ? 'Order updates turned on.' : 'Order updates turned off · you still see them in the app.') : 'Your profile is saved.');
    }
    if (path === '/me/addresses' && method === 'GET') return ok(ordered(me.addresses));
    if (path === '/me/addresses' && method === 'POST') {
      if (!/^\d{6}$/.test(String(body.pincode ?? ''))) return fail(422, 'Please check the highlighted details and try again.', 'validation_failed', { pincode: 'Enter the 6-digit PIN code.' });
      const isDefault = me.addresses.length === 0 || body.isDefault === true;
      if (isDefault) me.addresses.forEach(a => (a.isDefault = false));
      if ((typeof body.latitude === 'number') !== (typeof body.longitude === 'number')) return fail(422, 'Please check the highlighted details and try again.', 'validation_failed', { latitude: 'Please drop the pin on the map again.' });
      const a: Address = { id: `addr-${++fakeApi.seq}`, label: (body.label as Address['label']) ?? 'Home', flat: (body.flat as string | null) ?? null, line1: String(body.line1), area: String(body.area), city: String(body.city), pincode: String(body.pincode), latitude: (body.latitude as number | null) ?? null, longitude: (body.longitude as number | null) ?? null, isDefault };
      me.addresses.push(a);
      return json(201, { data: a, message: 'Address saved.' });
    }
    const am = path.match(/^\/me\/addresses\/([^/]+)$/);
    if (am) {
      const a = me.addresses.find(x => x.id === decodeURIComponent(am[1]!));
      if (!a) return fail(404, 'We couldn’t find this address. It may have been removed.', 'not_found');
      if (method === 'PATCH') {
        const { isDefault, ...rest } = body;
        Object.assign(a, rest);
        if (isDefault === true) me.addresses.forEach(x => (x.isDefault = x === a));
        return ok(a, 'Address updated.');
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
    const token = headers.get('authorization')?.replace(/^Bearer /, '');
    if (!fakeApi.customers.some(c => tokenOf(c) === token)) return fail(401, 'Please log in to continue.', 'unauthorized');
    if (formField(form, 'purpose') !== 'reference-photo' || !formField(form, 'file')) return fail(400, 'Please choose a photo to upload.', 'upload_missing');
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
  const url = new URL(typeof input === 'string' ? input : input instanceof URL ? input.href : input.url);
  if (url.host.endsWith('googleapis.com')) return google(url, init);
  const path = url.pathname.replace(/^\/api/, '');
  const method = (init.method ?? 'GET').toUpperCase();
  fakeApi.calls.push(`${method} ${path}`);
  if (fakeApi.down) throw new TypeError('Network request failed');
  const body = typeof init.body === 'string' ? (JSON.parse(init.body) as Record<string, unknown>) : {};
  const form = typeof FormData !== 'undefined' && init.body instanceof FormData ? init.body : undefined;
  return route(method, path, url.searchParams, new Headers(init.headers), body, form);
}
