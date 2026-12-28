import { listQuery } from '../../lib/list.js';
import { Messages } from '../../lib/messages.js';
import { phoneField } from '../../lib/phone.js';
import { z } from '../../lib/zod.js';

/** Most addresses and saved boutiques one customer keeps. */
export const MAX_ADDRESSES = 10;
export const MAX_SAVED_BOUTIQUES = 200;

const text = (min: number, max: number, message?: string) => z.string().trim().min(min, message).max(max);

export const nameField = text(2, 80, 'Please enter at least 2 characters.');
/** An empty email clears it. */
export const emailField = z.union([z.literal('').transform(() => null), z.null(), z.email().trim().toLowerCase().max(120)]);
export const areaField = text(2, 80);
export const cityField = text(2, 60);

/** PATCH /me/profile — the customer's own details (the phone number is changed by support only). */
export const profilePatch = z.object({ name: nameField, email: emailField, area: areaField, city: cityField, pushOn: z.boolean() }).partial().strict();

const label = z.enum(['Home', 'Work', 'Other']);
const pincode = z.string().trim().regex(/^\d{6}$/, Messages.pincodeInvalid);

const addressFields = z
  .object({
    label: label.default('Home'),
    flat: z.union([z.literal('').transform(() => null), z.null(), text(1, 80)]).optional(),
    line1: text(3, 200, 'Please enter the house and street.'),
    area: areaField,
    city: cityField,
    pincode,
    /** Her pin on the map (both or neither). */
    latitude: z.number().min(-90).max(90).nullable().optional(),
    longitude: z.number().min(-180).max(180).nullable().optional(),
    isDefault: z.boolean().optional(),
  })
  .strict();

const bothOrNeither = (a: { latitude?: number | null; longitude?: number | null }) => (a.latitude == null) === (a.longitude == null);
const PIN_MESSAGE = { message: 'Please drop the pin on the map again.', path: ['latitude'] };

export const addressBody = addressFields.refine(bothOrNeither, PIN_MESSAGE);
export const addressPatch = addressFields.omit({ label: true }).extend({ label }).partial().strict().refine(bothOrNeither, PIN_MESSAGE);

/** Boutique ids are slugs ("sri-vani"). */
export const boutiqueIdParam = z.string().regex(/^[a-z0-9][a-z0-9-]{0,39}$/, Messages.notFound);

/* ─── Admin ──────────────────────────────────────────────────── */

export const adminCreate = z
  .object({ name: nameField, phone: phoneField, email: emailField.optional(), area: areaField.optional(), city: cityField.optional() })
  .strict();

export const adminPatch = z
  .object({ name: nameField, phone: phoneField, email: emailField, area: areaField, city: cityField, status: z.enum(['active', 'blocked']) })
  .partial()
  .strict();

export const adminListParams = listQuery.extend({ status: z.enum(['active', 'blocked']).optional() });
