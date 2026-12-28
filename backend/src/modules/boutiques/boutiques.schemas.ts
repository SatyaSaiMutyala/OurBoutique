import { MAX_GALLERY_PHOTOS, WEEKDAYS } from '../../contract/index.js';
import { bankBody } from '../wallet/wallet.schemas.js';
import { listQuery } from '../../lib/list.js';
import { Messages } from '../../lib/messages.js';
import { phoneField } from '../../lib/phone.js';
import { z } from '../../lib/zod.js';
import { boutiqueIdParam, emailField } from '../customers/customers.schemas.js';

export { boutiqueIdParam, MAX_GALLERY_PHOTOS };

const text = (min: number, max: number, message?: string) => z.string().trim().min(min, message).max(max);
/** An empty value clears an optional text. */
const optionalText = (max: number) => z.union([z.literal('').transform(() => null), z.null(), text(1, max)]);

const flag = z.preprocess(v => (v === 'true' || v === '1' ? true : v === 'false' || v === '0' ? false : v), z.boolean().optional());
const csv = (max: number) =>
  z.preprocess(
    v => (typeof v === 'string' ? v.split(',').map(s => s.trim()).filter(Boolean) : v),
    z.array(z.string().max(60)).max(max).optional(),
  );

const time = z.string().trim().regex(/^(1[0-2]|[1-9]):[0-5]\d (AM|PM)$/, Messages.timeFormat);
const year = z.coerce.number().int().min(1950, 'Enter the year the boutique started.').max(new Date().getFullYear(), 'Enter the year the boutique started.');
const pincode = z.string().trim().regex(/^\d{6}$/, Messages.pincodeInvalid);

/** What a boutique says about itself: the partner app's sign-up and profile, and the admin's form. */
const profileFields = {
  name: text(2, 80, 'Please enter the boutique name.'),
  ownerName: text(2, 80, 'Please enter the owner’s name.'),
  email: emailField,
  tagline: optionalText(80),
  about: optionalText(1000),
  address: text(5, 200, 'Please enter the shop address.'),
  area: text(2, 80, 'Please enter the area.'),
  city: text(2, 60),
  pincode: z.union([z.literal('').transform(() => null), z.null(), pincode]),
  latitude: z.number().min(-90).max(90).nullable(),
  longitude: z.number().min(-180).max(180).nullable(),
  since: z.union([z.null(), year]),
  opensAt: time,
  closesAt: time,
  closedOn: z.array(z.enum(WEEKDAYS)).max(6).transform(days => [...new Set(days)]),
  tags: z
    .array(text(2, 24))
    .max(6, 'Add up to 6 specialities.')
    .transform(tags => tags.filter((t, i) => tags.findIndex(o => o.toLowerCase() === t.toLowerCase()) === i)),
  fastrack: z.boolean(),
  sameDayVisit: z.boolean(),
  deliveryDaysMin: z.number().int().min(1).max(30),
  deliveryDaysMax: z.number().int().min(1).max(30),
};

const daysInOrder = (b: { deliveryDaysMin?: number; deliveryDaysMax?: number }) =>
  b.deliveryDaysMin === undefined || b.deliveryDaysMax === undefined || b.deliveryDaysMin <= b.deliveryDaysMax;
const daysIssue = { message: Messages.deliveryDaysOrder, path: ['deliveryDaysMax'] };

/** POST /partner/boutique — the sign-up form (name, owner and address are needed; the rest can follow). */
export const signupBody = z
  .object({
    name: profileFields.name,
    ownerName: profileFields.ownerName,
    address: profileFields.address,
    area: profileFields.area,
  })
  .extend(
    z
      .object(profileFields)
      .omit({ name: true, ownerName: true, address: true, area: true })
      .partial().shape,
  )
  .strict()
  .refine(daysInOrder, daysIssue);

/** PATCH /partner/boutique — any profile field, plus the online switch. */
export const partnerPatch = z
  .object({ ...profileFields, online: z.boolean() })
  .partial()
  .strict()
  .refine(daysInOrder, daysIssue);

