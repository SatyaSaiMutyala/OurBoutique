import { CATALOG, MAX_DRESS_QTY, type DressOrderStatus, type DressOrderView, type DressView, type Size } from '../../src/contract';
import { fakeOrders } from './fakeOrders';

/**
 * The shop part of the fake API (backend/src/modules/dresses: public.routes.ts and customer.routes.ts):
 * same routes, rules and messages. The sample dresses are on sale with the seed's stock, and Priya
 * has her delivered order #SO2038, as the seeded database has them.
 */
type Address = { id: string; label: string; flat: string | null; line1: string; area: string; city: string; pincode: string };
type Me = { id: string; name: string | null; addresses: Address[] };
type Res = { status: number; body: unknown };

const STOCK = [12, 8, 4, 10, 15, 6, 6, 5, 9, 3];

type FakeDress = DressView & { vendorPrice: number };
type FakeOrder = DressOrderView & { customerId: string };

export const fakeDresses: { dresses: FakeDress[]; orders: FakeOrder[]; next: number } = { dresses: [], orders: [], next: 2043 };

const BOUTIQUE_NAME: Record<string, string> = {
  'sri-vani': 'Sri Vani Boutique',
  'ritu-designer-studio': 'Ritu Designer Studio',
  'manju-fashion-hub': 'Manju Fashion Hub',
  'trendy-stitches': 'Trendy Stitches',
  'elegant-trends': 'Elegant Trends',
  'lakshmi-tailors': 'Lakshmi Tailors',
};

export function resetFakeDresses() {
  fakeDresses.dresses = CATALOG.map((p, i) => ({
    id: p.id,
    name: p.name,
    categoryId: p.categoryId,
    boutique: { id: p.boutiqueId, name: BOUTIQUE_NAME[p.boutiqueId] ?? p.boutiqueId, area: 'Jubilee Hills' },
    price: p.price,
    mrp: p.mrp,
    photos: p.photoKeys.map(k => `asset:product/${k}`),
    sizes: [...p.sizes],
    fabric: p.fabric,
    description: p.description,
    rating: p.rating,
    reviews: p.reviews,
    stock: STOCK[i] ?? 5,
    vendorPrice: p.vendorPrice,
  }));
  fakeDresses.next = 2043;
  const placed = '2026-11-22T13:10:00.000Z';
  const line = (id: string, size: Size, i: number) => {
    const d = fakeDresses.dresses.find(x => x.id === id)!;
    return { id: `SO2038-${i}`, dressId: d.id, name: d.name, photo: d.photos[0] ?? null, boutique: { id: d.boutique.id, name: d.boutique.name }, size, qty: 1, price: d.price, packedAt: '2026-11-23T09:00:00.000Z' };
  };
  const lines = [line('green-embroidered-salwar', 'M', 0), line('floral-print-kurti', 'M', 1)];
  fakeDresses.orders = [
    {
      id: 'SO2038',
      customerId: 'cus-priya',
      status: 'delivered',
      lines,
      total: lines.reduce((t, l) => t + l.price, 0),
      mrpTotal: 2599 + 1799,
      address: 'Home — Flat 402, Pearl Plaza, Road No. 36, Jubilee Hills, Hyderabad 500033',
      area: 'Jubilee Hills',
      paidWith: 'UPI',
      createdAt: placed,
      placedAt: placed,
      packedAt: '2026-11-23T09:00:00.000Z',
      shippedAt: '2026-11-23T15:00:00.000Z',
      deliveredAt: '2026-11-25T08:30:00.000Z',
      cancelledAt: null,
      cancelReason: null,
      refunded: 0,
      agent: { id: 'ag-ramesh', name: 'Ramesh', phone: '9700011223' },
      customer: { id: 'cus-priya', name: 'Priya Sharma' },
    },
  ];
}
resetFakeDresses();

/** A test moves an order on, as the boutique (packed) or our delivery partner (shipped, delivered) would. */
export function dressStep(id: string, status: Exclude<DressOrderStatus, 'unpaid' | 'cancelled'>) {
  const o = fakeDresses.orders.find(x => x.id === id);
  if (!o) return;
  const now = new Date().toISOString();
  o.status = status;
  if (status === 'packed') {
    o.packedAt = now;
    o.lines.forEach(l => (l.packedAt ??= now));
  }
  if (status === 'shipped') o.shippedAt = now;
  if (status === 'delivered') o.deliveredAt = now;
}

