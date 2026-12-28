import {
  dressPrice,
  type DressBody,
  type DressOrderView,
  type DressStatus,
  type DressView,
  type PartnerDressView,
  type ShopCategoryId,
  type Size,
} from '../../contract/index.js';
import { prisma } from '../../db/prisma.js';
import { Prisma } from '../../generated/prisma/client.js';
import type { ActorType } from '../../generated/prisma/enums.js';
import { badRequest, conflict, invalid, notFound } from '../../lib/ApiError.js';
import { Messages } from '../../lib/messages.js';
import { removeUpload } from '../../services/uploads.js';
import { platformSettings } from '../../services/settings.js';
import { LIVE } from '../boutiques/boutiques.service.js';
import { localPhone } from '../customers/customers.service.js';
import { paymentView } from '../payments/payments.service.js';
import { moveWallet } from '../wallet/wallet.service.js';
import { announceDressOrder } from '../../services/announce.js';
import { liveDressOrder } from '../../realtime/live.js';

/**
 * Ready-made dresses (Phase 7). A boutique sells its own dresses at its own price; customers pay that
 * price + the boutique's dress commission. A dress order can hold several boutiques' dresses: each packs
 * its own part, our delivery partner collects and delivers, and each boutique's wallet gets its price × qty.
 * Stock is taken when the payment comes in (no holds, nothing on a timer); if a dress sold out meanwhile
 * the order is cancelled and refunded by itself.
 */

type Tx = Prisma.TransactionClient;
type By = { type: ActorType | 'system'; id?: string | null };
export type PhotoRef = { url: string; uploadId: string | null };

/** Dress orders are numbered on from the sample ones: "SO2043". */
export const FIRST_DRESS_ORDER_NUMBER = 2043;
export const dressOrderIdFor = (n: number) => `SO${n}`;

const iso = (d: Date | null) => (d ? d.toISOString() : null);

/* ─── Dresses ────────────────────────────────────────────────── */

export const dressInclude = { boutique: { select: { id: true, name: true, area: true, dressCommissionPct: true } } } satisfies Prisma.DressInclude;
export type DressRow = Prisma.DressGetPayload<{ include: typeof dressInclude }>;

/** What customers can buy: approved, switched on, from a boutique that is live. */
export const IN_SHOP: Prisma.DressWhereInput = { approval: 'approved', live: true, boutique: LIVE };

/** % added on top of a boutique's dress prices (its own, else the platform default). */
export async function commissionPctOf(boutique: { dressCommissionPct: number | null }) {
  return boutique.dressCommissionPct ?? (await platformSettings()).defaultDressCommissionPct;
}

export function dressStatusOf(d: Pick<DressRow, 'approval' | 'live'>): DressStatus {
  if (d.approval === 'pending') return 'pending';
  if (d.approval === 'rejected') return 'rejected';
  return d.live ? 'live' : 'hidden';
}

export const photosOf = (d: { photos: unknown }) => (Array.isArray(d.photos) ? (d.photos as PhotoRef[]) : []);

export function dressView(d: DressRow, defaultPct: number): DressView {
  const pct = d.boutique.dressCommissionPct ?? defaultPct;
  const price = dressPrice(d.vendorPrice, pct);
  return {
    id: d.id,
    name: d.name,
    categoryId: d.categoryId as ShopCategoryId,
    boutique: { id: d.boutique.id, name: d.boutique.name, area: d.boutique.area },
    price,
    mrp: Math.max(d.mrp, price),
    photos: photosOf(d).map(p => p.url),
    sizes: d.sizes as Size[],
    fabric: d.fabric,
    description: d.description,
    rating: d.rating,
    reviews: d.reviewsCount,
    stock: d.stock,
  };
}

export function partnerDressView(d: DressRow, defaultPct: number): PartnerDressView {
  return {
    ...dressView(d, defaultPct),
    vendorPrice: d.vendorPrice,
    commissionPct: d.boutique.dressCommissionPct ?? defaultPct,
    status: dressStatusOf(d),
    live: d.live,
    rejectReason: d.rejectReason,
    sold: d.sold,
    createdAt: d.createdAt.toISOString(),
  };
}

