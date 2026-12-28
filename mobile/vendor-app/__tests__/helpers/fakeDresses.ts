/* eslint-env jest */
import { CATALOG, dressPrice, type DressOrderView, type PartnerDressView, type Size } from '../../src/contract';

/**
 * The ready-made dress part of the fake partner API (backend/src/modules/dresses/partner.routes.ts): same
 * routes, rules and messages. Sri Vani starts with her sample dresses and the seeded orders (SO2036 to pack,
 * SO2021 delivered). A customer buying (`fakeDressOrder`) and our team's pickup and delivery
 * (`fakeDressStep`) are made as the customer app and the admin panel would.
 */
type Res = { status: number; body: unknown };
type Dress = Omit<PartnerDressView, 'status' | 'boutique' | 'price' | 'commissionPct' | 'rating' | 'reviews'> & { approval: 'approved' | 'pending' | 'rejected' };
type Line = DressOrderView['lines'][number] & { boutiqueId: string };
type Order = Omit<DressOrderView, 'lines' | 'customer'> & { lines: Line[]; customer: string };

const BOUTIQUE = { id: 'sri-vani', name: 'Sri Vani Boutique', area: 'Jubilee Hills' };
const PCT = 15;

export const fakeDresses: { dresses: Dress[]; orders: Order[]; uploads: Map<string, string>; approval: boolean; seq: number; next: number } = {
  dresses: [],
  orders: [],
  uploads: new Map(),
  approval: false,
  seq: 0,
  next: 2043,
};

const STOCK: Record<string, number> = { 'pink-embroidered-kurti': 12, 'black-embroidered-kurti': 6 };

function lineOf(d: Dress, size: Size, qty: number, packedAt: string | null): Line {
  return { id: `ln-${++fakeDresses.seq}`, dressId: d.id, name: d.name, photo: d.photos[0] ?? null, boutique: { id: BOUTIQUE.id, name: BOUTIQUE.name }, boutiqueId: BOUTIQUE.id, size, qty, price: dressPrice(d.vendorPrice, PCT), vendorPrice: d.vendorPrice, packedAt };
}

function orderOf(id: string, status: Order['status'], lines: Line[], customer: string, area: string, placedAt: string): Order {
  const done = status === 'delivered' ? placedAt : null;
  return {
    id,
    status,
    lines,
    total: lines.reduce((t, l) => t + l.price * l.qty, 0),
    mrpTotal: 0,
    address: area,
    area,
    paidWith: 'UPI',
    createdAt: placedAt,
    placedAt,
    packedAt: done,
    shippedAt: done,
    deliveredAt: done,
    cancelledAt: null,
    cancelReason: null,
    refunded: 0,
    agent: null,
    customer,
  };
}

export function resetFakeDresses() {
  fakeDresses.approval = false;
  fakeDresses.seq = 0;
  fakeDresses.next = 2043;
  fakeDresses.uploads = new Map();
  fakeDresses.dresses = CATALOG.filter(p => p.boutiqueId === BOUTIQUE.id).map((p, i) => ({
    id: p.id,
    name: p.name,
    categoryId: p.categoryId,
    vendorPrice: p.vendorPrice,
    mrp: p.mrp,
    photos: p.photoKeys.map(k => `asset:product/${k}`),
    sizes: p.sizes,
    stock: STOCK[p.id] ?? 5,
    fabric: p.fabric,
    description: p.description,
    live: true,
    approval: 'approved',
    rejectReason: null,
    sold: 0,
    createdAt: new Date(Date.UTC(2026, 10, 1 + i)).toISOString(),
  }));
  const [pink, black] = [fakeDresses.dresses.find(d => d.id === 'pink-embroidered-kurti')!, fakeDresses.dresses.find(d => d.id === 'black-embroidered-kurti')!];
  fakeDresses.orders = [
    orderOf('SO2036', 'placed', [lineOf(pink, 'M', 1, null)], 'Sneha Reddy', 'Banjara Hills', '2026-12-03T03:40:00.000Z'),
    orderOf('SO2021', 'delivered', [lineOf(black, 'L', 1, '2026-11-10T12:00:00.000Z')], 'Divya K', 'Madhapur', '2026-11-10T11:50:00.000Z'),
  ];
}

