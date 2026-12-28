import { images } from '../assets/images';
import { quoteOrder, tripKindFor, WORK_PROGRESS, isWorkStatus, type OrderQuote, type OrderStatus, type OrderView } from '../contract';
import { seedOrders } from '../data/orders';
import { photoSource } from '../data/photos';
import type { FabricDetails, VendorOrder } from '../types/models';

/**
 * An order as the API sends it (GET /partner/orders) → the partner app's `VendorOrder`, so every
 * screen shows it as before. The API never sends the customer's number or visit code to the boutique.
 * Times are shown in India time ("Wed, 3 Dec · 4:40 PM").
 */

const WEEKDAYS = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];
const MONTHS = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
/** India is UTC+5:30 all year (no daylight saving), so no time-zone library is needed. */
const IST_OFFSET_MS = 330 * 60 * 1000;

/** Today in India ("2026-12-03"), whatever the phone's time zone. */
export const todayInIndia = () => new Date(Date.now() + IST_OFFSET_MS).toISOString().slice(0, 10);
const istDay = (isoTime: string) => new Date(Date.parse(isoTime) + IST_OFFSET_MS).toISOString().slice(0, 10);

/** "2026-12-03" → "Wed, 3 Dec" */
export function dayLabel(day: string): string {
  const d = new Date(`${day}T00:00:00Z`);
  return `${WEEKDAYS[d.getUTCDay()]}, ${d.getUTCDate()} ${MONTHS[d.getUTCMonth()]}`;
}

/** An API time → "Wed, 3 Dec · 4:40 PM" in India. */
export function dateTimeLabel(isoTime: string): string {
  const d = new Date(Date.parse(isoTime) + IST_OFFSET_MS);
  const h = d.getUTCHours();
  return `${dayLabel(istDay(isoTime))} · ${h % 12 || 12}:${String(d.getUTCMinutes()).padStart(2, '0')} ${h < 12 ? 'AM' : 'PM'}`;
}

const addDays = (day: string, n: number) => {
  const d = new Date(`${day}T00:00:00Z`);
  d.setUTCDate(d.getUTCDate() + n);
  return d.toISOString().slice(0, 10);
};

/** A request waits this long for the boutique's answer (the countdown on the request). */
const RESPOND_WINDOW_MINS = 30;
const DONE: OrderStatus[] = ['ready', 'outForDelivery', 'delivered', 'rejected', 'cancelled'];

function progressOf(status: OrderStatus): number {
  if (isWorkStatus(status)) return WORK_PROGRESS[status].progress;
  if (status === 'awaitingPayment') return 5;
  return status === 'outForDelivery' || status === 'delivered' ? 100 : 0;
}

/** "Georgette · Wine · 1 pc · 4 m · Provided by customer" ⇄ the four fabric fields. */
export const fabricNoteOf = (f: Pick<FabricDetails, 'type' | 'colour' | 'quantity' | 'lining'>) => [f.type, f.colour, f.quantity, f.lining].map(x => x.trim()).filter(Boolean).join(' · ');
function fabricOf(note: string | null): FabricDetails | undefined {
  if (!note) return undefined;
  const [type = note, colour = '', ...rest] = note.split(' · ');
  const lining = rest.length > 1 ? rest[rest.length - 1]! : '';
  const quantity = rest.length > 1 ? rest.slice(0, -1).join(' · ') : (rest[0] ?? '');
  return { type, colour, quantity, lining, photos: [] };
}

/** The bill and earning as the server worked them out. The commission is fixed once the order is accepted. */
function quoteOfView(v: OrderView): OrderQuote {
  const estimate = quoteOrder({ stitching: v.bill.stitching, fastrack: v.fastrack, couponDiscount: v.bill.discount, itemsLabel: v.title });
  const fixed = v.earning && v.earning.bookingNo !== null;
  return {
    ...estimate,
    homeVisit: v.bill.homeVisit,
    fastrack: v.bill.fastrack,
    orderValue: v.bill.stitching + v.bill.homeVisit + v.bill.fastrack,
    visitWaiver: v.bill.visitWaiver,
    discount: v.bill.discount,
    customerTotal: v.bill.customerTotal,
    advance: v.bill.advance,
    balance: v.bill.balance,
    ...(fixed ? { commission: v.earning!.commission, partnerEarning: v.earning!.partnerEarning } : {}),
  };
}

