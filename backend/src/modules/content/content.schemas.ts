import { CONTENT_LIMITS as L, SHOP_CATEGORY_IDS, type ContentSection } from '../../contract/index.js';
import { z } from '../../lib/zod.js';

/** A picture: an uploaded photo (/uploads/… or https://…) or one that ships with the apps (asset:…). */
const image = z
  .string()
  .trim()
  .max(500)
  .refine(v => v.startsWith('/uploads/') || /^https?:\/\//.test(v) || /^asset:[a-z0-9-]+\/[a-z0-9-]+$/.test(v), 'Choose a photo by uploading it.')
  .nullable();
const text = (min: number, max: number, field: string) => z.string({ error: `Enter the ${field}.` }).trim().min(min, `Enter the ${field}.`).max(max, `Keep the ${field} under ${max} letters.`);
const id = z.string().trim().min(1).max(40).regex(/^[a-z0-9-]+$/, 'Use small letters, digits and dashes.');
/** An app page (/shop) or a web link. */
const link = z
  .string()
  .trim()
  .max(200)
  .refine(v => v.startsWith('/') || /^https?:\/\//.test(v), 'Use a page like /shop or a full https:// link.')
  .nullable();
const uniqueIds = <T extends { id: string }>(list: T[]) => new Set(list.map(i => i.id)).size === list.length;

const banners = z
  .array(z.object({ id, title: text(3, L.titleMax, 'title'), subtitle: z.string().trim().max(L.subtitleMax), image, link, active: z.boolean() }).strict())
  .max(L.banners, `At most ${L.banners} banners.`)
  .refine(uniqueIds, 'Two banners have the same id.');

const shopCategories = z
  .array(z.object({ id: z.enum(SHOP_CATEGORY_IDS as [string, ...string[]]), name: text(2, 30, 'name'), image, active: z.boolean() }).strict())
  .refine(uniqueIds, 'A category is listed twice.');

const looks = z
  .array(
    z
      .object({
        id,
        title: text(3, L.titleMax, 'title'),
        boutiqueId: z.string().trim().min(1, 'Choose a boutique.').max(40),
        itemId: z.string().trim().min(1, 'Choose what is stitched.').max(40),
        price: z.number().int().min(0).max(100000),
        image,
        active: z.boolean(),
      })
      .strict(),
  )
  .max(L.looks, `At most ${L.looks} looks.`)
  .refine(uniqueIds, 'Two looks have the same id.');

const popularSearches = z
  .array(text(2, L.searchMax, 'search'))
  .max(L.popularSearches, `At most ${L.popularSearches} searches.`)
  .refine(list => new Set(list.map(s => s.toLowerCase())).size === list.length, 'A search is listed twice.');

const faqs = z
  .array(z.object({ id, app: z.enum(['customer', 'partner']), q: text(5, L.questionMax, 'question'), a: text(5, L.answerMax, 'answer') }).strict())
  .max(L.faqs, `At most ${L.faqs} questions.`)
  .refine(uniqueIds, 'Two questions have the same id.');

const phone = (field: string) => z.string().trim().regex(/^[+\d][\d\s-]{6,18}$/, `Enter a valid ${field}.`);
const support = z
  .object({ phone: phone('phone number'), email: z.email('Enter a valid email.').max(120), whatsapp: phone('WhatsApp number'), partnerPhone: phone('partner helpline') })
  .strict();

const policies = z.object({ terms: text(20, L.policyMax, 'terms'), privacy: text(20, L.policyMax, 'privacy policy'), refunds: text(20, L.policyMax, 'refund policy') }).strict();

export const sectionSchemas = { banners, shopCategories, looks, popularSearches, faqs, support, policies } satisfies Record<ContentSection, z.ZodType>;

export const sectionParam = z.object({ section: z.enum(Object.keys(sectionSchemas) as [ContentSection, ...ContentSection[]], { error: 'Unknown section.' }) });
