/**
 * DEMO ONLY (until the backend pushes partner events, see docs/ORDER_FLOW.md) — same timeline as the
 * customer app (mobile/user-app/src/store/demo.ts). Sample orders keep their snapshot status; only
 * orders booked in this session walk the whole journey:
 *   request → accepted (boutique) → awaitingPayment (tailor measured at the visit)
 *   → customer pays → fabric collected → cutting → stitching → quality check → ready
 *   → out for delivery → customer confirms & rates → delivered.
 */
import {
  CUSTOMER_MEASUREMENTS,
  DEMO_PARTNER_ACCEPTS_AFTER_MS,
  DEMO_SHOP_STEP_MS,
  WORK_STATUSES,
  type OrderEvent,
  type OrderMeasurements,
  type OrderStatus,
} from '../contract';
import { VISIT_DAYS } from '../data/booking';
import type { Order } from '../types/models';

/** The tailor finishes the home visit (measurements) this long after the boutique accepts. */
export const DEMO_VISIT_DONE_AFTER_MS = 12000;
/** Each partner work stage (cutting, stitching, …) takes this long in the demo. */
export const DEMO_WORK_STEP_MS = 5000;

/**
 * Live timings (ms). Mutable so tests can speed the demo up (`setDemoTimeline`) — the app never changes them.
 */
export const demoTimeline = {
  acceptMs: DEMO_PARTNER_ACCEPTS_AFTER_MS,
  visitDoneMs: DEMO_VISIT_DONE_AFTER_MS,
  workStepMs: DEMO_WORK_STEP_MS,
  /** Dress orders: packed → shipped → delivered. */
  shopStepMs: DEMO_SHOP_STEP_MS,
};

export const DEFAULT_DEMO_TIMELINE = { ...demoTimeline };

export function setDemoTimeline(t: Partial<typeof demoTimeline>) {
  Object.assign(demoTimeline, t);
}

/** Next partner event for a session order in this status (null = waiting on the customer). */
export function demoPartnerStep(status: OrderStatus): { event: OrderEvent; afterMs: number } | null {
  if (status === 'request') return { event: { type: 'partnerAccept' }, afterMs: demoTimeline.acceptMs };
  if (status === 'accepted') return { event: { type: 'partnerSubmitMeasurements' }, afterMs: demoTimeline.visitDoneMs };
  if (status === 'ready') return { event: { type: 'partnerHandover' }, afterMs: demoTimeline.workStepMs };
  const i = (WORK_STATUSES as readonly OrderStatus[]).indexOf(status);
  if (i >= 0 && i < WORK_STATUSES.length - 1) {
    return { event: { type: 'partnerSetWorkStatus', status: WORK_STATUSES[i + 1] }, afterMs: demoTimeline.workStepMs };
  }
  return null;
}

/** "Priya · Amma" → ['Priya', 'Amma'] (the customer herself when empty). */
const peopleOf = (order: Order) => {
  const people = order.people
    .split('·')
    .map(p => p.trim())
    .filter(Boolean);
  return people.length ? people : ['Me'];
};

/** What the tailor records at the demo visit: everyone on the order, measured by the boutique's tailor. */
export function demoVisitMeasurements(order: Order): OrderMeasurements {
  const sample = CUSTOMER_MEASUREMENTS.MB1024.people;
  return {
    takenBy: order.tailor.name,
    takenOn: `${order.visit.date} · ${order.visit.time}`,
    people: peopleOf(order).map((person, i) => ({ person, values: [...sample[i % sample.length].values] })),
  };
}

/** "Fri, 5 Dec" — standard stitching is ready 3 days after the visit, Fastrack the next day. */
export function demoReadyBy(order: Order): string {
  const visit = VISIT_DAYS.findIndex(d => d.label === order.visit.date);
  const days = order.speed === 'fastrack' ? 1 : 3;
  return VISIT_DAYS[visit + days]?.label ?? (order.speed === 'fastrack' ? 'in 24 hours' : 'in 3–4 days');
}

/** Order fields the partner event fills in (measurements at the visit, delivery partner at handover). */
export function demoPatchFor(order: Order, event: OrderEvent): Partial<Omit<Order, 'status'>> {
  if (event.type === 'partnerSubmitMeasurements') {
    return { measurements: demoVisitMeasurements(order), measuredOn: `${order.visit.date} · ${order.visit.time}`, readyBy: demoReadyBy(order) };
  }
  if (event.type === 'partnerSetWorkStatus' && event.status === 'ready') return { stitchedOn: 'Today' };
  if (event.type === 'partnerHandover') {
    return { outForDeliveryAt: 'Today', deliveryAgent: { name: 'Ramesh', phone: '9700011223', etaMins: 20 } };
  }
  return {};
}
