import { z } from '../../lib/zod.js';

const name = z.string().trim().min(2, 'Please enter at least 2 characters.').max(60);

/** A photo link: an uploaded file (/uploads/… or https://…). Empty: the apps use their own picture. */
const image = z
  .string()
  .trim()
  .max(500)
  .refine(v => v.startsWith('/uploads/') || /^https?:\/\//.test(v), 'Choose a photo by uploading it.')
  .nullable();

export const serviceCreate = z.object({ name, image: image.optional(), active: z.boolean().optional() }).strict();
export const servicePatch = z.object({ name, image, active: z.boolean() }).partial().strict();
export const serviceOrder = z.object({ ids: z.array(z.string().max(60)).min(1).max(200) }).strict();

export const typeCreate = z.object({ name, image: image.optional() }).strict();
export const typePatch = z.object({ name, image }).partial().strict();

const description = z.string().trim().max(160);
const kind = z.enum(['included', 'extra', 'quote']);

export const levelBody = z.object({ name, description: description.default(''), kind }).strict();
export const levelPatch = z.object({ name, description, kind }).partial().strict();

export const listParams = z.object({
  search: z.preprocess(v => (typeof v === 'string' && v.trim() === '' ? undefined : v), z.string().trim().max(100).optional()),
  active: z.enum(['true', 'false']).optional(),
});