const statusOf = (d: Dress): PartnerDressView['status'] => (d.approval === 'pending' ? 'pending' : d.approval === 'rejected' ? 'rejected' : d.live ? 'live' : 'hidden');
const view = (d: Dress): PartnerDressView => {
  const rest: Partial<Dress> = { ...d };
  delete rest.approval;
  return { ...(rest as Omit<Dress, 'approval'>), boutique: BOUTIQUE, price: dressPrice(d.vendorPrice, PCT), commissionPct: PCT, status: statusOf(d), rating: 0, reviews: 0 };
};
const orderView = (o: Order): DressOrderView => {
  const lines = o.lines.filter(l => l.boutiqueId === BOUTIQUE.id).map(({ boutiqueId: _b, ...l }) => l);
  return {
    ...o,
    lines,
    total: lines.reduce((t, l) => t + l.price * l.qty, 0),
    customer: { name: o.customer.split(' ')[0]! },
    earning: lines.reduce((t, l) => t + (l.vendorPrice ?? 0) * l.qty, 0),
  };
};
const ok = (data: unknown, message?: string): Res => ({ status: 200, body: message ? { data, message } : { data } });
const fail = (status: number, message: string, code: string): Res => ({ status, body: { message, code } });
const page = (items: unknown[]): Res => ({ status: 200, body: { data: items, meta: { page: 1, limit: 100, total: items.length, totalPages: 1 } } });

/** POST /uploads (purpose dress-photo): the file is "stored" and gets an id. */
export function fakeUpload(): Res {
  const id = `up-${++fakeDresses.seq}`;
  const url = `https://photos.example.com/${id}.jpg`;
  fakeDresses.uploads.set(id, url);
  return { status: 201, body: { data: { id, url, mime: 'image/jpeg', size: 1000, width: 800, height: 1000, purpose: 'dress-photo', createdAt: new Date().toISOString() }, message: 'Uploaded.' } };
}

/** Upload ids → their URL; URLs the dress already has stay. */
function photosOf(refs: unknown, before: string[] = []): string[] | Res {
  if (!Array.isArray(refs) || !refs.length) return fail(422, 'Add at least one photo of the dress.', 'validation_failed');
  const out: string[] = [];
  for (const r of refs as string[]) {
    const url = fakeDresses.uploads.get(r) ?? (before.includes(r) ? r : undefined);
    if (!url) return fail(400, 'We couldn’t find one of the photos. Please add it again.', 'photo_not_found');
    out.push(url);
  }
  return out;
}

export function partnerDressesRoute(method: string, path: string, body: Record<string, unknown>, approved: boolean): Res | null {
  if (!path.startsWith('/partner/dresses') && !path.startsWith('/partner/dress-orders')) return null;
  if (!approved) return fail(403, 'Your boutique is waiting for approval. We’ll let you know once it’s live.', 'partner_pending');

  if (path === '/partner/dresses' && method === 'GET') return page([...fakeDresses.dresses].sort((a, b) => b.createdAt.localeCompare(a.createdAt)).map(view));
  if (path === '/partner/dresses' && method === 'POST') {
    const photos = photosOf(body.photos);
    if (!Array.isArray(photos)) return photos;
    const name = String(body.name);
    const d: Dress = {
      id: `${name.toLowerCase().replace(/[^a-z0-9]+/g, '-')}`,
      name,
      categoryId: body.categoryId as Dress['categoryId'],
      vendorPrice: Number(body.vendorPrice),
      mrp: typeof body.mrp === 'number' ? body.mrp : dressPrice(Number(body.vendorPrice), PCT),
      photos,
      sizes: body.sizes as Size[],
      stock: Number(body.stock),
      fabric: String(body.fabric ?? ''),
      description: String(body.description ?? ''),
      live: body.live !== false,
      approval: fakeDresses.approval ? 'pending' : 'approved',
      rejectReason: null,
      sold: 0,
      createdAt: new Date().toISOString(),
    };
    fakeDresses.dresses.push(d);
    const message = fakeDresses.approval ? `${name} added · it shows in the shop once our team approves it.` : `${name} added · customers can buy it now.`;
    return { status: 201, body: { data: view(d), message } };
  }
  const dressMatch = /^\/partner\/dresses\/([^/]+)$/.exec(path);
  if (dressMatch) {
    const d = fakeDresses.dresses.find(x => x.id === decodeURIComponent(dressMatch[1]!));
    if (!d) return fail(404, 'We couldn’t find this dress. It may have been removed.', 'not_found');
    if (method === 'GET') return ok(view(d));
    if (method === 'DELETE') {
      fakeDresses.dresses = fakeDresses.dresses.filter(x => x !== d);
      return ok(null, `${d.name} removed.`);
    }
    if (method === 'PATCH') {
      const keys = Object.keys(body);
      const onlyLive = keys.length === 1 && keys[0] === 'live';
      if (body.photos !== undefined) {
        const photos = photosOf(body.photos, d.photos);
        if (!Array.isArray(photos)) return photos;
        d.photos = photos;
      }
      if (body.name !== undefined) d.name = String(body.name);
      if (body.categoryId !== undefined) d.categoryId = body.categoryId as Dress['categoryId'];
      if (body.vendorPrice !== undefined) d.vendorPrice = Number(body.vendorPrice);
      if (body.mrp !== undefined) d.mrp = Number(body.mrp);
      if (body.sizes !== undefined) d.sizes = body.sizes as Size[];
      if (body.stock !== undefined) d.stock = Number(body.stock);
      if (body.fabric !== undefined) d.fabric = String(body.fabric);
      if (body.description !== undefined) d.description = String(body.description);
      if (body.live !== undefined) d.live = body.live === true;
      if (d.approval === 'rejected' && !onlyLive) {
        d.approval = fakeDresses.approval ? 'pending' : 'approved';
        d.rejectReason = null;
      }
      const message = onlyLive ? (d.live ? `${d.name} is live in the shop.` : `${d.name} is hidden from customers.`) : `${d.name} saved.`;
      return ok(view(d), message);
    }
  }

  if (path === '/partner/dress-orders' && method === 'GET') return page(fakeDresses.orders.filter(o => o.placedAt).map(orderView));
  const packMatch = /^\/partner\/dress-orders\/([^/]+)\/pack$/.exec(path);
  if (packMatch && method === 'POST') {
    const o = fakeDresses.orders.find(x => x.id === decodeURIComponent(packMatch[1]!));
    if (!o) return fail(404, 'We couldn’t find this order.', 'not_found');
    const mine = o.lines.filter(l => l.boutiqueId === BOUTIQUE.id);
    if (o.status !== 'placed') return fail(400, 'This order has already moved on. Pull down to refresh.', 'dress_order_moved_on');
    if (mine.every(l => l.packedAt)) return fail(400, 'You’ve already packed this order.', 'already_packed');
    const now = new Date().toISOString();
    mine.forEach(l => (l.packedAt = now));
    const all = o.lines.every(l => l.packedAt);
    if (all) {
      o.status = 'packed';
      o.packedAt = now;
    }
    return ok(orderView(o), all ? `#${o.id} packed · our delivery partner will pick it up.` : `#${o.id} packed · we’ll pick it up once the other boutique packs its part.`);
  }
  return null;
}