const ok = (body: unknown, message?: string, status = 200): Res => ({ status, body: message ? { data: body, message } : { data: body } });
const fail = (status: number, message: string, code: string, fields?: Record<string, string>): Res => ({ status, body: { message, code, ...(fields ? { fields } : {}) } });
const rupees = (n: number) => `₹${n.toLocaleString('en-IN')}`;
const page = <T,>(rows: T[]): Res => ({ status: 200, body: { data: rows, meta: { page: 1, limit: 100, total: rows.length, totalPages: 1 } } });
const view = ({ customerId: _c, ...o }: FakeOrder): DressOrderView => o;
const listed = (o: FakeOrder) => o.status !== 'unpaid' && !(o.status === 'cancelled' && !o.placedAt);

/** What the shop shows of a dress (not the boutique's own price). */
function forSale(d: FakeDress): DressView {
  const shown: DressView & { vendorPrice?: number } = { ...d };
  delete shown.vendorPrice;
  return shown;
}

/** GET /dresses (no login): on sale, sold out last. */
export function shopRoute(method: string, path: string): Res | null {
  if (method !== 'GET') return null;
  if (path === '/dresses') {
    const sale = fakeDresses.dresses.map(forSale);
    return page([...sale.filter(d => d.stock > 0), ...sale.filter(d => d.stock === 0)]);
  }
  const m = path.match(/^\/dresses\/([^/]+)$/);
  if (m) {
    const d = fakeDresses.dresses.find(x => x.id === decodeURIComponent(m[1]!));
    if (!d) return fail(404, 'We couldn’t find this dress. It may have been removed.', 'not_found');
    return ok(forSale(d));
  }
  return null;
}

const checkoutOf = (o: FakeOrder, me: Me) => ({
  paymentId: `p-${o.id}`,
  gateway: fakeOrders.gateway,
  keyId: fakeOrders.gateway === 'razorpay' ? 'rzp_test_key' : null,
  gatewayOrderId: `order_test_${o.id}_dress`,
  amount: o.total,
  amountPaise: o.total * 100,
  currency: 'INR',
  name: 'My Boutique',
  description: `Order #${o.id}`,
  prefill: { name: me.name ?? undefined, contact: '+919876543210' },
});

/** Pieces wanted per dress, and the first dress that hasn't enough left. */
function shortOf(lines: { dressId: string | null; qty: number }[]) {
  const want = new Map<string, number>();
  for (const l of lines) if (l.dressId) want.set(l.dressId, (want.get(l.dressId) ?? 0) + l.qty);
  for (const [id, qty] of want) {
    const d = fakeDresses.dresses.find(x => x.id === id);
    if (!d || d.stock < qty) return { d, left: d?.stock ?? 0 };
  }
  return null;
}

