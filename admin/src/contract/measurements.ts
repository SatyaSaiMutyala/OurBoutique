/* GENERATED from shared/contract — do not edit here. Run `node scripts/sync-contract.mjs`. */
/**
 * MEASUREMENTS — taken ONLY by the tailor at the home visit (partner app), never asked for while booking.
 *
 *   customer books (no measurements) → tailor visits, verifies the visit code,
 *   measures every person and collects fabric → `partnerSubmitMeasurements`
 *   → the measurements are stored on the order AND added to the customer's profile,
 *   so the customer sees them in the web + app (order tracking, Account → My measurements).
 */
import type { OrderStatus } from './orderLifecycle';

/** Every person is measured on these fields, in this order (inches). */
export const MEASUREMENT_FIELDS = [
  'Bust / Chest',
  'Waist',
  'Hip',
  'Shoulder',
  'Sleeve length',
  'Armhole',
  'Blouse length',
  'Neck depth front',
] as const;
export type MeasurementField = (typeof MEASUREMENT_FIELDS)[number];

export const MEASUREMENT_UNIT = 'in';
/** Allowed range and step of one value (inches). */
export const MEASUREMENT_MIN = 1;
export const MEASUREMENT_MAX = 80;
export const MEASUREMENT_STEP = 0.5;

export const isValidMeasurement = (v: number | null | undefined): v is number =>
  typeof v === 'number' && Number.isFinite(v) && v >= MEASUREMENT_MIN && v <= MEASUREMENT_MAX;

/** One person measured at the visit. `values` follow MEASUREMENT_FIELDS. */
export type PersonMeasurement = { person: string; values: number[] };

/** What the tailor submits; stored on the order and synced to the customer's profile. */
export type OrderMeasurements = {
  /** Tailor's name ("Lakshmi Devi"). */
  takenBy: string;
  /** "Wed, 3 Dec · 4:30 PM" */
  takenOn: string;
  people: PersonMeasurement[];
};

/** True once the tailor's measurements exist for an order in this status. */
export const hasMeasurements = (s: OrderStatus) =>
  s !== 'request' && s !== 'accepted' && s !== 'rejected' && s !== 'cancelled';

/** Every value filled and in range. */
export const isCompleteMeasurement = (p: PersonMeasurement) =>
  p.person.trim().length > 0 && p.values.length === MEASUREMENT_FIELDS.length && p.values.every(isValidMeasurement);

/** "36" / "10.5" */
export const formatInches = (v: number | null | undefined) =>
  isValidMeasurement(v) ? (Number.isInteger(v) ? String(v) : v.toFixed(1)) : '–';

/** Short summary for lists: "Bust 36 · Waist 30 · Hip 38". */
export const measurementSummary = (values: number[]) =>
  ['Bust', 'Waist', 'Hip'].map((label, i) => `${label} ${formatInches(values[i])}`).join(' · ');

/** Full list for detail views: [{ label: 'Bust / Chest', value: '36 in' }, …]. */
export const measurementRows = (values: number[]) =>
  MEASUREMENT_FIELDS.map((label, i) => ({
    label,
    value: isValidMeasurement(values[i]) ? `${formatInches(values[i])} ${MEASUREMENT_UNIT}` : '–',
  }));

/* ─── Demo data (same in every app) ───────────────────────────── */

const PRIYA = [36, 30, 38, 14, 10, 16, 14, 6];
const AMMA = [38, 32, 40, 15, 11, 17, 15, 7];

/**
 * Measurements the tailors took for Priya's orders that are past the home visit.
 * MB1031 (visit not done yet) has none — it appears once the tailor submits.
 */
export const CUSTOMER_MEASUREMENTS: Record<string, OrderMeasurements> = {
  MB1024: {
    takenBy: 'Lakshmi Devi',
    takenOn: 'Wed, 3 Dec · 4:30 PM',
    people: [
      { person: 'Priya', values: PRIYA },
      { person: 'Amma', values: AMMA },
    ],
  },
  MB1039: { takenBy: 'Sunitha', takenOn: 'Mon, 8 Dec · 6:20 PM', people: [{ person: 'Priya', values: PRIYA }] },
  MB0987: { takenBy: 'Ritu Sharma', takenOn: 'Fri, 14 Nov · 4:20 PM', people: [{ person: 'Priya', values: PRIYA }] },
  MB0921: { takenBy: 'Swapna', takenOn: 'Tue, 28 Oct · 6:15 PM', people: [{ person: 'Priya', values: PRIYA }] },
};

/** One person on the customer's profile, with who measured them and on which order. */
export type ProfileMeasurement = PersonMeasurement & { takenBy: string; takenOn: string; orderId: string };

/**
 * Customer profile = latest measurements per person across her measured orders
 * (what Account → My measurements shows). Orders must be newest first.
 */
export function profileMeasurements(
  orders: Array<{ id: string; boutique?: string; measurements?: OrderMeasurements }>,
): ProfileMeasurement[] {
  const seen = new Map<string, ProfileMeasurement>();
  for (const o of orders) {
    for (const p of o.measurements?.people ?? []) {
      const key = p.person.trim().toLowerCase();
      if (!seen.has(key)) seen.set(key, { ...p, takenBy: o.measurements!.takenBy, takenOn: o.measurements!.takenOn, orderId: o.id });
    }
  }
  return [...seen.values()];
}
