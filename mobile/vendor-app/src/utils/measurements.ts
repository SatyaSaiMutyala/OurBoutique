import {
  MEASUREMENT_FIELDS,
  MEASUREMENT_MAX,
  MEASUREMENT_MIN,
  MEASUREMENT_STEP,
  formatInches,
  hasMeasurements,
  isCompleteMeasurement,
  isValidMeasurement,
  type PersonMeasurement,
} from '../contract';
import type { VendorOrder } from '../types/models';

/* ─── Reading an order's measurements ──────────────────────────────── */

/** The measured person for item `index`, or undefined until the tailor has measured at the visit. */
export const itemMeasurement = (o: VendorOrder, index: number): PersonMeasurement | undefined =>
  hasMeasurements(o.stage) ? o.measurements?.people[index] : undefined;

/** True once the tailor's measurements are stored on the order. */
export const isMeasured = (o: VendorOrder) => !!o.measurements && hasMeasurements(o.stage);

/* ─── Form drafts (Take measurements at the visit) ─────────────────── */

/** One person being measured: the name and the raw text of every field (MEASUREMENT_FIELDS order). */
export type MeasurementDraft = { person: string; values: string[] };

export const MEASUREMENT_COUNT = MEASUREMENT_FIELDS.length;

/** Where −/+ starts on an empty field — a typical adult size per field (inches). */
export const MEASUREMENT_STARTS: readonly number[] = [34, 28, 36, 14, 10, 16, 14, 6];

/** An empty draft for every item, the name pre-filled from the booking ("Priya", "Amma"). */
export const blankDrafts = (o: VendorOrder): MeasurementDraft[] =>
  o.items.map(item => ({ person: item.person, values: MEASUREMENT_FIELDS.map(() => '') }));

/** Keeps only digits and the first decimal point ("36.5"), at most 5 characters. */
export function sanitizeInches(text: string): string {
  const cleaned = text.replace(/,/g, '.').replace(/[^0-9.]/g, '');
  const dot = cleaned.indexOf('.');
  const single = dot === -1 ? cleaned : `${cleaned.slice(0, dot + 1)}${cleaned.slice(dot + 1).replace(/\./g, '')}`;
  return single.slice(0, 5);
}

/** Parsed value of a field; NaN when empty or not a number. */
export const parseInches = (text: string) => (text.trim() === '' ? NaN : Number(text));

/** −/+ by MEASUREMENT_STEP, snapped to the step grid and kept within MIN…MAX. */
export function stepInches(text: string, direction: 1 | -1, fieldIndex: number): string {
  const current = parseInches(text);
  const start = MEASUREMENT_STARTS[fieldIndex] ?? MEASUREMENT_MIN;
  const next = Number.isFinite(current)
    ? Math.round((current + direction * MEASUREMENT_STEP) / MEASUREMENT_STEP) * MEASUREMENT_STEP
    : start;
  return formatInches(Math.min(MEASUREMENT_MAX, Math.max(MEASUREMENT_MIN, next)));
}

export const toPersonMeasurement = (d: MeasurementDraft): PersonMeasurement => ({
  person: d.person.trim(),
  values: d.values.map(parseInches),
});

/** How many of the 8 fields hold a valid value. */
export const filledCount = (d: MeasurementDraft) => d.values.filter(v => isValidMeasurement(parseInches(v))).length;

/** A field that has text but is outside MIN…MAX (or not a number). */
export const isOutOfRange = (text: string) => text.trim() !== '' && !isValidMeasurement(parseInches(text));

export const isDraftComplete = (d: MeasurementDraft) => isCompleteMeasurement(toPersonMeasurement(d));

/** First problem in the drafts as a snackbar message, or null when every person is complete. */
export function measurementError(drafts: MeasurementDraft[]): string | null {
  for (let i = 0; i < drafts.length; i++) {
    const d = drafts[i];
    const name = d.person.trim();
    if (!name) return `Enter the name of person ${i + 1}`;
    const bad = d.values.findIndex(isOutOfRange);
    if (bad !== -1) {
      return `${name}: ${MEASUREMENT_FIELDS[bad]} must be ${MEASUREMENT_MIN}–${MEASUREMENT_MAX} in`;
    }
    const missing = MEASUREMENT_COUNT - filledCount(d);
    if (missing > 0) return `Fill all ${MEASUREMENT_COUNT} measurements for ${name} · ${missing} left`;
  }
  return null;
}
