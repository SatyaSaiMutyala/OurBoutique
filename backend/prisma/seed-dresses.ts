/**
 * Sample ready-made dresses (Phase 7): the shop catalogue the website and apps showed before the API
 * (shared/contract CATALOG, with the admin panel's stock), and six sample dress orders. Added once.
 */
import { CATALOG, dressPrice, type Size } from '../src/contract/index.js';
import { prisma } from '../src/db/prisma.js';
import { normalizeIndianPhone } from '../src/lib/phone.js';
import { platformSettings } from '../src/services/settings.js';
import { moveWallet } from '../src/modules/wallet/wallet.service.js';

/** Pieces left of each sample dress (admin panel's sample data); one is hidden by its boutique. */
const STOCK = [12, 8, 4, 10, 15, 6, 6, 5, 9, 3];
const HIDDEN = new Set(['royal-blue-skater']);
const SOLD = [214, 168, 96, 131, 88, 142, 77, 63, 54, 41];

type OrderSeed = {
  id: string;
  phone: string;
  lines: { dressId: string; size: Size; qty?: number }[];
  status: 'placed' | 'packed' | 'shipped' | 'delivered';
  placedOn: string;
  paidWith: string;
  agentId?: string;
  deliveredOn?: string;
};

const ORDERS: OrderSeed[] = [
  { id: 'SO2042', phone: '9848123456', lines: [{ dressId: 'maroon-embroidered-lehenga', size: 'M' }], status: 'placed', placedOn: '2026-12-24T10:12:00+05:30', paidWith: 'Card' },
  { id: 'SO2040', phone: '8790123456', lines: [{ dressId: 'blue-flared-western', size: 'S' }, { dressId: 'royal-blue-skater', size: 'M' }], status: 'packed', placedOn: '2026-12-23T17:45:00+05:30', paidWith: 'UPI' },
  { id: 'SO2039', phone: '9849012345', lines: [{ dressId: 'navy-off-shoulder-gown', size: 'M' }], status: 'shipped', placedOn: '2026-12-22T13:20:00+05:30', paidWith: 'UPI', agentId: 'ag-imran' },
  { id: 'SO2038', phone: '9876543210', lines: [{ dressId: 'green-embroidered-salwar', size: 'M' }, { dressId: 'floral-print-kurti', size: 'M' }], status: 'delivered', placedOn: '2026-11-22T18:40:00+05:30', paidWith: 'UPI', agentId: 'ag-ramesh', deliveredOn: '2026-11-25T14:00:00+05:30' },
  { id: 'SO2036', phone: '9849012345', lines: [{ dressId: 'pink-embroidered-kurti', size: 'M' }], status: 'placed', placedOn: '2026-12-24T09:10:00+05:30', paidWith: 'UPI' },
  { id: 'SO2021', phone: '9885012345', lines: [{ dressId: 'black-embroidered-kurti', size: 'L' }], status: 'delivered', placedOn: '2026-12-02T16:00:00+05:30', paidWith: 'UPI', agentId: 'ag-suresh', deliveredOn: '2026-12-05T12:30:00+05:30' },
];

const HOUR = 3_600_000;

