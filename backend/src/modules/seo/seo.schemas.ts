import { ANALYTICS_ID_PATTERN, REDIRECT_FROM_PATTERN, SEO_LIMITS as L, SEO_PAGES, VERIFICATION_PATTERN, isPrivatePath, normalisePath } from '../../contract/index.js';
import { listQuery } from '../../lib/list.js';
import { Messages } from '../../lib/messages.js';
import { z } from '../../lib/zod.js';

const text = (max: number, field: string) => z.string().trim().max(max, `Keep the ${field} under ${max} letters.`);
/** An uploaded picture (https://…) or nothing. */
const image = z
  .string()
  .trim()
  .max(500)
  .refine(v => v === '' || /^https?:\/\//.test(v), Messages.seoImage);

/** PATCH /admin/seo — send only what changed. */
export const seoSettingsPatch = z
  .object({
    siteName: z.string().trim().min(2, Messages.seoSiteName).max(60, Messages.seoSiteName),
    titleSeparator: z.enum([' · ', ' | ', ' - ', ' — ']),
    defaultDescription: z.string().trim().min(50, Messages.seoDescriptionShort).max(L.descriptionMax, `Keep the description under ${L.descriptionMax} letters.`),
    shareImage: image,
    siteUrl: z
      .string()
      .trim()
      .max(200)
      .transform(v => v.replace(/\/+$/, ''))
      .refine(v => v === '' || /^https:\/\/[a-z0-9.-]+\.[a-z]{2,}(:\d+)?$/i.test(v), Messages.seoSiteUrl),
    allowIndexing: z.boolean(),
    googleVerification: z
      .string()
      .trim()
      .transform(v => /content="([^"]+)"/.exec(v)?.[1] ?? v)
      .refine(v => v === '' || VERIFICATION_PATTERN.test(v), Messages.seoVerification('Google')),
    bingVerification: z
      .string()
      .trim()
      .transform(v => /content="([^"]+)"/.exec(v)?.[1] ?? v)
      .refine(v => v === '' || VERIFICATION_PATTERN.test(v), Messages.seoVerification('Bing')),
    analyticsId: z
      .string()
      .trim()
      .toUpperCase()
      .refine(v => v === '' || ANALYTICS_ID_PATTERN.test(v), Messages.seoAnalytics),
    robotsExtra: z
      .string()
      .max(L.robotsExtra, `Keep it under ${L.robotsExtra} letters.`)
      .transform(v => v.replace(/\r\n/g, '\n').trim())
      .refine(v => v.split('\n').every(l => !l.trim() || /^(#.*|(User-agent|Allow|Disallow|Crawl-delay|Sitemap)\s*:.*)$/i.test(l.trim())), Messages.seoRobots),
  })
  .partial()
  .strict();

const pageMeta = z
  .object({
    title: text(L.titleMax, 'title'),
    description: text(L.descriptionMax, 'description'),
    image,
    noindex: z.boolean(),
  })
  .strict();

const PAGE_KEYS = SEO_PAGES.map(p => p.key) as [string, ...string[]];

export const seoPatch = z
  .object({
    settings: seoSettingsPatch.optional(),
    pages: z.partialRecord(z.enum(PAGE_KEYS), pageMeta).optional(),
  })
  .strict();

/** A redirect's old address ("/Old-Page/" is saved as "/old-page"). */
const fromPath = z
  .string({ error: Messages.seoRedirectFrom })
  .trim()
  .max(300)
  .transform(v => v.replace(/^https?:\/\/[^/]+/i, ''))
  .refine(v => REDIRECT_FROM_PATTERN.test(v.split(/[?#]/)[0] ?? ''), Messages.seoRedirectFrom)
  .transform(normalisePath)
  .refine(v => v !== '/', Messages.seoRedirectHome)
  .refine(v => !v.startsWith('/api') && !v.startsWith('/assets') && !v.startsWith('/uploads') && !isPrivatePath(v), Messages.seoRedirectReserved);
const toPath = z
  .string({ error: Messages.seoRedirectTo })
  .trim()
  .min(1, Messages.seoRedirectTo)
  .max(500)
  .refine(v => /^\/[^\s]*$/.test(v) || /^https:\/\/[^\s]+$/i.test(v), Messages.seoRedirectTo);

export const redirectBody = z.object({ from: fromPath, to: toPath, permanent: z.boolean().default(true) }).strict();
export const redirectPatch = z.object({ from: fromPath, to: toPath, permanent: z.boolean() }).partial().strict();

export const idParam = z.object({ id: z.string().trim().min(1).max(60) });

export const redirectListParams = listQuery;

/** ?status=custom (the admin wrote its text) | auto (built from its details) | hidden (kept out of Google) */
export const itemListParams = listQuery.extend({ status: z.enum(['custom', 'auto', 'hidden']).optional() });

export const itemSeoPatch = z
  .object({
    seoTitle: text(L.titleMax, 'title')
      .nullable()
      .transform(v => (v ? v : null)),
    seoDescription: text(L.descriptionMax, 'description')
      .nullable()
      .transform(v => (v ? v : null)),
    noindex: z.boolean(),
  })
  .partial()
  .strict();
