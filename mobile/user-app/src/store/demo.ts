/**
 * Demo timings for orders booked in this session (until the backend pushes partner events).
 * Sample orders keep their snapshot status; only new bookings walk the whole journey:
 *   request → accepted (boutique) → awaitingPayment (tailor measured at the visit)
 *   → customer pays → fabric collected → cutting → stitching → quality check → ready
 *   → out for delivery → customer confirms → delivered → rating.
 */
import { CUSTOMER_MEASUREMENTS, WORK_STATUSES, type OrderEvent, type OrderMeasurements, type OrderStatus } from '../contract';
import type { Order } from '../types/models';

/** The tailor finishes the home visit (measurements + fabric) this long after the boutique accepts. */
export const DEMO_VISIT_DONE_AFTER_MS = 12000;
/** Each partner work stage (cutting, stitching, …) takes this long in the demo. */
export const DEMO_WORK_STEP_MS = 5000;

/** Next partner event for a session order in this status (null = waiting on the customer). */
export function demoPartnerStep(status: OrderStatus): { event: OrderEvent; afterMs: number } | null {
  if (status === 'accepted') return { event: { type: 'partnerSubmitMeasurements' }, afterMs: DEMO_VISIT_DONE_AFTER_MS };
  if (status === 'ready') return { event: { type: 'partnerHandover' }, afterMs: DEMO_WORK_STEP_MS };
  const i = (WORK_STATUSES as readonly OrderStatus[]).indexOf(status);
  if (i >= 0 && i < WORK_STATUSES.length - 1) {
    return { event: { type: 'partnerSetWorkStatus', status: WORK_STATUSES[i + 1] }, afterMs: DEMO_WORK_STEP_MS };
  }
  return null;
}

/** What the tailor records at the demo visit: the customer, measured by the boutique's tailor. */
export function demoVisitMeasurements(order: Order, person: string): OrderMeasurements {
  return {
    takenBy: order.tailor.name,
    takenOn: `${order.visit.date} · ${order.visit.time}`,
    people: [{ person, values: [...CUSTOMER_MEASUREMENTS.MB1024.people[0].values] }],
  };
}