/** Status filter of the partner's and the admin's lists. */
export function dressStatusWhere(status: string | undefined): Prisma.DressWhereInput {
  switch (status) {
    case 'pending':
      return { approval: 'pending' };
    case 'rejected':
      return { approval: 'rejected' };
    case 'hidden':
      return { approval: 'approved', live: false };
    case 'live':
      return { approval: 'approved', live: true, stock: { gt: 0 } };
    case 'soldOut':
      return { approval: 'approved', live: true, stock: 0 };
    default:
      return {};
  }
}

/** "pink-embroidered-kurti", or with a short tail when the name is taken. */
export async function freeDressId(name: string) {
  const base =
    name
      .toLowerCase()
      .replace(/[^a-z0-9]+/g, '-')
      .replace(/^-|-$/g, '')
      .slice(0, 48) || 'dress';
  if (!(await prisma.dress.findUnique({ where: { id: base }, select: { id: true } }))) return base;
  for (;;) {
    const id = `${base}-${Math.random().toString(36).slice(2, 7)}`;
    if (!(await prisma.dress.findUnique({ where: { id }, select: { id: true } }))) return id;
  }
}

/**
 * The photos to keep: a URL the dress already has stays; anything else must be a `dress-photo` upload
 * of this account. Returns them in the order sent, plus the uploads that were dropped.
 */
export async function resolvePhotos(sent: string[], owner: { type: ActorType; id: string }, existing: PhotoRef[] = []) {
  const kept: PhotoRef[] = [];
  for (const ref of sent) {
    const had = existing.find(p => p.url === ref || p.uploadId === ref);
    if (had) {
      if (!kept.includes(had)) kept.push(had);
      continue;
    }
    const upload = await prisma.upload.findFirst({
      where: { id: ref, purpose: 'dress-photo', ...(owner.type === 'admin' ? {} : { ownerType: owner.type, ownerId: owner.id }) },
      select: { id: true, url: true },
    });
    if (!upload) throw invalid({ photos: Messages.dressPhotoNotFound }, Messages.dressPhotoNotFound);
    if (!kept.some(p => p.uploadId === upload.id)) kept.push({ url: upload.url, uploadId: upload.id });
  }
  const dropped = existing.filter(p => p.uploadId && !kept.some(k => k.uploadId === p.uploadId));
  return { photos: kept, dropped };
}

/** Deletes uploads a dress no longer uses (best effort: the dress is already saved). */
export async function dropPhotos(photos: PhotoRef[]) {
  for (const p of photos) if (p.uploadId) await removeUpload(p.uploadId, { type: 'admin', id: 'system' }).catch(() => undefined);
}

/** MRP left empty = no discount shown (MRP = what customers pay); never below the customer price. */
export function mrpFor(body: Pick<DressBody, 'vendorPrice' | 'mrp'>, pct: number) {
  const price = dressPrice(body.vendorPrice, pct);
  if (body.mrp == null || body.mrp === 0) return price;
  if (body.mrp < price) throw invalid({ mrp: Messages.dressMrpTooLow(price) }, Messages.dressMrpTooLow(price));
  return body.mrp;
}

export async function findDress(where: Prisma.DressWhereInput) {
  const row = await prisma.dress.findFirst({ where, include: dressInclude });
  if (!row) throw notFound(Messages.dressNotFound);
  return row;
}

/* ─── Dress orders ───────────────────────────────────────────── */

export const dressOrderInclude = {
  lines: { orderBy: { sortOrder: 'asc' }, include: { boutique: { select: { id: true, name: true } } } },
  customer: { select: { id: true, name: true, phone: true, area: true } },
  agent: true,
  payments: { include: { refunds: { orderBy: { createdAt: 'asc' } } }, orderBy: { createdAt: 'asc' } },
} satisfies Prisma.DressOrderInclude;
export type DressOrderRow = Prisma.DressOrderGetPayload<{ include: typeof dressOrderInclude }>;

export type DressAudience = 'customer' | 'partner' | 'admin';

/**
 * The partner sees only its own pieces, the customer's first name and area, and what it earns;
 * the customer never sees the boutiques' prices or our commission.
 */
