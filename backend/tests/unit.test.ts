import './helpers/env.js';
import assert from 'node:assert/strict';
import { describe, it } from 'node:test';
import { dateRange, listQuery, pageArgs, pageMeta, searchWhere, sortBy } from '../src/lib/list.js';
import { DEFAULT_SEO_SETTINGS, accessDiff, accessOf, canAccess, defaultSeoPages, headTagsHtml, jsonForScript, normalisePath, robotsTxt, seoHead, seoRouteOf, sitemapXml } from '../src/contract/index.js';
import { displayPhone, normalizeIndianPhone } from '../src/lib/phone.js';
import { signAccessToken, verifyAccessToken } from '../src/lib/tokens.js';
import { parse } from '../src/lib/validate.js';
import { ApiError } from '../src/lib/ApiError.js';
import { APP_SETTINGS, commissionPctForBooking, securityDepositDue, canMarkReached, decodePolyline, describeRoute, pickOf, distanceLabel, isOffRoute, isTripPoint, makePath, metresBetween, planMove, pointAt, routeDue, snapTo, tripKindFor, turn } from '../src/contract/index.js';

describe('list params (search, filters, 15 per page)', () => {
  it('defaults to page 1 and 15 records', () => {
    const q = parse(listQuery, {});
    assert.equal(q.page, 1);
    assert.equal(q.limit, 15);
    assert.deepEqual(pageArgs(q), { skip: 0, take: 15 });
  });

  it('reads query strings and ignores empty values', () => {
    const q = parse(listQuery, { page: '3', limit: '20', search: '  priya ', from: '', sort: '' });
    assert.deepEqual(pageArgs(q), { skip: 40, take: 20 });
    assert.equal(q.search, 'priya');
    assert.equal(q.from, undefined);
  });

  it('rejects a bad page or a limit over 100 with a friendly message', () => {
    assert.throws(
      () => parse(listQuery, { page: 'abc', limit: '500' }),
      (e: unknown) => e instanceof ApiError && e.status === 422 && e.fields?.page === 'Enter a number.' && e.fields?.limit === 'This must be at most 100.',
    );
  });

  it('counts pages', () => {
    assert.deepEqual(pageMeta({ page: 2, limit: 15 }, 31), { page: 2, limit: 15, total: 31, totalPages: 3 });
    assert.equal(pageMeta({ page: 1, limit: 15 }, 0).totalPages, 1);
  });

  it('treats dates as whole days in India time, "to" included', () => {
    const r = dateRange({ from: '2026-12-01', to: '2026-12-25' });
    assert.equal(r?.gte?.toISOString(), '2026-11-30T18:30:00.000Z');
    assert.equal(r?.lt?.toISOString(), '2026-12-25T18:30:00.000Z');
    assert.equal(dateRange({}), undefined);
  });

  it('searches several fields, including nested ones', () => {
    assert.deepEqual(searchWhere('ri', ['name', 'customer.phone']), {
      OR: [{ name: { contains: 'ri' } }, { customer: { phone: { contains: 'ri' } } }],
    });
    assert.equal(searchWhere(undefined, ['name']), undefined);
  });

  it('sorts only by allowed columns', () => {
    assert.deepEqual(sortBy('-createdAt', ['createdAt'], { id: 'asc' }), { createdAt: 'desc' });
    assert.deepEqual(sortBy('name', ['name'], { id: 'asc' }), { name: 'asc' });
    assert.deepEqual(sortBy('passwordHash', ['name'], { id: 'asc' }), { id: 'asc' });
  });
});

describe('phone numbers', () => {
  it('accepts the usual ways of typing an Indian mobile', () => {
    for (const input of ['9876543210', '+91 98765 43210', '+91-98765-43210', '09876543210', '919876543210']) {
      assert.equal(normalizeIndianPhone(input), '+919876543210', input);
    }
  });

  it('rejects landlines, short numbers and other countries', () => {
    for (const input of ['040 4567 8900', '12345', '5876543210', '+1 415 555 0100', '']) {
      assert.equal(normalizeIndianPhone(input), null, input);
    }
  });

  it('formats for messages', () => {
    assert.equal(displayPhone('+919876543210'), '+91 98765 43210');
  });
});