/** A rate card: "starting from" price per item, extra charge per service → design level. */
const amount = z.number({ error: 'Enter an amount in rupees.' }).int('Use whole rupees.').min(0, 'Prices can’t be negative.').max(200000, 'That price looks too high.');
const id = z.string().min(1).max(60);

export const rateCardBody = z
  .object({
    prices: z.record(id, amount),
    designCharges: z.record(id, z.record(id, amount)),
  })
  .strict();

/** The admin's Prices tab changes one price at a time: null takes the item off the menu. */
export const rateCardPatch = z
  .object({
    prices: z.record(id, amount.nullable()),
    designCharges: z.record(id, z.record(id, amount)),
  })
  .partial()
  .strict();

export const captionBody = z.object({ caption: z.string().trim().max(120) }).strict();
export const photoOrderBody = z.object({ ids: z.array(z.string().max(32)).max(MAX_GALLERY_PHOTOS) }).strict();

/* ─── Customer list ──────────────────────────────────────────── */

/** ?search=&styles=blouse,lehenga&fastrack=true&visitToday=true&topRated=true&offers=true&sort=top&lat=&lng=&ids=&page=&limit= */
export const publicListParams = listQuery.omit({ from: true, to: true, sort: true }).extend({
  styles: csv(20),
  ids: csv(100),
  fastrack: flag,
  visitToday: flag,
  topRated: flag,
  offers: flag,
  sort: z.preprocess(v => (v === '' ? undefined : v), z.enum(['recommended', 'top', 'nearest']).default('recommended')),
  lat: z.coerce.number().min(-90).max(90).optional(),
  lng: z.coerce.number().min(-180).max(180).optional(),
});

/* ─── Admin ──────────────────────────────────────────────────── */

const BOUTIQUE_STATUSES = ['pending', 'approved', 'rejected', 'blocked'] as const;
const DEPOSIT_STATUSES = ['notDue', 'due', 'paid', 'waived', 'refunded'] as const;
const DEPOSIT_METHODS = ['cash', 'bank', 'upi', 'razorpay', 'wallet'] as const;

export const adminListParams = listQuery.extend({
  status: z.preprocess(v => (v === '' ? undefined : v), z.enum(BOUTIQUE_STATUSES).optional()),
  deposit: z.preprocess(v => (v === '' ? undefined : v), z.enum(DEPOSIT_STATUSES).optional()),
  /** yes = taking orders · no = offline */
  online: z.preprocess(v => (v === '' ? undefined : v), z.enum(['yes', 'no']).optional()),
});

/** POST /admin/boutiques — the admin adds a boutique; it's live at once. */
export const adminCreate = z
  .object({ phone: phoneField, name: profileFields.name, ownerName: profileFields.ownerName, address: profileFields.address, area: profileFields.area })
  .extend(
    z
      .object(profileFields)
      .omit({ name: true, ownerName: true, address: true, area: true })
      .partial().shape,
  )
  .extend({ offer: optionalText(40).optional(), dressCommissionPct: z.number().int().min(0).max(50).nullable().optional(), bank: bankBody.nullable().optional() })
  .strict()
  .refine(daysInOrder, daysIssue);

export const adminPatch = z
  .object({
    ...profileFields,
    phone: phoneField,
    online: z.boolean(),
    offer: optionalText(40),
    dressCommissionPct: z.number().int().min(0).max(50).nullable(),
    freeBookingsLeft: z.number().int().min(0).max(50),
    /** null removes it */
    bank: bankBody.nullable(),
  })
  .partial()
  .strict()
  .refine(daysInOrder, daysIssue);

export const rejectBody = z.object({ reason: text(3, 300, Messages.rejectReasonNeeded) }).strict();

export const depositBody = z.discriminatedUnion('action', [
  z.object({ action: z.literal('paid'), method: z.enum(DEPOSIT_METHODS, { error: Messages.depositMethodNeeded }), note: optionalText(200).optional() }).strict(),
  z.object({ action: z.literal('waived'), note: optionalText(200).optional() }).strict(),
  z.object({ action: z.literal('refunded'), method: z.enum(DEPOSIT_METHODS).optional(), note: optionalText(200).optional() }).strict(),
]);