export function dressOrderView(o: DressOrderRow, audience: DressAudience, boutiqueId?: string): DressOrderView {
  const lines = (audience === 'partner' ? o.lines.filter(l => l.boutiqueId === boutiqueId) : o.lines).map(l => ({
    id: l.id,
    dressId: l.dressId,
    name: l.name,
    photo: l.photo,
    boutique: l.boutique,
    size: l.size as Size,
    qty: l.qty,
    price: l.price,
    ...(audience === 'customer' ? {} : { vendorPrice: l.vendorPrice }),
    packedAt: iso(l.packedAt),
  }));
  const name = o.customer.name ?? 'Customer';
  const base: DressOrderView = {
    id: o.id,
    status: o.status,
    lines,
    total: audience === 'partner' ? lines.reduce((t, l) => t + l.price * l.qty, 0) : o.total,
    mrpTotal: o.mrpTotal,
    address: audience === 'partner' ? o.area : o.address,
    area: o.area,
    paidWith: o.paidWith,
    createdAt: o.createdAt.toISOString(),
    placedAt: iso(o.placedAt),
    packedAt: iso(o.packedAt),
    shippedAt: iso(o.shippedAt),
    deliveredAt: iso(o.deliveredAt),
    cancelledAt: iso(o.cancelledAt),
    cancelReason: o.cancelReason,
    refunded: audience === 'partner' ? 0 : o.refunded,
    agent: o.agent ? { id: o.agent.id, name: o.agent.name, phone: localPhone(o.agent.phone) } : null,
    customer: audience === 'admin' ? { id: o.customer.id, name, phone: localPhone(o.customer.phone) } : audience === 'partner' ? { name: name.split(' ')[0]! } : { id: o.customer.id, name },
  };
  if (audience === 'partner') return { ...base, earning: lines.reduce((t, l) => t + (l.vendorPrice ?? 0) * l.qty, 0) };
  if (audience === 'admin') return { ...base, earning: o.earning, commission: o.commission, payments: o.payments.map(p => paymentView(p)) };
  return base;
}

export async function findDressOrder(where: Prisma.DressOrderWhereInput) {
  const row = await prisma.dressOrder.findFirst({ where, include: dressOrderInclude });
  if (!row) throw notFound(Messages.dressOrderNotFound);
  return row;
}

async function nextDressOrderNumber(tx: Tx) {
  const last = await tx.dressOrder.aggregate({ _max: { number: true } });
  return Math.max(FIRST_DRESS_ORDER_NUMBER, (last._max.number ?? 0) + 1);
}

/** "Home — Flat 302, Pearl Plaza, Road No. 36, Jubilee Hills, Hyderabad 500033" */
export const addressLine = (a: { label: string; flat: string | null; line1: string; area: string; city: string; pincode: string }) =>
  `${a.label} — ${[a.flat, a.line1, a.area].filter(Boolean).join(', ')}, ${a.city} ${a.pincode}`;

/** Pieces wanted per dress (two sizes of one dress share its stock). */
const qtyByDress = (lines: { dressId: string | null; qty: number }[]) => {
  const m = new Map<string, number>();
  for (const l of lines) if (l.dressId) m.set(l.dressId, (m.get(l.dressId) ?? 0) + l.qty);
  return m;
};

/**
 * The bag priced by the server (live dresses, offered sizes, enough stock), saved as an `unpaid` order.
 * Nothing is held: the stock is taken when the payment comes in.
 */