describe('admin access (per module None / View / Edit, contract/adminAccess.ts)', () => {
  it('super admin: everything, whatever is stored', () => {
    const a = accessOf('superAdmin', { money: 'none', settings: 'view' });
    assert.ok(canAccess(a, 'settings', 'edit'));
    assert.ok(canAccess(a, 'money', 'edit'));
    assert.ok(canAccess(a, 'admins', 'edit'));
    assert.equal(a.activity, 'view');
  });

  it('manager template: runs the platform; money and settings view only; no admin users or activity', () => {
    const a = accessOf('manager');
    assert.ok(canAccess(a, 'boutiques', 'edit'));
    assert.ok(canAccess(a, 'offers', 'edit'));
    assert.ok(canAccess(a, 'money', 'view') && !canAccess(a, 'money', 'edit'));
    assert.ok(canAccess(a, 'settings') && !canAccess(a, 'settings', 'edit'));
    assert.ok(!canAccess(a, 'admins'));
    assert.ok(!canAccess(a, 'activity'));
  });

  it('support template: views everything it may, edits reviews only', () => {
    const a = accessOf('support');
    assert.deepEqual(
      Object.entries(a).filter(([, v]) => v === 'edit').map(([m]) => m),
      ['reviews'],
    );
    assert.ok(canAccess(a, 'orders') && !canAccess(a, 'orders', 'edit'));
  });

  it('what a super admin set goes on top of the template; Admin users never past View; unknown values ignored', () => {
    const a = accessOf('manager', { money: 'edit', orders: 'none', admins: 'edit', activity: 'edit', boutiques: 'owner' });
    assert.equal(a.money, 'edit');
    assert.equal(a.orders, 'none');
    assert.equal(a.admins, 'view');
    assert.equal(a.activity, 'view');
    assert.equal(a.boutiques, 'edit');
    assert.ok(!canAccess(null, 'orders'));
  });

  it('only the difference from the template is stored', () => {
    assert.deepEqual(accessDiff('manager', { ...accessOf('manager'), money: 'edit' }), { money: 'edit' });
    assert.equal(accessDiff('manager', accessOf('manager')), null);
    assert.equal(accessDiff('superAdmin', accessOf('support')), null);
  });
});

describe('access tokens', () => {
  it('round-trips and carries the account type and admin role', () => {
    const { token, expiresIn } = signAccessToken({ sub: 'ad1', typ: 'admin', role: 'manager' });
    assert.equal(expiresIn, 15 * 60);
    assert.deepEqual(verifyAccessToken(token), { sub: 'ad1', typ: 'admin', role: 'manager' });
  });

  it('rejects tampered and foreign tokens', () => {
    const { token } = signAccessToken({ sub: 'c1', typ: 'customer' });
    const [h, p, s] = token.split('.');
    const forged = `${h}.${Buffer.from(JSON.stringify({ sub: 'c1', typ: 'admin', role: 'superAdmin' })).toString('base64url')}.${s}`;
    assert.equal(verifyAccessToken(forged), null);
    assert.equal(verifyAccessToken(`${h}.${p}.x`), null);
    assert.equal(verifyAccessToken('not-a-token'), null);
  });
});

describe('free bookings and security deposit (shared/contract)', () => {
  const base = { ...APP_SETTINGS, visitSlots: [...APP_SETTINGS.visitSlots] };

  it('takes no commission on the first 3 bookings, then the normal %', () => {
    assert.deepEqual([1, 2, 3, 4, 10].map(n => commissionPctForBooking(n, base)), [0, 0, 0, 15, 15]);
  });

  it('takes the commission anyway when the admin switches that on', () => {
    assert.equal(commissionPctForBooking(1, { ...base, commissionOnFreeBookings: true }), 15);
  });

  it('asks for the deposit once the free bookings are used up', () => {
    assert.equal(securityDepositDue(2, base), null);
    assert.equal(securityDepositDue(3, base), 2000);
    assert.equal(securityDepositDue(3, { ...base, securityDeposit: 0 }), null);
    assert.equal(securityDepositDue(0, { ...base, freeBookings: 0 }), 2000);
  });
});

