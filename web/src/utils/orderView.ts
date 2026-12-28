import type { OrderView } from '../contract';
import { photoUrl } from '../data/boutiqueAssets';
import { visitDayLabel } from '../data/booking';
import { findBoutique } from '../data/boutiques';
import { SAMPLE_ORDER_EXTRAS } from '../data/orders';
import type { BillLine, Order } from '../types/models';

/**
 * An order as the API sends it (GET /me/orders) → the website's `Order`, so every page shows it as
 * before. Times are shown in India time: "Wed, 3 Dec · 4:40 PM".
 */
const TIME = new Intl.DateTimeFormat('en-IN', { hour: 'numeric', minute: '2-digit', hour12: true, timeZone: 'Asia/Kolkata' });
const DAY = (iso: string) => new Date(iso).toLocaleDateString('en-CA', { timeZone: 'Asia/Kolkata' });

/** "Wed, 3 Dec" */
export const dayLabelOf = (iso: string) => visitDayLabel(DAY(iso));
/** "Wed, 3 Dec · 4:40 PM" */
export const dateTimeLabelOf = (iso: string) => `${dayLabelOf(iso)} · ${TIME.format(new Date(iso)).toUpperCase()}`;

/** "Fri, 5 Dec": standard stitching is ready 3 days after the visit, Fastrack the next day. */
function readyByOf(v: OrderView): string {
  const d = new Date(`${v.visit.date}T00:00:00Z`);
  d.setUTCDate(d.getUTCDate() + (v.fastrack ? 1 : 3));
  return visitDayLabel(d.toISOString().slice(0, 10));
}

const unique = (list: string[]) => [...new Set(list.filter(Boolean))];

export function toOrder(v: OrderView): Order {
  const boutique = findBoutique(v.boutique.id);
  const reference = photoUrl(v.referencePhoto);
  const levels = unique(v.items.map(i => i.designName)).join(', ');
  const designNote = reference ? 'As per reference photo' : 'Design discussed at home visit';
  const bill: BillLine[] = [
    { label: v.title, amount: v.bill.stitching },
    { label: 'Home visit', amount: v.bill.homeVisit - v.bill.visitWaiver },
  ];
  if (v.bill.fastrack) bill.push({ label: 'Fastrack (24 hrs)', amount: v.bill.fastrack });
  const at = (status: Order['status']) => v.timeline.find(t => t.status === status)?.at;
  const ready = at('ready');
  const bal = v.balancePayment;

  const order: Order = {
    id: v.id,
    item: v.title,
    people: unique(v.items.map(i => i.person)).join(' · '),
    design: levels ? `${levels} · ${designNote}` : designNote,
    boutiqueId: v.boutique.id,
    image: reference ?? boutique?.services.find(s => s.id === v.items[0]?.serviceId)?.image ?? photoUrl(v.boutique.image) ?? boutique?.image ?? '',
    status: v.status,
    bill,
    discount: v.coupon ?? undefined,
    rewards: v.bill.rewards || undefined,
    speed: v.fastrack ? 'fastrack' : 'standard',
    bookedOn: dateTimeLabelOf(v.createdAt),
    visit: { date: visitDayLabel(v.visit.date), time: v.visit.time, code: v.visit.code ?? '', address: v.visit.address },
    pin: v.visit.pin ?? null,
    trip: v.trip ?? null,
    tailor: { name: v.boutique.ownerName, phone: v.boutique.phone, avatar: photoUrl(v.boutique.ownerAvatar) ?? boutique?.ownerAvatar ?? '' },
    fabric: v.fabricNote ? { type: v.fabricNote, colour: '', quantity: '', photos: [] } : undefined,
    measurements: v.measurements ?? undefined,
    measuredOn: v.measurements?.takenOn,
    paidOn: v.advancePayment ? dateTimeLabelOf(v.advancePayment.paidAt) : undefined,
    paidWith: v.advancePayment?.method,
    balance: bal ? { method: bal.method, paidOn: bal.paidAt ? dayLabelOf(bal.paidAt) : undefined, paidWith: bal.paidAt ? (bal.method === 'cash' ? 'Cash' : 'Online') : undefined } : undefined,
    stitchedOn: ready ? dayLabelOf(ready) : undefined,
    readyBy: v.measurements ? readyByOf(v) : undefined,
    outForDeliveryAt: v.delivery ? dayLabelOf(v.delivery.at) : undefined,
    deliveryAgent: v.delivery?.agent ? { name: v.delivery.agent.name, phone: v.delivery.agent.phone, etaMins: 20 } : undefined,
    deliveredOn: v.deliveredAt ? dayLabelOf(v.deliveredAt) : undefined,
    rating: v.rating ?? undefined,
    review: v.review ?? undefined,
  };
  return withSampleExtras(order);
}

/**
 * The sample orders (MB1024 …) the database is seeded with carry extra pictures and notes the API
 * doesn't keep yet (fabric photos, the tailor's design notes). Only what already happened is added.
 */
function withSampleExtras(o: Order): Order {
  const x = SAMPLE_ORDER_EXTRAS[o.id];
  if (!x) return o;
  return {
    ...o,
    design: x.design,
    image: x.image,
    tailor: x.tailor,
    bookedOn: x.bookedOn,
    ...(o.measurements ? { fabric: x.fabric ?? o.fabric, measuredOn: x.measuredOn ?? o.measuredOn, readyBy: x.readyBy ?? o.readyBy } : {}),
    ...(o.paidOn ? { paidOn: x.paidOn ?? o.paidOn, paidWith: x.paidWith ?? o.paidWith, transactionId: x.transactionId } : {}),
    ...(o.stitchedOn && x.stitchedOn ? { stitchedOn: x.stitchedOn } : {}),
    ...(o.outForDeliveryAt ? { outForDeliveryAt: x.outForDeliveryAt ?? o.outForDeliveryAt, deliveryAgent: x.deliveryAgent ?? o.deliveryAgent } : {}),
    ...(o.deliveredOn && x.deliveredOn ? { deliveredOn: x.deliveredOn } : {}),
    ...(o.balance?.paidOn && x.balance?.paidOn ? { balance: { ...o.balance, paidOn: x.balance.paidOn, paidWith: x.balance.paidWith } } : {}),
  };
}
