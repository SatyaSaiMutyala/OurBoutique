import { MAX_DRESS_QTY, PRODUCT_LIMITS, SHOP_CATEGORY_IDS, SIZES } from '../../contract/index.js';
import { listQuery } from '../../lib/list.js';
import { Messages } from '../../lib/messages.js';
import { z } from '../../lib/zod.js';

const blank = (v: unknown) => (v === '' ? undefined : v);
const list = (v: unknown) => (typeof v === 'string' ? (v.trim() ? v.split(',').map(s => s.trim()).filter(Boolean) : undefined) : v);
const yesNo = z.preprocess(blank, z.enum(['true', 'false']).transform(v => v === 'true').optional());
const { nameMin, nameMax, priceMin, priceMax, stockMax, photos } = PRODUCT_LIMITS;

export const dressIdParam = z.string().trim().min(1).max(60);
export const dressOrderIdParam = z.string().trim().toUpperCase().regex(/^SO\d{3,9}$/, Messages.dressOrderNotFound);

const category = z.enum(SHOP_CATEGORY_IDS as [string, ...string[]], { error: Messages.dressCategoryWrong });
const size = z.enum(SIZES);

/** What the partner app (or the admin) sends for a dress. `photos`: new upload ids or URLs the dress already has. */
const dressFields = {
  name: z.string({ error: Messages.dressNameWrong(nameMin, nameMax) }).trim().transform(v => v.replace(/\s+/g, ' ')).pipe(z.string().min(nameMin, Messages.dressNameWrong(nameMin, nameMax)).max(nameMax, Messages.dressNameWrong(nameMin, nameMax))),
  categoryId: category,
  vendorPrice: z.number({ error: Messages.dressPriceWrong(priceMin, priceMax) }).int(Messages.dressPriceWrong(priceMin, priceMax)).min(priceMin, Messages.dressPriceWrong(priceMin, priceMax)).max(priceMax, Messages.dressPriceWrong(priceMin, priceMax)),
  mrp: z.number().int().min(0).max(priceMax * 2).nullable().optional(),
  sizes: z.array(size, { error: Messages.dressSizesNeeded }).min(1, Messages.dressSizesNeeded).max(SIZES.length).transform(v => SIZES.filter(s => v.includes(s))),
  stock: z.number({ error: Messages.dressStockWrong(stockMax) }).int(Messages.dressStockWrong(stockMax)).min(0, Messages.dressStockWrong(stockMax)).max(stockMax, Messages.dressStockWrong(stockMax)),
  fabric: z.string().trim().max(60).optional(),
  description: z.string().trim().max(1000).optional(),
  photos: z.array(z.string().trim().min(1).max(500), { error: Messages.dressPhotosNeeded }).min(1, Messages.dressPhotosNeeded).max(photos, Messages.dressPhotosTooMany(photos)),
  live: z.boolean().optional(),
};
export const dressBody = z.object(dressFields).strict();
export const dressPatch = z.object(dressFields).partial().strict();

const sortOf = z.preprocess(blank, z.enum(['popular', 'newest', 'priceLow', 'priceHigh', 'rating']).optional());

/** GET /dresses — the shop (no login). */
export const shopListParams = listQuery.extend({
  categoryId: z.preprocess(blank, category.optional()),
  boutiqueId: z.preprocess(blank, z.string().max(40).optional()),
  ids: z.preprocess(list, z.array(z.string().max(60)).max(100).optional()),
  sizes: z.preprocess(list, z.array(size).optional()),
  minPrice: z.preprocess(blank, z.coerce.number().int().min(0).optional()),
  maxPrice: z.preprocess(blank, z.coerce.number().int().min(0).optional()),
  inStock: yesNo,
  sort: sortOf,
});

/** The partner's and the admin's lists. */
export const dressListParams = listQuery.extend({
  status: z.preprocess(blank, z.enum(['pending', 'live', 'hidden', 'rejected', 'soldOut']).optional()),
  categoryId: z.preprocess(blank, category.optional()),
  boutiqueId: z.preprocess(blank, z.string().max(40).optional()),
});

export const rejectDressBody = z.object({ reason: z.string({ error: 'Please give a reason (the boutique sees it).' }).trim().min(5, 'Please give a reason (the boutique sees it).').max(300) }).strict();

/** POST /me/dress-orders — the bag at checkout. Prices come from the server. */
export const dressOrderBody = z
  .object({
    lines: z
      .array(z.object({ dressId: dressIdParam, size, qty: z.number().int().min(1).max(MAX_DRESS_QTY) }).strict(), { error: Messages.dressBagEmpty })
      .min(1, Messages.dressBagEmpty)
      .max(30),
    addressId: z.string().trim().min(1).max(40),
  })
  .strict();

export const dressOrderListParams = listQuery.extend({
  /** Customer: active | past. Partner: topack | active | past. Admin: any status, or "open". */
  status: z.preprocess(blank, z.string().max(60).optional()),
  boutiqueId: z.preprocess(blank, z.string().max(40).optional()),
  customerId: z.preprocess(blank, z.string().max(40).optional()),
});

export const cancelDressBody = z.object({ reason: z.string().trim().max(300).optional() }).strict();

/** The admin steps in (our delivery partner reports the pickup and the delivery). */
export const adminDressActionBody = z.discriminatedUnion('action', [
  z.object({ action: z.literal('assignAgent'), agentId: z.string().trim().min(1).max(40) }).strict(),
  z.object({ action: z.literal('packed') }).strict(),
  z.object({ action: z.literal('pickedUp') }).strict(),
  z.object({ action: z.literal('delivered') }).strict(),
  z.object({ action: z.literal('cancel'), reason: z.string({ error: 'Please give a reason.' }).trim().min(3, 'Please give a reason.').max(300), refund: z.number().int().min(0).optional() }).strict(),
]);