describe('Razorpay signatures', () => {
  it('checks the checkout signature (order_id|payment_id) and the webhook signature over the raw body', async () => {
    const { createHmac } = await import('node:crypto');
    const { razorpayGateway } = await import('../src/services/payments/razorpay.js');
    const rzp = razorpayGateway('rzp_test_key', 'key-secret', 'hook-secret');
    const good = createHmac('sha256', 'key-secret').update('order_ABC|pay_XYZ').digest('hex');
    assert.equal(rzp.verifyCheckout({ orderId: 'order_ABC', paymentId: 'pay_XYZ', signature: good }), true);
    assert.equal(rzp.verifyCheckout({ orderId: 'order_ABC', paymentId: 'pay_OTHER', signature: good }), false);
    assert.equal(rzp.verifyCheckout({ orderId: 'order_ABC', paymentId: 'pay_XYZ', signature: 'short' }), false);
    const body = Buffer.from('{"event":"payment.captured"}');
    assert.equal(rzp.verifyWebhook(body, createHmac('sha256', 'hook-secret').update(body).digest('hex')), true);
    assert.equal(rzp.verifyWebhook(body, createHmac('sha256', 'key-secret').update(body).digest('hex')), false);
    assert.equal(rzp.verifyWebhook(body, undefined), false);
    assert.equal(razorpayGateway('k', 's', undefined).verifyWebhook(body, 'x'), false);
  });
});

describe('live trips (shared/contract)', () => {
  const door = { lat: 17.4326, lng: 78.4071 };
  it('the visit trip once accepted; the delivery trip only when the boutique delivers itself', () => {
    assert.equal(tripKindFor({ status: 'request' }), null);
    assert.equal(tripKindFor({ status: 'accepted' }), 'visit');
    assert.equal(tripKindFor({ status: 'awaitingPayment' }), null);
    assert.equal(tripKindFor({ status: 'outForDelivery', delivery: { by: 'self' } }), 'delivery');
    assert.equal(tripKindFor({ status: 'outForDelivery', delivery: { by: 'agent' } }), null);
  });
  it('Reached within 200 m, allowing up to 50 m of GPS uncertainty; no pin never holds it back', () => {
    assert.ok(Math.abs(metresBetween(door, { lat: 17.4426, lng: 78.4071 }) - 1112) < 5);
    assert.equal(canMarkReached({ lat: 17.4343, lng: 78.4071, accuracy: 0 }, door), true); // ~189 m
    assert.equal(canMarkReached({ lat: 17.4348, lng: 78.4071, accuracy: 0 }, door), false); // ~245 m
    assert.equal(canMarkReached({ lat: 17.4353, lng: 78.4071, accuracy: 80 }, door), false); // ~300 m − 50 m
    assert.equal(canMarkReached({ lat: 17.4348, lng: 78.4071, accuracy: 80 }, door), true); // credit capped at 50 m
    assert.equal(canMarkReached(null, door), false);
    assert.equal(canMarkReached(null, null), true);
    assert.equal(distanceLabel(453), '450 m');
    assert.equal(distanceLabel(2345), '2.3 km');
  });
  it('reads only real points', () => {
    assert.equal(isTripPoint({ lat: 17.4, lng: 78.4 }), true);
    assert.equal(isTripPoint({ lat: 91, lng: 0 }), false);
    assert.equal(isTripPoint({ lat: Number.NaN, lng: 0 }), false);
    assert.equal(isTripPoint({ lat: '17', lng: 78 }), false);
  });
});