const firstNameOf = (name: string) => name.trim().split(/\s+/)[0] || name;
const unique = (list: string[]) => [...new Set(list.filter(Boolean))];

/** `pastOrders`: her other orders with this boutique (from the loaded list). */
export function toVendorOrder(v: OrderView, pastOrders = 0): VendorOrder {
  const today = todayInIndia();
  const due = addDays(v.visit.date, v.fastrack ? 1 : 3);
  const minsWaiting = (Date.now() - Date.parse(v.createdAt)) / 60000;
  const respondMins = v.status === 'request' ? Math.ceil(RESPOND_WINDOW_MINS - minsWaiting) : 0;
  const levels = unique(v.items.map(i => i.designName)).join(', ');

  const order: VendorOrder = {
    id: v.id,
    customer: { name: v.customer.name, firstName: firstNameOf(v.customer.name), phone: '', avatar: images.people.priyaSharma, rating: 0, pastOrders },
    address: v.visit.address,
    area: v.customer.area ?? v.boutique.area,
    title: v.title,
    items: v.items.map(i => ({
      id: i.id,
      awaitingQuote: i.awaitingQuote,
      name: i.name,
      person: i.person,
      personAvatar: images.people.priyaSharma,
      price: i.price,
      design: { name: i.designName, kind: i.designKind, charge: i.designCharge },
    })),
    design: [levels, v.referencePhoto ? 'As per reference photo' : 'Discuss at the visit'].filter(Boolean).join(' · '),
    note: v.notes ?? undefined,
    referencePhoto: photoSource(v.referencePhoto),
    speed: v.fastrack ? 'fastrack' : 'standard',
    speedLabel: v.fastrack ? 'Fastrack 24 hrs' : 'Standard 3–4 days',
    visit: { date: dayLabel(v.visit.date), time: v.visit.time, code: '', isToday: v.visit.date === today },
    dueDate: dayLabel(due),
    dueToday: due === today,
    late: due < today && !DONE.includes(v.status),
    stage: v.status,
    progress: progressOf(v.status),
    respondMins: respondMins > 0 ? respondMins : undefined,
    fabric: fabricOf(v.fabricNote),
    measurements: v.measurements ?? undefined,
    paidAt: v.advancePayment ? dateTimeLabel(v.advancePayment.paidAt) : undefined,
    paidVia: v.advancePayment?.method,
    balance: v.balancePayment ? { method: v.balancePayment.method, paidAt: v.balancePayment.paidAt ? dateTimeLabel(v.balancePayment.paidAt) : undefined } : undefined,
    deliveredBy: v.delivery ? (v.delivery.by === 'self' ? 'self' : 'partner') : undefined,
    agentName: v.delivery?.agent?.name,
    deliveredAt: v.deliveredAt ? dateTimeLabel(v.deliveredAt) : undefined,
    review: v.rating != null ? { rating: v.rating, text: v.review ?? '', tags: [] } : undefined,
    quote: quoteOfView(v),
    pin: v.visit.pin ?? null,
    tripKind: tripKindFor(v),
    trip: v.trip ?? null,
    ...(v.earning && v.earning.bookingNo !== null ? { commissionPct: v.earning.commissionPct, freeBooking: v.earning.freeBooking } : {}),
  };
  return withSample(order);
}

const SAMPLES = new Map(seedOrders.map(o => [o.id, o]));

/**
 * The sample orders (MB1024 …) the database is seeded with keep their pictures, distances and notes
 * the API doesn't store yet. Dates and money always come from the server; a snapshot detail (the
 * progress bar, the delivery slot) only while the order is still at the sample's stage.
 */
function withSample(o: VendorOrder): VendorOrder {
  const x = SAMPLES.get(o.id);
  if (!x) return o;
  const sameStage = x.stage === o.stage;
  return {
    ...o,
    customer: x.customer,
    distanceKm: x.distanceKm,
    items: o.items.map((item, i) => ({ ...item, personAvatar: x.items[i]?.personAvatar ?? item.personAvatar })),
    design: x.design,
    note: o.note ?? x.note,
    referencePhoto: o.referencePhoto ?? x.referencePhoto,
    speedLabel: x.speedLabel,
    progress: sameStage ? x.progress : o.progress,
    deliverAt: sameStage ? x.deliverAt : undefined,
    fabric: o.measurements ? (x.fabric ?? o.fabric) : undefined,
    review: o.review && x.review ? { ...x.review, rating: o.review.rating } : o.review,
  };
}
