import { MAX_NOTE_LENGTH, MAX_ORDER_ITEMS, MEASUREMENT_FIELDS, MEASUREMENT_MAX, MEASUREMENT_MIN, ORDER_STATUSES, WORK_STATUSES } from '../../contract/index.js';
import { listQuery } from '../../lib/list.js';
import { Messages } from '../../lib/messages.js';
import { phoneField } from '../../lib/phone.js';
import { z } from '../../lib/zod.js';

const id = z.string().trim().min(1).max(60);
const text = (max: number) => z.string().trim().max(max);
/** An empty value means "none". */
const optionalText = (max: number) => z.union([z.literal('').transform(() => null), z.null(), text(max)]).optional();
const date = z.string({ error: Messages.visitDatePast }).regex(/^\d{4}-\d{2}-\d{2}$/, 'Use a date like 2026-12-25.');
const slot = z.string({ error: Messages.slotUnavailable }).trim().max(8);

export const orderIdParam = z.string().trim().toUpperCase().regex(/^MB\d{3,9}$/, Messages.orderNotFound);

const visit = z.object({ date, time: slot }).strict();

/** POST /me/orders — the customer books (free). Prices come from the boutique's rate card. */
export const bookingBody = z
  .object({
    boutiqueId: z.string().trim().min(1).max(40),
    items: z
      .array(
        z
          .object({
            itemId: id,
            person: z.string({ error: Messages.personNeeded }).trim().min(1, Messages.personNeeded).max(40),
            designLevelId: id,
          })
          .strict(),
      )
      .min(1, Messages.itemsNeeded)
      .max(MAX_ORDER_ITEMS, Messages.tooManyItems(MAX_ORDER_ITEMS)),
    fastrack: z.boolean().optional(),
    couponCode: z.union([z.literal('').transform(() => null), z.null(), z.string().trim().max(24)]).optional(),
    visit,
    addressId: z.string().trim().min(1).max(40),
    /** An upload id (purpose "reference-photo") or a bundled sample picture "asset:…" */
    referencePhoto: z.union([z.null(), z.string().trim().max(500)]).optional(),
    notes: optionalText(MAX_NOTE_LENGTH),
  })
  .strict();

/** Checks a coupon before booking: POST /me/orders/coupon. */
export const couponCheckBody = z.object({ code: z.string().trim().min(1, Messages.couponUnknown).max(24), stitching: z.number().int().min(0).max(1_000_000) }).strict();

export const cancelBody = z.object({ reason: optionalText(300) }).strict();
export const rescheduleBody = visit;

/** Opens Razorpay checkout for the advance or the balance. */
export const checkoutBody = z.object({ part: z.enum(['advance', 'balance']) }).strict();
/** What Razorpay checkout gives back. */
export const verifyBody = z
  .object({
    gatewayOrderId: z.string().trim().min(6).max(60),
    gatewayPaymentId: z.string().trim().min(6).max(60),
    signature: z.string().trim().min(1).max(200),
    via: text(40).optional(),
  })
  .strict();

/** Choosing cash for the balance (online payments go through the checkout). The old online shape gets a friendly 400. */
export const payBody = z.discriminatedUnion('part', [
  z.object({ part: z.literal('advance'), via: text(40).optional() }).strict(),
  z.object({ part: z.literal('balance'), method: z.enum(['online', 'cash']), via: text(40).optional() }).strict(),
]);

const rating = z.number().int().min(1, 'Pick 1 to 5 stars.').max(5, 'Pick 1 to 5 stars.');
export const confirmBody = z.object({ rating: rating.optional(), review: optionalText(1000) }).strict();
export const rateBody = z.object({ rating, review: optionalText(1000) }).strict();

/* ─── Partner ────────────────────────────────────────────────── */

export const rejectBody = z.object({ reason: z.string({ error: Messages.rejectReasonNeededOrder }).trim().min(3, Messages.rejectReasonNeededOrder).max(300) }).strict();
export const visitCodeBody = z.object({ code: z.string().trim().min(1).max(12) }).strict();

const measurement = z.number().min(MEASUREMENT_MIN).max(MEASUREMENT_MAX);
export const measurementsBody = z
  .object({
    code: z.string().trim().min(1).max(12),
    people: z
      .array(
        z
          .object({
            person: z.string().trim().min(1).max(40),
            values: z.array(z.union([measurement, z.null()])).length(MEASUREMENT_FIELDS.length),
          })
          .strict(),
      )
      .min(1, Messages.measurementsPeopleNeeded)
      .max(MAX_ORDER_ITEMS),
    fabricNote: optionalText(300),
    /** Order item id → the tailor's price for a custom design */
    quotes: z.record(id, z.number().int().min(0).max(200000)).optional(),
  })
  .strict();

export const stageBody = z.object({ status: z.enum(WORK_STATUSES) }).strict();
export const handoverBody = z.discriminatedUnion('by', [
  z.object({ by: z.literal('self') }).strict(),
  z.object({ by: z.literal('agent'), agentId: id }).strict(),
]);

export const partnerListParams = listQuery.extend({
  status: z.preprocess(v => (typeof v === 'string' ? v.split(',').filter(Boolean) : v), z.array(z.enum(ORDER_STATUSES)).max(12).optional()),
});

/* ─── Admin ──────────────────────────────────────────────────── */

export const adminListParams = listQuery.extend({
  status: z.preprocess(v => (typeof v === 'string' ? v.split(',').filter(Boolean) : v), z.array(z.enum(ORDER_STATUSES)).max(12).optional()),
  boutiqueId: z.preprocess(v => (v === '' ? undefined : v), z.string().max(40).optional()),
  customerId: z.preprocess(v => (v === '' ? undefined : v), z.string().max(40).optional()),
  speed: z.preprocess(v => (v === '' ? undefined : v), z.enum(['standard', 'fastrack']).optional()),
});

/** POST /admin/orders/:id/actions — the admin steps in on any order. */
export const adminActionBody = z.discriminatedUnion('action', [
  z.object({ action: z.literal('accept') }).strict(),
  z.object({ action: z.literal('reject'), reason: rejectBody.shape.reason }).strict(),
  z.object({ action: z.literal('cancel'), reason: z.string().trim().min(3, 'Please give a reason.').max(300), refund: z.number().int().min(0).max(1_000_000).optional() }).strict(),
  z.object({ action: z.literal('reschedule'), date, time: slot }).strict(),
  z.object({ action: z.literal('stage'), status: z.enum(WORK_STATUSES) }).strict(),
  z.object({ action: z.literal('handover'), agentId: id.nullable() }).strict(),
  z.object({ action: z.literal('assignAgent'), agentId: id }).strict(),
  z.object({ action: z.literal('advancePaid'), via: text(40).optional() }).strict(),
  z.object({ action: z.literal('balancePaid'), method: z.enum(['online', 'cash']) }).strict(),
  z.object({ action: z.literal('delivered') }).strict(),
]);
export type AdminAction = z.output<typeof adminActionBody>;

/* ─── Delivery partners ──────────────────────────────────────── */

export const agentBody = z
  .object({
    name: z.string().trim().min(2, 'Please enter the name.').max(80),
    phone: phoneField,
    area: z.string().trim().min(2, 'Please enter the area.').max(80),
    vehicle: z.string().trim().min(2, 'Please enter the vehicle.').max(60),
    active: z.boolean().optional(),
  })
  .strict();
export const agentPatch = agentBody.partial().strict();
export const agentListParams = listQuery.extend({ active: z.preprocess(v => (v === '' ? undefined : v), z.enum(['yes', 'no']).optional()) });