describe('the route line (shared/contract/route.ts)', () => {
  // A straight road north from Jubilee Hills, about 1 km long.
  const road = makePath([
    { latitude: 17.43, longitude: 78.41 },
    { latitude: 17.435, longitude: 78.41 },
    { latitude: 17.439, longitude: 78.41 },
  ]);
  const near = (a: number, b: number, within: number) => assert.ok(Math.abs(a - b) <= within, `${a} is not within ${within} of ${b}`);

  it("reads Google's encoded polyline", () => {
    // Google's own example in the polyline documentation.
    const pts = decodePolyline('_p~iF~ps|U_ulLnnqC_mqNvxq`@');
    assert.deepEqual(pts, [
      { latitude: 38.5, longitude: -120.2 },
      { latitude: 40.7, longitude: -120.95 },
      { latitude: 43.252, longitude: -126.453 },
    ]);
    assert.deepEqual(decodePolyline(''), []);
  });

  it('measures the road, finds points on it and turns the short way', () => {
    near(road.total, 1002, 5);
    const mid = pointAt(road, 500);
    near(mid.coord.latitude, 17.4345, 0.0001);
    near(mid.bearing ?? -1, 0, 0.01);
    assert.equal(turn(350, 10), 20);
    assert.equal(turn(10, 350), -20);
  });

  it('puts a GPS point 30 m off the road ON the road, and holds one 400 m off', () => {
    const snap = snapTo(road, { latitude: 17.435, longitude: 78.4103 });
    assert.ok(snap);
    near(snap.offset, 32, 3);
    assert.equal(snap.coord.longitude, 78.41);
    assert.equal(isOffRoute(road, { latitude: 17.435, longitude: 78.4103 }), false);
    assert.equal(isOffRoute(road, { latitude: 17.435, longitude: 78.4142 }), true);
    assert.deepEqual(planMove({ route: road, ping: { latitude: 17.435, longitude: 78.4142 }, at: null }), { hold: true });
    const move = planMove({ route: road, ping: { latitude: 17.436, longitude: 78.41 }, at: null, known: 400 });
    assert.ok(move && !move.hold);
    assert.equal(move.from, 400);
    near(move.to, 667, 3);
    // A small step back is GPS noise: the marker holds still instead of reversing.
    const back = planMove({ route: road, ping: { latitude: 17.4335, longitude: 78.41 }, at: null, known: 400 });
    assert.ok(back && !back.hold);
    assert.equal(back.to, 400);
    assert.equal(planMove({ route: null, ping: { latitude: 17.43, longitude: 78.41 }, at: null }), null);
  });

  it('reads the time and distance left off the road, and asks Google only when due', () => {
    const route = { ...road, seconds: 240 };
    assert.deepEqual(describeRoute(route, 501), { minutes: 2, away: '500 m away' });
    assert.deepEqual(describeRoute(route, 50), { minutes: 0, away: '' });
    assert.equal(describeRoute(null, 500), null);
    const on = { latitude: 17.436, longitude: 78.41 };
    const off = { latitude: 17.436, longitude: 78.415 };
    assert.equal(routeDue(null, on, 0, Date.now(), 180_000, 8000), true, 'never asked: ask at once');
    assert.equal(routeDue(null, on, 1000, 5000, 180_000, 8000), false, 'Google failed: try again after 8 s, not at every point');
    assert.equal(routeDue(null, on, 1000, 9000, 180_000, 8000), true);
    assert.equal(routeDue(road, on, 0, 60_000, 180_000, 8000), false, 'on the road: wait for 3 minutes');
    assert.equal(routeDue(road, on, 0, 180_000, 180_000, 8000), true);
    assert.equal(routeDue(road, off, 0, 5000, 180_000, 8000), false, 'off the road: not within 8 s');
    assert.equal(routeDue(road, off, 0, 9000, 180_000, 8000), true);
  });
});

describe('address under the pin (shared/contract/maps.ts)', () => {
  it("turns Google's address parts into area, line, city and pincode", () => {
    const pick = pickOf(
      17.4326,
      78.4071,
      [
        { long: '123', short: '123', types: ['street_number'] },
        { long: 'Road No. 36', short: 'Rd 36', types: ['route'] },
        { long: 'Jubilee Hills', short: 'Jubilee Hills', types: ['sublocality_level_1', 'sublocality'] },
        { long: 'Hyderabad', short: 'Hyderabad', types: ['locality'] },
        { long: '500033', short: '500033', types: ['postal_code'] },
      ],
      '123, Road No. 36, Jubilee Hills, Hyderabad, Telangana 500033, India',
    );
    assert.deepEqual(pick, { lat: 17.4326, lng: 78.4071, area: 'Jubilee Hills', line1: '123, Road No. 36', city: 'Hyderabad', pincode: '500033', formatted: '123, Road No. 36, Jubilee Hills, Hyderabad, Telangana 500033, India' });
  });

  it("no street parts: the start of Google's line without its plus code; a shop's name leads", () => {
    const parts = [
      { long: 'Madhapur', short: 'Madhapur', types: ['sublocality_level_1'] },
      { long: 'Hyderabad', short: 'Hyderabad', types: ['locality'] },
      { long: '500081', short: '500081', types: ['postal_code'] },
    ];
    const pick = pickOf(17.44, 78.39, parts, '7JCM+2W Hyderabad, Ayyappa Society, Madhapur, Hyderabad, Telangana 500081, India');
    assert.equal(pick.line1, 'Ayyappa Society');
    assert.equal(pickOf(17.44, 78.39, parts, 'Inorbit Mall, Madhapur, Hyderabad 500081', 'Inorbit Mall').line1, 'Inorbit Mall');
    // Only the city known: the area is the city.
    assert.equal(pickOf(17.4, 78.4, [{ long: 'Hyderabad', short: 'Hyd', types: ['locality'] }], 'Hyderabad, Telangana, India').area, 'Hyderabad');
  });
});