/** /me/dress-orders — her dress orders (website + customer app). */
export function dressOrdersRoute(method: string, path: string, body: Record<string, unknown>, me: Me): Res | null {
  if (!path.startsWith('/me/dress-orders')) return null;
  const mine = fakeDresses.orders.filter(o => o.customerId === me.id);

  if (path === '/me/dress-orders' && method === 'GET') return page(mine.filter(listed).map(view));
  if (path === '/me/dress-orders' && method === 'POST') {
    const lines = Array.isArray(body.lines) ? (body.lines as { dressId: string; size: Size; qty: number }[]) : [];
    if (!lines.length) return fail(400, 'Your bag is empty.', 'bag_empty');
    const address = me.addresses.find(a => a.id === body.addressId);
    if (!address) return fail(404, 'We couldn’t find this address. It may have been removed.', 'not_found');
    for (const l of lines) {
      const d = fakeDresses.dresses.find(x => x.id === l.dressId);
      if (!d) return fail(400, 'This dress isn’t available any more · remove it from your bag.', 'dress_gone');
      if (!d.sizes.includes(l.size)) return fail(400, `${d.name} isn’t available in ${l.size} any more · choose another size.`, 'size_gone');
      if (!(l.qty >= 1 && l.qty <= MAX_DRESS_QTY)) return fail(422, 'Please check the highlighted details and try again.', 'validation_failed');
    }
    const short = shortOf(lines);
    if (short?.d) {
      const msg = short.left === 0 ? `${short.d.name} just sold out · remove it from your bag.` : `Only ${short.left} ${short.left === 1 ? 'piece' : 'pieces'} of ${short.d.name} left · lower the quantity.`;
      return fail(409, msg, 'stock_short');
    }
    const id = `SO${fakeDresses.next++}`;
    const now = new Date().toISOString();
    const orderLines = lines.map((l, i) => {
      const d = fakeDresses.dresses.find(x => x.id === l.dressId)!;
      return { id: `${id}-${i}`, dressId: d.id, name: d.name, photo: d.photos[0] ?? null, boutique: { id: d.boutique.id, name: d.boutique.name }, size: l.size, qty: l.qty, price: d.price, packedAt: null };
    });
    const o: FakeOrder = {
      id,
      customerId: me.id,
      status: 'unpaid',
      lines: orderLines,
      total: orderLines.reduce((t, l) => t + l.price * l.qty, 0),
      mrpTotal: lines.reduce((t, l) => {
        const d = fakeDresses.dresses.find(x => x.id === l.dressId)!;
        return t + Math.max(d.mrp, d.price) * l.qty;
      }, 0),
      address: `${address.label} — ${[address.flat, address.line1, address.area].filter(Boolean).join(', ')}, ${address.city} ${address.pincode}`,
      area: address.area,
      paidWith: null,
      createdAt: now,
      placedAt: null,
      packedAt: null,
      shippedAt: null,
      deliveredAt: null,
      cancelledAt: null,
      cancelReason: null,
      refunded: 0,
      agent: null,
      customer: { id: me.id, name: me.name ?? 'Customer' },
    };
    fakeDresses.orders.unshift(o);
    fakeOrders.checkouts.push({ orderId: id, part: 'dress' });
    return ok({ order: view(o), checkout: checkoutOf(o, me) }, undefined, 201);
  }

  const m = path.match(/^\/me\/dress-orders\/([^/]+)(?:\/(checkout|checkout\/verify|cancel))?$/);
  if (!m) return null;
  const o = mine.find(x => x.id === decodeURIComponent(m[1]!));
  if (!o) return fail(404, 'We couldn’t find this order.', 'not_found');
  const action = m[2];
  if (!action && method === 'GET') return ok(view(o));
  if (method !== 'POST') return null;

  if (action === 'checkout') {
    if (o.status !== 'unpaid') return fail(409, 'This order is already paid.', 'already_paid');
    return ok(checkoutOf(o, me));
  }
  if (action === 'checkout/verify') {
    const okSignature = body.signature === 'test' ? /^pay_test_/.test(String(body.gatewayPaymentId)) : body.signature === 'rzp-signature';
    if (!okSignature) return fail(400, 'We couldn’t confirm this payment. If money left your account, it comes back within 5–7 days.', 'payment_not_verified');
    if (o.status !== 'unpaid') return ok(view(o), `Payment successful · Order #${o.id} placed.`);
    const now = new Date().toISOString();
    o.paidWith = String(body.via ?? (body.signature === 'test' ? 'Online' : 'UPI'));
    if (shortOf(o.lines)) {
      // Sold out while she paid: cancelled and refunded at once.
      Object.assign(o, { status: 'cancelled', cancelledAt: now, cancelReason: 'Sold out while paying', refunded: o.total });
      return ok(view(o), `Sorry, a dress in #${o.id} sold out while you paid · your money is being refunded.`);
    }
    for (const l of o.lines) {
      const d = fakeDresses.dresses.find(x => x.id === l.dressId);
      if (d) d.stock -= l.qty;
    }
    Object.assign(o, { status: 'placed', placedAt: now });
    return ok(view(o), `Payment successful · Order #${o.id} placed.`);
  }
  // cancel
  if (o.status !== 'placed' || o.lines.some(l => l.packedAt)) return fail(409, 'This order is already packed and can’t be cancelled. Please contact us.', 'order_status');
  for (const l of o.lines) {
    const d = fakeDresses.dresses.find(x => x.id === l.dressId);
    if (d) d.stock += l.qty;
  }
  Object.assign(o, { status: 'cancelled', cancelledAt: new Date().toISOString(), cancelReason: String(body.reason ?? 'Cancelled by the customer'), refunded: o.total });
  return ok(view(o), `#${o.id} cancelled · ${rupees(o.total)} will be refunded.`);
}
