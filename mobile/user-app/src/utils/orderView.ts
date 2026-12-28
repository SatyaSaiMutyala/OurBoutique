import type { ImageSourcePropType } from 'react-native';
import type { OrderStatus, OrderView } from '../contract';
import { dateTimeLabelOf, dayLabelOf, servicesFor, visitDayLabel } from '../data/booking';
import { photoSource } from '../data/boutiqueAssets';
import { findBoutique, tailorFor } from '../data/boutiques';
import { SAMPLE_ORDER_EXTRAS } from '../data/orders';
import { images } from '../assets/images';
import type { BillItem, Order } from '../types/models';

/**
 * An order as the API sends it (GET /me/orders) → the app's `Order`, so every screen shows it as
 * before. Times are shown in India time: "Wed, 3 Dec · 4:40 PM".
 */
const unique = (list: string[]) => [...new Set(list.filter(Boolean))];

/** "Fri, 5 Dec": standard stitching is ready 3 days after the visit, Fastrack the next day. */
function readyByOf(v: OrderView): string {
  const d = new Date(`${v.visit.date}T00:00:00Z`);
  d.setUTCDate(d.getUTCDate() + (v.fastrack ? 1 : 3));
  return visitDayLabel(d.toISOString().slice(0, 10));
}

/** Bill lines the customer sees: stitching, home visit (₹0 = Free), Fastrack, then the coupon and her rewards as minus lines. */
function billOf(v: OrderView): BillItem[] {
  const lines: BillItem[] = [
    { label: v.title, amount: v.bill.stitching },
    { label: 'Home visit', amount: v.bill.homeVisit - v.bill.visitWaiver },
  ];
  if (v.bill.fastrack) lines.push({ label: 'Fastrack (24 hrs)', amount: v.bill.fastrack });
  if (v.coupon && v.coupon.amount > 0) lines.push({ label: `Coupon ${v.coupon.code}`, amount: -v.coupon.amount });
  // Her rewards (scratch cards, referrals) — paid by us, like coupons.
  if (v.bill.rewards > 0) lines.push({ label: 'Rewards', amount: -v.bill.rewards });
  return lines;
}

export function toOrder(v: OrderView): Order {
  const boutique = findBoutique(v.boutique.id);
  const sample = tailorFor(v.boutique.id);
  const reference = photoSource(v.referencePhoto);
  const levels = unique(v.items.map(i => i.designName)).join(', ');
  const designNote = v.referencePhoto ? 'As per reference photo' : 'Design discussed at home visit';
  const design = levels ? `${levels} · ${designNote}` : designNote;
  const at = (...statuses: OrderStatus[]) => v.timeline.find(t => statuses.includes(t.status))?.at;
  const cancelled = at('cancelled', 'rejected');
  const boutiqueImage: ImageSourcePropType = boutique?.image ?? photoSource(v.boutique.image) ?? images.boutiques.shopInside;
  const pieceImage = servicesFor(v.boutique.id).find(s => s.itemId === v.items[0]?.itemId)?.image;
  const bal = v.balancePayment;

  const order: Order = {
    id: v.id,
    item: v.title,
    details: [...unique(v.items.map(i => i.person)), design].join(' · '),
    design,
    instructions: v.notes ?? undefined,
    coupon: v.coupon?.code,
    boutique: v.boutique.name,
    boutiqueId: v.boutique.id,
    boutiqueImage,
    image: reference ?? pieceImage ?? boutiqueImage,
    status: v.status,
    fastrack: v.fastrack,
    bill: billOf(v),
    bookedOn: dateTimeLabelOf(v.createdAt),
    visit: { date: visitDayLabel(v.visit.date), time: v.visit.time, code: v.visit.code ?? '', address: v.visit.address },
    tailor: {
      name: v.boutique.ownerName,
      rating: boutique?.rating ?? sample.rating,
      phone: v.boutique.phone ? `+91${v.boutique.phone}` : sample.phone,
      avatar: photoSource(v.boutique.ownerAvatar) ?? sample.avatar,
    },
    measurements: v.measurements ?? undefined,
    paidOn: v.advancePayment ? dateTimeLabelOf(v.advancePayment.paidAt) : undefined,
    paidWith: v.advancePayment?.method,
    readyBy: v.measurements ? readyByOf(v) : undefined,
    outForDeliveryAt: v.delivery ? dateTimeLabelOf(v.delivery.at) : undefined,
    deliveredOn: v.deliveredAt ? dayLabelOf(v.deliveredAt) : undefined,
    deliveryAgent: v.delivery ? (v.delivery.agent?.name ?? v.boutique.ownerName) : undefined,
    deliveryEtaMins: v.delivery ? 20 : undefined,
    rated: v.rating != null,
    cancelledOn: cancelled ? dayLabelOf(cancelled) : undefined,
    balance: bal ? { method: bal.method, paidOn: bal.paidAt ? dayLabelOf(bal.paidAt) : undefined, paidWith: bal.paidAt ? (bal.method === 'cash' ? 'Cash' : 'Online') : undefined } : undefined,
    pin: v.visit.pin ?? null,
    trip: v.trip ?? null,
  };
  return withSampleExtras(order);
}

/**
 * The sample orders (MB1024 …) the database is seeded with carry pictures and notes the API doesn't
 * keep yet (her photo of the piece, who it's for). Only what has already happened is added.
 */
function withSampleExtras(o: Order): Order {
  const x = SAMPLE_ORDER_EXTRAS[o.id];
  if (!x) return o;
  return {
    ...o,
    details: x.details,
    image: x.image,
    bookedOn: x.bookedOn,
    ...(o.paidOn ? { paidOn: x.paidOn ?? o.paidOn, transactionId: x.transactionId } : {}),
    ...(o.readyBy && x.readyBy ? { readyBy: x.readyBy } : {}),
    ...(o.outForDeliveryAt ? { outForDeliveryAt: x.outForDeliveryAt ?? o.outForDeliveryAt, deliveryAgent: x.deliveryAgent ?? o.deliveryAgent, deliveryEtaMins: x.deliveryEtaMins ?? o.deliveryEtaMins } : {}),
    ...(o.deliveredOn && x.deliveredOn ? { deliveredOn: x.deliveredOn } : {}),
    ...(o.balance?.paidOn && x.balance?.paidOn ? { balance: { ...o.balance, paidOn: x.balance.paidOn, paidWith: x.balance.paidWith } } : {}),
  };
}
