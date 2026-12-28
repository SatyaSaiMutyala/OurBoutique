/* GENERATED from shared/contract — do not edit here. Run `node scripts/sync-contract.mjs`. */
/**
 * TAILORING ORDERS as the API sends them (customer web + app, partner app, admin panel).
 * Every status change goes through `nextStatus` (orderLifecycle.ts); prices through `quoteOrder`.
 */
import type { MapPin, TripView } from './trips';
import type { DesignKind } from './services';
import type { OrderMeasurements } from './measurements';
import type { BalanceMethod } from './pricing';
import type { OrderStatus, WorkStatus } from './orderLifecycle';
import type { PaymentView } from './payments';

export type OrderItemView = {
  id: string;
  /** Bookable item id ("blouse", "anarkali") and its service ("blouse", "kurthi"). */
  itemId: string;
  serviceId: string;
  name: string;
  /** Who it is for: "Priya", "Amma". */
  person: string;
  designLevelId: string;
  designName: string;
  designKind: DesignKind;
  /** The boutique's starting price + the design charge (+ the tailor's quote for a custom design). */
  price: number;
  itemPrice: number;
  designCharge: number;
  /** A custom design waits for the tailor's price at the visit. */
  awaitingQuote: boolean;
};

export type OrderBill = {
  stitching: number;
  homeVisit: number;
  fastrack: number;
  visitWaiver: number;
  discount: number;
  /** Her rewards used (scratch cards, referral) — paid by us, like the coupon. */
  rewards: number;
  /** What the customer pays in all (no platform fee). */
  customerTotal: number;
  /** Paid after measurements. */
  advance: number;
  /** Paid at delivery. */
  balance: number;
  /** Final once the tailor has measured (custom designs priced). */
  final: boolean;
};

/** Only the boutique and the admin see these. */
export type OrderEarning = {
  bookingNo: number | null;
  /** 0 on a free booking. */
  commissionPct: number;
  commission: number;
  partnerEarning: number;
  freeBooking: boolean;
};

export type OrderTimelineEntry = { status: OrderStatus; at: string; by: 'customer' | 'partner' | 'admin' | 'system'; note: string | null };

export type DeliveryAgentView = { id: string; name: string; phone: string; area: string; vehicle: string; active: boolean };

export type OrderView = {
  id: string;
  status: OrderStatus;
  customer: { id: string; name: string; area: string | null; /** Admin only; the boutique never sees the number. */ phone?: string };
  /** `phone` (10 digits) lets the customer call her tailor. */
  boutique: { id: string; name: string; area: string; ownerName: string; ownerAvatar: string | null; phone: string; image: string | null };
  items: OrderItemView[];
  /** "Blouse × 2" */
  title: string;
  fastrack: boolean;
  coupon: { code: string; amount: number } | null;
  visit: {
    /** YYYY-MM-DD (India) */
    date: string;
    time: string;
    address: string;
    /** "TV1024": the customer shows it at the door. Not sent to the boutique. */
    code?: string;
    /** Her address's map pin (null: an address without a pin). */
    pin?: MapPin | null;
  };
  referencePhoto: string | null;
  notes: string | null;
  bill: OrderBill;
  earning?: OrderEarning;
  measurements: OrderMeasurements | null;
  fabricNote: string | null;
  advancePayment: { paidAt: string; method: string } | null;
  /** How the balance is paid at delivery, once the customer chose. */
  balancePayment: { method: BalanceMethod; paidAt: string | null } | null;
  delivery: { by: 'self' | 'agent'; agent: DeliveryAgentView | null; at: string } | null;
  /** The boutique's trip to her going on now (live on her map), or null. */
  trip?: TripView | null;
  rating: number | null;
  review: string | null;
  cancelReason: string | null;
  cancelledBy: 'customer' | 'partner' | 'admin' | null;
  /** Rupees given back (refunds pending or processed). */
  refunded: number;
  /** Every payment try with its refunds (customer and admin; not sent to the boutique). */
  payments?: PaymentView[];
  createdAt: string;
  deliveredAt: string | null;
  timeline: OrderTimelineEntry[];
};

/** "Blouse × 2" / "Blouse, Gown" */
export function itemsTitle(items: Array<{ name: string }>): string {
  const counts = new Map<string, number>();
  for (const i of items) counts.set(i.name, (counts.get(i.name) ?? 0) + 1);
  return [...counts].map(([n, c]) => (c > 1 ? `${n} × ${c}` : n)).join(', ');
}

/** What the customer apps send to book (prices come from the boutique's rate card on the server). */
export type BookingRequest = {
  boutiqueId: string;
  items: Array<{ itemId: string; person: string; designLevelId: string }>;
  fastrack?: boolean;
  couponCode?: string | null;
  visit: { date: string; time: string };
  addressId: string;
  /** An upload id (POST /uploads, purpose "reference-photo"), or a bundled sample "asset:…" picture. */
  referencePhoto?: string | null;
  notes?: string | null;
};

/** The partner's next work stage after this one (Update stage), or null at "ready". */
export function nextWorkStatus(s: WorkStatus): WorkStatus | null {
  const order: WorkStatus[] = ['fabricCollected', 'cutting', 'stitching', 'qualityCheck', 'ready'];
  const i = order.indexOf(s);
  return i >= 0 && i < order.length - 1 ? order[i + 1]! : null;
}

export const MAX_ORDER_ITEMS = 10;
export const MAX_NOTE_LENGTH = 500;
