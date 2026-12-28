import {
  DEFAULT_SEO_SETTINGS,
  SEO_PAGES,
  defaultSeoPages,
  emptySeoPage,
  normalisePath,
  type SeoBoutique,
  type SeoCategory,
  type SeoConfig,
  type SeoDress,
  type SeoPageKey,
  type SeoPageMeta,
  type SeoSettings,
} from '../contract/index.js';
import { prisma } from '../db/prisma.js';
import type { Prisma, SeoSetting } from '../generated/prisma/client.js';
import { LIVE } from '../modules/boutiques/boutiques.service.js';
import { IN_SHOP } from '../modules/dresses/dresses.service.js';
import { dressPrice } from '../contract/index.js';
import { appContent } from './content.js';
import { platformSettings } from './settings.js';

/**
 * The website's SEO (admin → SEO). One row in `seo_settings`, the redirects in `seo_redirects`.
 * The website server reads both on every page, so they are kept in memory and dropped on save
 * (like the platform settings).
 */
const ROW_ID = 'site';
let cached: SeoConfig | null = null;
let redirects: Map<string, { id: string; to: string; permanent: boolean }> | null = null;

const str = (v: unknown, max: number) => (typeof v === 'string' ? v.slice(0, max) : '');

/** A saved pages value, every page filled (a page added to SEO_PAGES later starts empty). */
export function pagesOf(raw: unknown): Record<SeoPageKey, SeoPageMeta> {
  const saved = raw && typeof raw === 'object' ? (raw as Record<string, unknown>) : {};
  const pages = defaultSeoPages();
  for (const { key } of SEO_PAGES) {
    const p = saved[key];
    if (!p || typeof p !== 'object') continue;
    const o = p as Record<string, unknown>;
    pages[key] = { ...emptySeoPage(), title: str(o.title, 70), description: str(o.description, 300), image: str(o.image, 500), noindex: o.noindex === true };
  }
  return pages;
}

function view(row: SeoSetting): SeoConfig {
  const settings: SeoSettings = {
    siteName: row.siteName,
    titleSeparator: row.titleSeparator,
    defaultDescription: row.defaultDescription,
    shareImage: row.shareImage,
    siteUrl: row.siteUrl,
    allowIndexing: row.allowIndexing,
    googleVerification: row.googleVerification,
    bingVerification: row.bingVerification,
    analyticsId: row.analyticsId,
    robotsExtra: row.robotsExtra,
  };
  return { settings, pages: pagesOf(row.pages) };
}

const createRow = (patch: Partial<SeoSettings> = {}, pages?: Record<SeoPageKey, SeoPageMeta>) => ({
  id: ROW_ID,
  ...DEFAULT_SEO_SETTINGS,
  ...patch,
  pages: (pages ?? defaultSeoPages()) as unknown as Prisma.InputJsonValue,
});

export async function seoConfig(): Promise<SeoConfig> {
  if (cached) return cached;
  const row = await prisma.seoSetting.upsert({ where: { id: ROW_ID }, create: createRow(), update: {} });
  cached = view(row);
  return cached;
}

/** Saves the admin's changes (already validated). */
export async function saveSeo(patch: Partial<SeoSettings>, pages?: Record<SeoPageKey, SeoPageMeta>): Promise<SeoConfig> {
  const data = { ...patch, ...(pages ? { pages: pages as unknown as Prisma.InputJsonValue } : {}) };
  const row = await prisma.seoSetting.upsert({ where: { id: ROW_ID }, create: createRow(patch, pages), update: data });
  cached = view(row);
  return cached;
}

/** Where an old address goes (null: no redirect). */
export async function redirectFor(path: string) {
  if (!redirects) {
    const rows = await prisma.seoRedirect.findMany({ select: { id: true, fromPath: true, toPath: true, permanent: true } });
    redirects = new Map(rows.map(r => [r.fromPath, { id: r.id, to: r.toPath, permanent: r.permanent }]));
  }
  return redirects.get(normalisePath(path)) ?? null;
}

export function forgetRedirects() {
  redirects = null;
}

/** Tests clear the tables between runs. */
export function forgetSeo() {
  cached = null;
  redirects = null;
}

/* ─── What a page is about, from the database ─── */