export async function createDressOrder(customerId: string, body: { lines: { dressId: string; size: Size; qty: number }[]; addressId: string }) {
  const address = await prisma.customerAddress.findFirst({ where: { id: body.addressId, customerId } });
  if (!address) throw invalid({ addressId: Messages.addressNotFound }, Messages.addressNotFound);
  const ids = [...new Set(body.lines.map(l => l.dressId))];
  const [rows, settings] = await Promise.all([prisma.dress.findMany({ where: { id: { in: ids }, ...IN_SHOP }, include: dressInclude }), platformSettings()]);
  const byId = new Map(rows.map(r => [r.id, r]));
  // One line per dress and size.
  const merged = new Map<string, { dressId: string; size: Size; qty: number }>();
  for (const l of body.lines) {
    const k = `${l.dressId}|${l.size}`;
    const had = merged.get(k);
    merged.set(k, { ...l, qty: (had?.qty ?? 0) + l.qty });
  }
  const lines = [...merged.values()].map((l, sortOrder) => {
    const d = byId.get(l.dressId);
    if (!d) throw badRequest(Messages.dressGone(rows.find(r => r.id === l.dressId)?.name ?? 'A dress in your bag'), 'dress_gone');
    if (!(d.sizes as string[]).includes(l.size)) throw badRequest(Messages.dressSizeGone(d.name, l.size), 'dress_size_gone');
    const pct = d.boutique.dressCommissionPct ?? settings.defaultDressCommissionPct;
    return { dressId: d.id, boutiqueId: d.boutiqueId, name: d.name, photo: photosOf(d)[0]?.url ?? null, size: l.size, qty: l.qty, price: dressPrice(d.vendorPrice, pct), vendorPrice: d.vendorPrice, mrp: Math.max(d.mrp, dressPrice(d.vendorPrice, pct)), sortOrder };
  });
  for (const [dressId, qty] of qtyByDress(lines)) {
    const d = byId.get(dressId)!;
    if (d.stock < qty) throw badRequest(Messages.dressStockShort(d.name, d.stock), 'dress_stock');
  }
  const total = lines.reduce((t, l) => t + l.price * l.qty, 0);
  const earning = lines.reduce((t, l) => t + l.vendorPrice * l.qty, 0);
  const mrpTotal = lines.reduce((t, l) => t + l.mrp * l.qty, 0);
  for (let attempt = 0; ; attempt++) {
    try {
      return await prisma.$transaction(async tx => {
        const number = await nextDressOrderNumber(tx);
        const id = dressOrderIdFor(number);
        await tx.dressOrder.create({
          data: {
            id,
            number,
            customerId,
            total,
            mrpTotal,
            earning,
            commission: total - earning,
            address: addressLine(address).slice(0, 300),
            area: address.area,
            lines: { createMany: { data: lines.map(({ mrp: _mrp, ...l }) => l) } },
          },
        });
        return id;
      });
    } catch (err) {
      if ((err as { code?: string }).code !== 'P2002' || attempt >= 4) throw err;
    }
  }
}

/**
 * Paid: takes the stock (rows locked, so two payments can't sell the last piece twice) and places the
 * order. 'soldOut' leaves the order cancelled for the caller to refund.
 */
export async function placeDressOrder(tx: Tx, orderId: string, paidWith: string, now = new Date()): Promise<'applied' | 'orphan' | 'soldOut'> {
  const order = await tx.dressOrder.findUniqueOrThrow({ where: { id: orderId }, include: { lines: true } });
  if (order.status !== 'unpaid') return 'orphan';
  const wanted = qtyByDress(order.lines);
  const ids = [...wanted.keys()];
  const stock = ids.length
    ? await tx.$queryRaw<{ id: string; stock: number; approval: string; live: number | boolean }[]>`SELECT id, stock, approval, live FROM dresses WHERE id IN (${Prisma.join(ids)}) FOR UPDATE`
    : [];
  const short = order.lines.some(l => !l.dressId) || ids.some(id => {
    const row = stock.find(s => s.id === id);
    return !row || Number(row.stock) < wanted.get(id)! || row.approval !== 'approved' || !Number(row.live);
  });
  if (short) {
    await tx.dressOrder.update({ where: { id: orderId }, data: { status: 'cancelled', cancelledAt: now, cancelledBy: 'system', cancelReason: 'Sold out while paying', paidWith } });
    announceDressOrder(orderId, 'soldOut');
    return 'soldOut';
  }
  for (const [id, qty] of wanted) await tx.dress.update({ where: { id }, data: { stock: { decrement: qty }, sold: { increment: qty } } });
  await tx.dressOrder.update({ where: { id: orderId }, data: { status: 'placed', placedAt: now, paidWith } });
  announceDressOrder(orderId, 'placed');
  return 'applied';
}

/** Puts the pieces back on sale (a paid order was cancelled). */
async function restock(tx: Tx, lines: { dressId: string | null; qty: number }[]) {
  for (const [id, qty] of qtyByDress(lines)) {
    await tx.dress.updateMany({ where: { id }, data: { stock: { increment: qty }, sold: { decrement: qty } } });
  }
}

/** This boutique packed its pieces; the order is packed once every boutique has. */
export async function packFor(order: DressOrderRow, boutiqueId: string, now = new Date()) {
  if (order.status !== 'placed') throw conflict(order.status === 'packed' ? Messages.dressAlreadyPacked : Messages.dressOrderMovedOn, 'order_status');
  const mine = order.lines.filter(l => l.boutiqueId === boutiqueId);
  if (!mine.length) throw notFound(Messages.dressOrderNotFound);
  if (mine.every(l => l.packedAt)) throw conflict(Messages.dressAlreadyPacked, 'already_packed');
  return prisma.$transaction(async tx => {
    await tx.dressOrderLine.updateMany({ where: { orderId: order.id, boutiqueId, packedAt: null }, data: { packedAt: now } });
    const left = await tx.dressOrderLine.count({ where: { orderId: order.id, packedAt: null } });
    if (left === 0) {
      await tx.dressOrder.updateMany({ where: { id: order.id, status: 'placed' }, data: { status: 'packed', packedAt: now } });
      announceDressOrder(order.id, 'packed');
    } else {
      // One boutique of several packed: the others' apps and the admin panel see it.
      liveDressOrder(order.id);
    }
    return left === 0;
  });
}