export async function seedDresses() {
  let added = 0;
  for (const [i, p] of CATALOG.entries()) {
    if (await prisma.dress.findUnique({ where: { id: p.id }, select: { id: true } })) continue;
    if (!(await prisma.boutique.findUnique({ where: { id: p.boutiqueId }, select: { id: true } }))) continue;
    await prisma.dress.create({
      data: {
        id: p.id,
        boutiqueId: p.boutiqueId,
        name: p.name,
        categoryId: p.categoryId,
        vendorPrice: p.vendorPrice,
        mrp: p.mrp,
        sizes: p.sizes,
        stock: STOCK[i] ?? 5,
        fabric: p.fabric,
        description: p.description,
        photos: p.photoKeys.map(k => ({ url: `asset:product/${k}`, uploadId: null })),
        live: !HIDDEN.has(p.id),
        rating: p.rating,
        reviewsCount: p.reviews,
        sold: SOLD[i] ?? 0,
        createdAt: new Date(Date.UTC(2026, 8 + (i % 3), 3 + i * 2, 5, 30)),
      },
    });
    added++;
  }

  const settings = await platformSettings();
  for (const o of ORDERS) {
    if (await prisma.dressOrder.findUnique({ where: { id: o.id }, select: { id: true } })) continue;
    const customer = await prisma.customer.findUnique({ where: { phone: normalizeIndianPhone(o.phone)! }, include: { addresses: { where: { isDefault: true }, take: 1 } } });
    const dresses = await prisma.dress.findMany({ where: { id: { in: o.lines.map(l => l.dressId) } }, include: { boutique: { select: { dressCommissionPct: true } } } });
    const address = customer?.addresses[0];
    if (!customer || !address || dresses.length !== o.lines.length) continue;
    const placedAt = new Date(o.placedOn);
    const lines = o.lines.map((l, sortOrder) => {
      const d = dresses.find(x => x.id === l.dressId)!;
      const price = dressPrice(d.vendorPrice, d.boutique.dressCommissionPct ?? settings.defaultDressCommissionPct);
      const packed = o.status !== 'placed' ? new Date(placedAt.getTime() + 20 * HOUR) : null;
      return { dressId: d.id, boutiqueId: d.boutiqueId, name: d.name, photo: (d.photos as { url: string }[])[0]?.url ?? null, size: l.size, qty: l.qty ?? 1, price, vendorPrice: d.vendorPrice, packedAt: packed, sortOrder, mrp: d.mrp };
    });
    const total = lines.reduce((t, l) => t + l.price * l.qty, 0);
    const earning = lines.reduce((t, l) => t + l.vendorPrice * l.qty, 0);
    const packedAt = o.status !== 'placed' ? new Date(placedAt.getTime() + 20 * HOUR) : null;
    const shippedAt = o.status === 'shipped' || o.status === 'delivered' ? new Date(placedAt.getTime() + 26 * HOUR) : null;
    const deliveredAt = o.deliveredOn ? new Date(o.deliveredOn) : null;
    const ref = `seed${o.id.toLowerCase()}`;
    await prisma.$transaction(async tx => {
      await tx.dressOrder.create({
        data: {
          id: o.id,
          number: Number(o.id.slice(2)),
          customerId: customer.id,
          status: o.status,
          total,
          mrpTotal: lines.reduce((t, l) => t + Math.max(l.mrp, l.price) * l.qty, 0),
          earning,
          commission: total - earning,
          address: `${address.label} — ${[address.flat, address.line1, address.area].filter(Boolean).join(', ')}, ${address.city} ${address.pincode}`,
          area: address.area,
          paidWith: o.paidWith,
          agentId: o.agentId ?? null,
          placedAt,
          packedAt,
          shippedAt,
          deliveredAt,
          createdAt: placedAt,
          lines: { createMany: { data: lines.map(({ mrp: _m, ...l }) => l) } },
          payments: { create: { part: 'dress', amount: total, gateway: 'test', status: 'paid', method: o.paidWith, paidAt: placedAt, createdAt: placedAt, gatewayOrderId: `order_test_${ref}`, gatewayPaymentId: `pay_test_${ref}` } },
        },
      });
      if (deliveredAt) {
        const byBoutique = new Map<string, number>();
        for (const l of lines) byBoutique.set(l.boutiqueId, (byBoutique.get(l.boutiqueId) ?? 0) + l.vendorPrice * l.qty);
        for (const [boutiqueId, amount] of byBoutique) await moveWallet(tx, boutiqueId, 'earning', amount, { dressOrderId: o.id, at: deliveredAt });
      }
    });
    added++;
  }
  return added;
}