/** A picture a bot can fetch: uploads are full URLs; "asset:…" pictures live inside the apps. */
export const publicImage = (url: string | null | undefined) => (url && /^https?:\/\//i.test(url) ? url : null);

const strings = (v: unknown) => (Array.isArray(v) ? v.filter((x): x is string => typeof x === 'string') : []);
const firstPhoto = (photos: unknown) => {
  const list = Array.isArray(photos) ? photos : [];
  const first = list[0] as { url?: unknown } | undefined;
  return typeof first?.url === 'string' ? first.url : null;
};

export const seoBoutiqueSelect = {
  id: true,
  name: true,
  tagline: true,
  about: true,
  address: true,
  area: true,
  city: true,
  pincode: true,
  latitude: true,
  longitude: true,
  image: true,
  rating: true,
  reviewsCount: true,
  opensAt: true,
  closesAt: true,
  closedOn: true,
  tags: true,
  seoTitle: true,
  seoDescription: true,
  seoNoindex: true,
  updatedAt: true,
} satisfies Prisma.BoutiqueSelect;
type BoutiqueRow = Prisma.BoutiqueGetPayload<{ select: typeof seoBoutiqueSelect }>;

export function seoBoutiqueOf(b: BoutiqueRow): SeoBoutique {
  return {
    id: b.id,
    name: b.name,
    tagline: b.tagline,
    about: b.about,
    address: b.address,
    area: b.area,
    city: b.city,
    pincode: b.pincode,
    latitude: b.latitude,
    longitude: b.longitude,
    image: publicImage(b.image),
    rating: b.rating,
    reviewsCount: b.reviewsCount,
    opensAt: b.opensAt,
    closesAt: b.closesAt,
    closedOn: strings(b.closedOn),
    tags: strings(b.tags),
    seo: { seoTitle: b.seoTitle, seoDescription: b.seoDescription, noindex: b.seoNoindex },
  };
}

export const seoDressSelect = {
  id: true,
  name: true,
  description: true,
  fabric: true,
  vendorPrice: true,
  mrp: true,
  stock: true,
  photos: true,
  rating: true,
  reviewsCount: true,
  categoryId: true,
  seoTitle: true,
  seoDescription: true,
  seoNoindex: true,
  updatedAt: true,
  boutique: { select: { id: true, name: true, dressCommissionPct: true } },
} satisfies Prisma.DressSelect;
type DressRow = Prisma.DressGetPayload<{ select: typeof seoDressSelect }>;

export function seoDressOf(d: DressRow, defaultPct: number, categories: SeoCategory[]): SeoDress {
  const price = dressPrice(d.vendorPrice, d.boutique.dressCommissionPct ?? defaultPct);
  return {
    id: d.id,
    name: d.name,
    description: d.description,
    fabric: d.fabric,
    price,
    mrp: Math.max(d.mrp, price),
    image: publicImage(firstPhoto(d.photos)),
    rating: d.rating,
    reviewsCount: d.reviewsCount,
    inStock: d.stock > 0,
    boutique: { id: d.boutique.id, name: d.boutique.name },
    category: categories.find(c => c.id === d.categoryId) ?? null,
    seo: { seoTitle: d.seoTitle, seoDescription: d.seoDescription, noindex: d.seoNoindex },
  };
}

/** The shop's categories customers see (admin → App content → Shop categories). */
export async function seoCategories(): Promise<SeoCategory[]> {
  const content = await appContent();
  return content.shopCategories.filter(c => c.active).map(c => ({ id: c.id, name: c.name, image: publicImage(c.image) }));
}

/** A boutique's page — only a boutique customers can see. */
export async function seoBoutique(id: string): Promise<SeoBoutique | null> {
  const row = await prisma.boutique.findFirst({ where: { id, ...LIVE }, select: seoBoutiqueSelect });
  return row ? seoBoutiqueOf(row) : null;
}

/** A dress's page — only a dress in the shop. */
export async function seoDress(id: string): Promise<SeoDress | null> {
  const row = await prisma.dress.findFirst({ where: { id, ...IN_SHOP }, select: seoDressSelect });
  if (!row) return null;
  const [settings, categories] = await Promise.all([platformSettings(), seoCategories()]);
  return seoDressOf(row, settings.defaultDressCommissionPct, categories);
}