/** Every boutique's earning into its wallet, once per boutique. */
async function creditDressDelivery(tx: Tx, order: { id: string; lines: { boutiqueId: string; vendorPrice: number; qty: number }[] }, at: Date) {
  const byBoutique = new Map<string, number>();
  for (const l of order.lines) byBoutique.set(l.boutiqueId, (byBoutique.get(l.boutiqueId) ?? 0) + l.vendorPrice * l.qty);
  for (const [boutiqueId, amount] of byBoutique) {
    const already = await tx.walletEntry.findFirst({ where: { dressOrderId: order.id, boutiqueId }, select: { id: true } });
    if (!already && amount > 0) await moveWallet(tx, boutiqueId, 'earning', amount, { dressOrderId: order.id, at });
  }
}

/** The admin records the delivery steps (our delivery partner's, or the boutique's own when they are off). */
export async function adminDressStep(order: DressOrderRow, step: 'packed' | 'pickedUp' | 'delivered', now = new Date()) {
  const { deliveryPartners } = await platformSettings();
  await prisma.$transaction(async tx => {
    if (step === 'packed') {
      if (order.status !== 'placed') throw conflict(Messages.dressOrderMovedOn, 'order_status');
      await tx.dressOrderLine.updateMany({ where: { orderId: order.id, packedAt: null }, data: { packedAt: now } });
      await tx.dressOrder.update({ where: { id: order.id }, data: { status: 'packed', packedAt: now } });
      announceDressOrder(order.id, 'packed');
      return;
    }
    if (step === 'pickedUp') {
      if (order.status === 'placed') throw badRequest(Messages.dressNotPacked, 'not_packed');
      if (order.status !== 'packed') throw conflict(Messages.dressOrderMovedOn, 'order_status');
      if (deliveryPartners && !order.agentId) throw badRequest(Messages.dressNeedsAgent(order.id), 'agent_needed');
      await tx.dressOrder.update({ where: { id: order.id }, data: { status: 'shipped', shippedAt: now } });
      announceDressOrder(order.id, 'shipped');
      return;
    }
    if (order.status !== 'shipped') throw conflict(Messages.dressOrderMovedOn, 'order_status');
    const moved = await tx.dressOrder.updateMany({ where: { id: order.id, status: 'shipped' }, data: { status: 'delivered', deliveredAt: now } });
    if (!moved.count) throw conflict(Messages.dressOrderMovedOn, 'order_status');
    await creditDressDelivery(tx, order, now);
    announceDressOrder(order.id, 'delivered');
  });
}

/**
 * Cancels a paid order (not delivered): the pieces go back on sale. The caller refunds the payment.
 * Returns what can still be refunded.
 */
export async function cancelDressOrder(order: DressOrderRow, by: By, reason: string, now = new Date()) {
  if (order.status === 'delivered' || order.status === 'cancelled' || order.status === 'unpaid') throw conflict(Messages.dressOrderMovedOn, 'order_status');
  await prisma.$transaction(async tx => {
    const moved = await tx.dressOrder.updateMany({ where: { id: order.id, status: order.status }, data: { status: 'cancelled', cancelledAt: now, cancelledBy: by.type, cancelReason: reason.slice(0, 300) } });
    if (!moved.count) throw conflict(Messages.dressOrderMovedOn, 'order_status');
    await restock(tx, order.lines);
  });
  announceDressOrder(order.id, 'cancelled', by);
  const sum = await prisma.payment.aggregate({ where: { dressOrderId: order.id, status: 'paid' }, _sum: { amount: true, refunded: true } });
  return (sum._sum.amount ?? 0) - (sum._sum.refunded ?? 0);
}

/** Puts the order the API answers with. */
export const answerDressOrder = async (id: string, audience: DressAudience, boutiqueId?: string) => dressOrderView(await findDressOrder({ id }), audience, boutiqueId);
