import { COUPON_LIMITS as L } from '../../contract/index.js';
import { listQuery } from '../../lib/list.js';
import { z } from '../../lib/zod.js';

const blank = (v: unknown) => (v === '' ? undefined : v);
const money = (max: number, field: string) => z.number({ error: `Enter the ${field}.` }).int(`Enter the ${field} in whole rupees.`).min(1, `Enter the ${field}.`).max(max, `The ${field} can be at most ₹${max.toLocaleString('en-IN')}.`);

/** POST/PATCH /admin/coupons — `flat` (₹ off) or `percent` (% off, optional `maxOff`), not both. */
const couponFields = {
  code: z
    .string({ error: 'Enter the code.' })
    .trim()
    .transform(v => v.toUpperCase())
    .pipe(z.string().regex(L.code, 'Code: 4–15 capital letters or digits.')),
  title: z.string({ error: 'Enter a short title.' }).trim().min(L.titleMin, 'Enter a short title.').max(L.titleMax),
  description: z.string().trim().max(L.descriptionMax).optional(),
  flat: money(L.flatMax, '₹ off').nullable().optional(),
  percent: z.number().int().min(1, 'Percent between 1 and 90.').max(L.percentMax, 'Percent between 1 and 90.').nullable().optional(),
  maxOff: money(L.amountMax, 'maximum ₹ off').nullable().optional(),
  minOrder: money(L.amountMax, 'minimum amount').nullable().optional(),
  firstOrderOnly: z.boolean().optional(),
  validTill: z
    .string()
    .regex(/^\d{4}-\d{2}-\d{2}$/, 'Use a date like 2026-12-31.')
    .nullable()
    .optional(),
  active: z.boolean().optional(),
};

const oneDiscount = (c: { flat?: number | null; percent?: number | null }, ctx: z.RefinementCtx) => {
  if (c.flat && c.percent) ctx.addIssue({ code: 'custom', path: ['flat'], message: 'Choose ₹ off or % off, not both.' });
};

export const couponCreate = z
  .object(couponFields)
  .strict()
  .superRefine((c, ctx) => {
    oneDiscount(c, ctx);
    if (!c.flat && !c.percent) ctx.addIssue({ code: 'custom', path: ['flat'], message: 'Enter the ₹ off or the % off.' });
  });

export const couponPatch = z.object(couponFields).partial().strict().superRefine(oneDiscount);

export const couponCodeParam = z.object({ code: z.string().trim().max(15).transform(v => v.toUpperCase()) });

export const couponListParams = listQuery.extend({ active: z.preprocess(blank, z.enum(['true', 'false']).optional()) });
