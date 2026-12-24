/* GENERATED from shared/contract — do not edit here. Run `node scripts/sync-contract.mjs`. */
/**
 * ORDER LIFECYCLE — the single source of truth shared by the customer web, the customer
 * app and the partner (vendor) app. The backend must implement exactly this state machine.
 *
 *   customer books (free)
 *        │
 *   request ──partner rejects──▶ rejected
 *        │  └──customer cancels─▶ cancelled
 *   partner accepts
 *        │
 *   accepted ──customer cancels─▶ cancelled        (free: nothing was paid)
 *        │
 *   partner verifies visit code + submits measurements & fabric  (final bill is fixed here)
 *        │
 *   awaitingPayment
 *        │
 *   customer pays the ADVANCE (40%, admin setting) in the app
 *        │
 *   fabricCollected → cutting → stitching → qualityCheck → ready     (partner updates)
 *        │
 *   partner hands over (self or delivery partner)
 *        │
 *   outForDelivery
 *        │
 *   customer pays the BALANCE — online in the app, or cash to the delivery person when the admin allows it —
 *   and confirms delivery (+ rating)
 *        │
 *   delivered
 */

export const ORDER_STATUSES = [
  'request',
  'accepted',
  'awaitingPayment',
  'fabricCollected',
  'cutting',
  'stitching',
  'qualityCheck',
  'ready',
  'outForDelivery',
  'delivered',
  'rejected',
  'cancelled',
] as const;

/** Canonical order status (stored by the backend; the partner app shows it directly). */
export type OrderStatus = (typeof ORDER_STATUSES)[number];

/** Partner work stages, in order (partner "Update stage"). */
export const WORK_STATUSES = ['fabricCollected', 'cutting', 'stitching', 'qualityCheck', 'ready'] as const;
export type WorkStatus = (typeof WORK_STATUSES)[number];

export const isWorkStatus = (s: OrderStatus): s is WorkStatus => (WORK_STATUSES as readonly string[]).includes(s);

/* ─── Events: who can do what ─────────────────────────────────── */

export type OrderEvent =
  | { type: 'partnerAccept' }
  | { type: 'partnerReject' }
  | { type: 'customerCancel' }
  /** Partner checked the customer's visit code, took measurements and collected fabric. */
  | { type: 'partnerSubmitMeasurements' }
  /** The advance after measurements. */
  | { type: 'customerPay' }
  | { type: 'partnerSetWorkStatus'; status: WorkStatus }
  | { type: 'partnerHandover' }
  | { type: 'customerConfirmDelivery' };

export type Actor = 'customer' | 'partner';

export const EVENT_ACTOR: Record<OrderEvent['type'], Actor> = {
  partnerAccept: 'partner',
  partnerReject: 'partner',
  customerCancel: 'customer',
  partnerSubmitMeasurements: 'partner',
  customerPay: 'customer',
  partnerSetWorkStatus: 'partner',
  partnerHandover: 'partner',
  customerConfirmDelivery: 'customer',
};

/** Returns the next status, or null when the event is not allowed in this status. */
export function nextStatus(status: OrderStatus, event: OrderEvent): OrderStatus | null {
  switch (event.type) {
    case 'partnerAccept':
      return status === 'request' ? 'accepted' : null;
    case 'partnerReject':
      return status === 'request' ? 'rejected' : null;
    case 'customerCancel':
      return status === 'request' || status === 'accepted' ? 'cancelled' : null;
    case 'partnerSubmitMeasurements':
      return status === 'accepted' ? 'awaitingPayment' : null;
    case 'customerPay':
      return status === 'awaitingPayment' ? 'fabricCollected' : null;
    case 'partnerSetWorkStatus':
      return isWorkStatus(status) ? event.status : null;
    case 'partnerHandover':
      return status === 'ready' ? 'outForDelivery' : null;
    case 'customerConfirmDelivery':
      return status === 'outForDelivery' ? 'delivered' : null;
  }
}

export const canCustomerCancel = (s: OrderStatus) => nextStatus(s, { type: 'customerCancel' }) !== null;

/* ─── Customer view ───────────────────────────────────────────── */

/** What the customer (web + app) shows for an order. */
export const CUSTOMER_STAGES = [
  'requested',
  'visitScheduled',
  'paymentDue',
  'stitching',
  'outForDelivery',
  'delivered',
  'cancelled',
] as const;
export type CustomerStage = (typeof CUSTOMER_STAGES)[number];

export function toCustomerStage(status: OrderStatus): CustomerStage {
  switch (status) {
    case 'request':
      return 'requested';
    case 'accepted':
      return 'visitScheduled';
    case 'awaitingPayment':
      return 'paymentDue';
    case 'fabricCollected':
    case 'cutting':
    case 'stitching':
    case 'qualityCheck':
    case 'ready':
      return 'stitching';
    case 'outForDelivery':
      return 'outForDelivery';
    case 'delivered':
      return 'delivered';
    case 'rejected':
    case 'cancelled':
      return 'cancelled';
  }
}

/** Work progress the customer sees while stitching ("Cutting · 30%"). */
export const WORK_PROGRESS: Record<WorkStatus, { label: string; progress: number }> = {
  fabricCollected: { label: 'Fabric collected', progress: 10 },
  cutting: { label: 'Cutting', progress: 30 },
  stitching: { label: 'Stitching', progress: 60 },
  qualityCheck: { label: 'Quality check', progress: 85 },
  ready: { label: 'Ready for delivery', progress: 100 },
};

/* ─── Identifiers ─────────────────────────────────────────────── */

/** Order numbers are global: MB<n>. The home-visit code is TV<n> for the same n. */
export const orderIdFor = (n: number) => `MB${n}`;
export const visitCodeFor = (orderId: string) => orderId.replace(/^MB/, 'TV');
/** Partner types only the digits after TV. */
export const isValidVisitCode = (orderId: string, entered: string) =>
  entered.trim().toUpperCase().replace(/^TV/, '') === orderId.replace(/^MB/, '');

/* ─── Demo timings (until the backend sends real events) ───────── */

/** Customer apps: the boutique accepts a new booking after this long. */
export const DEMO_PARTNER_ACCEPTS_AFTER_MS = 4000;
/** Partner app: the customer pays after measurements are submitted. */
export const DEMO_CUSTOMER_PAYS_AFTER_MS = 5000;
/** Partner app: the customer confirms delivery after handover. */
export const DEMO_CUSTOMER_CONFIRMS_AFTER_MS = 4000;

/* ─── Balance at delivery ─────────────────────────────────────── */

/** The customer pays the balance (online, or chooses cash) while the order is out for delivery. */
export const canPayBalance = (s: OrderStatus) => s === 'outForDelivery';

/** Delivery can be confirmed only once the balance is settled (paid online or to be paid in cash). */
export const canConfirmDelivery = (s: OrderStatus, balanceSettled: boolean) => s === 'outForDelivery' && balanceSettled;