/** A customer pays for dresses (customer app): the stock goes down, the order waits to be packed. */
export function fakeDressOrder(lines: Array<{ dressId: string; size: Size; qty: number }>, customer = 'Priya Sharma', area = 'Jubilee Hills', otherBoutique = false): string {
  const id = `SO${fakeDresses.next++}`;
  const made = lines.map(l => {
    const d = fakeDresses.dresses.find(x => x.id === l.dressId)!;
    d.stock -= l.qty;
    d.sold += l.qty;
    return lineOf(d, l.size, l.qty, null);
  });
  if (otherBoutique) made.push({ ...made[0]!, id: `ln-${++fakeDresses.seq}`, boutique: { id: 'ritu-designer-studio', name: 'Ritu Designer Studio' }, boutiqueId: 'ritu-designer-studio', name: 'Floral Print Cotton Kurti' });
  fakeDresses.orders.unshift(orderOf(id, 'placed', made, customer, area, new Date().toISOString()));
  return id;
}

/** Our team (admin panel): the other boutique packs, the pickup, the delivery (the earning goes in the wallet). */
export function fakeDressStep(id: string, to: 'otherPacked' | 'shipped' | 'delivered' | 'cancelled', credit?: (amount: number, order: { id: string; title: string; customer: string; orderValue: number; commission: number; cashKept: number }) => void) {
  const o = fakeDresses.orders.find(x => x.id === id)!;
  const now = new Date().toISOString();
  if (to === 'otherPacked') {
    o.lines.filter(l => l.boutiqueId !== BOUTIQUE.id).forEach(l => (l.packedAt = now));
    if (o.lines.every(l => l.packedAt)) o.status = 'packed';
    return;
  }
  o.status = to;
  if (to === 'shipped') o.shippedAt = now;
  if (to === 'cancelled') {
    o.cancelledAt = now;
    o.lines.forEach(l => {
      const d = fakeDresses.dresses.find(x => x.id === l.dressId);
      if (d) d.stock += l.qty;
    });
  }
  if (to === 'delivered') {
    o.deliveredAt = now;
    const mine = orderView(o);
    credit?.(mine.earning ?? 0, { id: o.id, title: mine.lines.map(l => l.name).join(', '), customer: o.customer, orderValue: mine.total, commission: mine.total - (mine.earning ?? 0), cashKept: 0 });
  }
}