describe('SEO (shared/contract/seo.ts)', () => {
  const config = { settings: { ...DEFAULT_SEO_SETTINGS, siteUrl: 'https://www.mystyleboutique.in' }, pages: defaultSeoPages() };

  it('knows each page from its address', () => {
    assert.deepEqual(seoRouteOf('/boutiques/sri-vani?tab=photos'), { kind: 'boutique', id: 'sri-vani' });
    assert.deepEqual(seoRouteOf('/shop/product/kurti-1'), { kind: 'dress', id: 'kurti-1' });
    assert.deepEqual(seoRouteOf('/shop/category/all'), { kind: 'category', id: 'all' });
    assert.deepEqual(seoRouteOf('/shop/'), { kind: 'page', key: 'shop' });
    assert.deepEqual(seoRouteOf('/shop/orders/D1'), { kind: 'private' });
    assert.deepEqual(seoRouteOf('/orders/MB1024'), { kind: 'private' });
    assert.equal(normalisePath('/Old-Page//x/?a=1'), '/old-page/x');
    assert.equal(normalisePath('/'), '/');
  });

  it('pages: the admin’s text, else the built-in text; private pages never listed', () => {
    const home = seoHead('/', { config });
    assert.equal(home.title, 'Tailors at your doorstep · My Style Boutique');
    assert.equal(home.canonical, 'https://www.mystyleboutique.in/');
    assert.ok(home.jsonLd.some(o => o['@type'] === 'WebSite'));
    const own = seoHead('/shop', { config: { ...config, pages: { ...config.pages, shop: { title: 'Dresses', description: 'Buy dresses.', image: '', noindex: false } } } });
    assert.equal(own.title, 'Dresses · My Style Boutique');
    assert.equal(own.description, 'Buy dresses.');
    assert.equal(seoHead('/search', { config }).robots, 'noindex,follow');
    const mine = seoHead('/account/orders', { config });
    assert.equal(mine.robots, 'noindex,nofollow');
    assert.equal(mine.canonical, '');
    const off = seoHead('/', { config: { ...config, settings: { ...config.settings, allowIndexing: false } } });
    assert.equal(off.robots, 'noindex,follow');
    assert.equal(seoHead('/shop/category/all', { config }).notFound, false);
    assert.equal(seoHead('/shop/category/nope', { config }).notFound, true);
    assert.equal(seoHead('/boutiques/gone', { config, boutique: null }).notFound, true);
  });

  it('the built description is cut at a word, under 160 letters', () => {
    const long = seoHead('/boutiques/x', {
      config,
      boutique: { id: 'x', name: 'X Boutique', tagline: 'word '.repeat(60), about: null, address: 'Road', area: 'Area', city: 'Hyderabad', pincode: null, latitude: null, longitude: null, image: null, rating: 0, reviewsCount: 0, opensAt: 'bad', closesAt: 'bad', closedOn: [], tags: [], seo: { seoTitle: null, seoDescription: null, noindex: false } },
    });
    assert.ok(long.description.length <= 160);
    assert.ok(long.description.endsWith('…'));
    const store = long.jsonLd.find(o => o['@type'] === 'ClothingStore')!;
    assert.equal(store.openingHoursSpecification, undefined);
    assert.equal(store.aggregateRating, undefined);
  });

  it('writes safe tags, robots.txt and a sitemap', () => {
    const tags = headTagsHtml({ ...seoHead('/', { config }), title: 'A "quoted" <b> & co' }, { ...config.settings, bingVerification: 'BINGCODE1234' });
    assert.match(tags, /<title>A &quot;quoted&quot; &lt;b&gt; &amp; co<\/title>/);
    assert.match(tags, /<meta name="msvalidate.01" content="BINGCODE1234" \/>/);
    assert.doesNotMatch(tags, /google-site-verification/);
    assert.equal(jsonForScript({ a: '</script><script>' }), '{"a":"\\u003c/script\\u003e\\u003cscript\\u003e"}');
    const robots = robotsTxt({ ...config.settings, robotsExtra: 'Disallow: /festive' });
    assert.match(robots, /Disallow: \/account\nDisallow: \/login/);
    assert.match(robots, /Disallow: \/festive\n\nSitemap: https:\/\/www.mystyleboutique.in\/sitemap.xml\n$/);
    const xml = sitemapXml('https://x.in/', [{ path: '/a&b', lastmod: '2026-12-25T10:00:00.000Z', priority: 0.8 }]);
    assert.match(xml, /<url><loc>https:\/\/x.in\/a&amp;b<\/loc><lastmod>2026-12-25<\/lastmod><priority>0.8<\/priority><\/url>/);
  });
});
