import { Router } from 'express';
import {
  SEO_LIMITS,
  SEO_PAGES,
  SEO_PAGE_DEFAULTS,
  normalisePath,
  seoHead,
  type SeoConfig,
  type SeoPageKey,
  type SeoPageMeta,
  type SeoSettings,
} from '../../contract/index.js';
import { prisma } from '../../db/prisma.js';
import type { Prisma } from '../../generated/prisma/client.js';
import { badRequest, conflict, notFound } from '../../lib/ApiError.js';
import { pageArgs, pageMeta, searchWhere } from '../../lib/list.js';
import { Messages } from '../../lib/messages.js';
import { created, done, ok, page } from '../../lib/respond.js';
import { parse } from '../../lib/validate.js';
import { actor, authenticate, requireAccess } from '../../middlewares/auth.js';
import { logActivity } from '../../services/activity.js';
import {
  forgetRedirects,
  saveSeo,
  seoBoutiqueOf,
  seoBoutiqueSelect,
  seoCategories,
  seoConfig,
  seoDressOf,
  seoDressSelect,
} from '../../services/seo.js';
import { platformSettings } from '../../services/settings.js';
import { LIVE } from '../boutiques/boutiques.service.js';
import { IN_SHOP } from '../dresses/dresses.service.js';
import { idParam, itemListParams, itemSeoPatch, redirectBody, redirectListParams, redirectPatch, seoPatch } from './seo.schemas.js';

/** GET /api/seo — what the website puts in each page's <head> (titles, descriptions, Google tools). No login. */
export const seoRoutes = Router();

seoRoutes.get('/', async (_req, res) => {
  res.setHeader('Cache-Control', 'public, max-age=60');
  ok(res, await seoConfig());
});

/** /api/admin/seo — admin panel → SEO. */
export const adminSeoRoutes = Router();
adminSeoRoutes.use(authenticate('admin'));

const view = requireAccess('seo');
const edit = requireAccess('seo', 'edit');

const SETTING_LABEL: Record<keyof SeoSettings, string> = {
  siteName: 'Site name',
  titleSeparator: 'Title separator',
  defaultDescription: 'Default description',
  shareImage: 'Share picture',
  siteUrl: 'Website address',
  allowIndexing: 'Show in Google',
  googleVerification: 'Google Search Console code',
  bingVerification: 'Bing code',
  analyticsId: 'Google Analytics ID',
  robotsExtra: 'robots.txt lines',
};
const pageLabel = (key: string) => SEO_PAGES.find(p => p.key === key)?.label ?? key;

adminSeoRoutes.get('/', view, async (_req, res) => {
  ok(res, await seoConfig());
});

adminSeoRoutes.patch('/', edit, async (req, res) => {
  const body = parse(seoPatch, req.body);
  const before = await seoConfig();
  const settings = body.settings ?? {};
  const changed = (Object.keys(settings) as (keyof SeoSettings)[]).filter(k => settings[k] !== before.settings[k]);
  const pages: Record<SeoPageKey, SeoPageMeta> = { ...before.pages };
  const pagesChanged: string[] = [];
  for (const [key, meta] of Object.entries(body.pages ?? {}) as [SeoPageKey, SeoPageMeta][]) {
    if (JSON.stringify(before.pages[key]) === JSON.stringify(meta)) continue;
    pages[key] = meta;
    pagesChanged.push(key);
  }
  if (!changed.length && !pagesChanged.length) throw badRequest(Messages.seoNothing, 'nothing_changed');
  const saved = await saveSeo(Object.fromEntries(changed.map(k => [k, settings[k]])) as Partial<SeoSettings>, pagesChanged.length ? pages : undefined);
  const parts = [
    ...changed.map(k => {
      if (k === 'allowIndexing') return `${SETTING_LABEL[k]} ${settings[k] ? 'on' : 'off'}`;
      return SETTING_LABEL[k];
    }),
    ...pagesChanged.map(k => `${pageLabel(k)} page`),
  ];
  await logActivity(actor(req), { action: 'seo.update', entityType: 'seo', entityId: 'site', summary: `Changed SEO: ${parts.join(', ')}` });
  ok(res, saved, Messages.seoSaved);
});

/* ─── Redirects ─── */

const redirectView = (r: { id: string; fromPath: string; toPath: string; permanent: boolean; hits: number; createdAt: Date }) => ({
  id: r.id,
  from: r.fromPath,
  to: r.toPath,
  permanent: r.permanent,
  hits: r.hits,
  createdAt: r.createdAt.toISOString(),
});

adminSeoRoutes.get('/redirects', view, async (req, res) => {
  const q = parse(redirectListParams, req.query);
  const where = searchWhere(q.search, ['fromPath', 'toPath']);
  const [rows, total] = await Promise.all([
    prisma.seoRedirect.findMany({ where, orderBy: { createdAt: 'desc' }, ...pageArgs(q) }),
    prisma.seoRedirect.count({ where }),
  ]);
  page(res, rows.map(redirectView), pageMeta(q, total));
});

/** The new address can't lead back to the old one (A → B → A). */
async function assertNoLoop(from: string, to: string, id?: string) {
  if (!to.startsWith('/')) return;
  const target = normalisePath(to);
  if (target === from) throw badRequest(Messages.seoRedirectSelf, 'redirect_self', { to: Messages.seoRedirectSelf });
  // Follow the chain a few steps: a longer chain is fine for Google, a circle is not.
  let at = target;
  for (let i = 0; i < 10; i++) {
    const next = await prisma.seoRedirect.findUnique({ where: { fromPath: at } });
    if (!next || next.id === id || !next.toPath.startsWith('/')) return;
    at = normalisePath(next.toPath);
    if (at === from) throw badRequest(Messages.seoRedirectLoop(to), 'redirect_loop', { to: Messages.seoRedirectLoop(to) });
  }
}

adminSeoRoutes.post('/redirects', edit, async (req, res) => {
  const body = parse(redirectBody, req.body);
  if ((await prisma.seoRedirect.count()) >= SEO_LIMITS.redirects) throw badRequest(Messages.seoRedirectLimit(SEO_LIMITS.redirects), 'redirect_limit');
  if (await prisma.seoRedirect.findUnique({ where: { fromPath: body.from } })) throw conflict(Messages.seoRedirectTaken(body.from), 'redirect_taken');
  await assertNoLoop(body.from, body.to);
  const row = await prisma.seoRedirect.create({ data: { fromPath: body.from, toPath: body.to, permanent: body.permanent } });
  forgetRedirects();
  await logActivity(actor(req), { action: 'seo.redirect.add', entityType: 'seoRedirect', entityId: row.id, summary: `Added redirect ${body.from} → ${body.to}` });
  created(res, redirectView(row), Messages.seoRedirectAdded(body.from));
});

adminSeoRoutes.patch('/redirects/:id', edit, async (req, res) => {
  const { id } = parse(idParam, req.params);
  const body = parse(redirectPatch, req.body);
  const before = await prisma.seoRedirect.findUnique({ where: { id } });
  if (!before) throw notFound(Messages.seoRedirectNotFound);
  const from = body.from ?? before.fromPath;
  const to = body.to ?? before.toPath;
  const permanent = body.permanent ?? before.permanent;
  if (from === before.fromPath && to === before.toPath && permanent === before.permanent) throw badRequest(Messages.seoNothing, 'nothing_changed');
  if (from !== before.fromPath && (await prisma.seoRedirect.findUnique({ where: { fromPath: from } }))) throw conflict(Messages.seoRedirectTaken(from), 'redirect_taken');
  await assertNoLoop(from, to, id);
  const row = await prisma.seoRedirect.update({ where: { id }, data: { fromPath: from, toPath: to, permanent } });
  forgetRedirects();
  await logActivity(actor(req), { action: 'seo.redirect.update', entityType: 'seoRedirect', entityId: id, summary: `Changed redirect ${from} → ${to}${permanent ? '' : ' (for now)'}` });
  ok(res, redirectView(row), Messages.seoRedirectSaved(from));
});

adminSeoRoutes.delete('/redirects/:id', edit, async (req, res) => {
  const { id } = parse(idParam, req.params);
  const row = await prisma.seoRedirect.findUnique({ where: { id } });
  if (!row) throw notFound(Messages.seoRedirectNotFound);
  await prisma.seoRedirect.delete({ where: { id } });
  forgetRedirects();
  await logActivity(actor(req), { action: 'seo.redirect.delete', entityType: 'seoRedirect', entityId: id, summary: `Deleted redirect ${row.fromPath} → ${row.toPath}` });
  done(res, Messages.seoRedirectDeleted(row.fromPath));
});

/* ─── Each boutique's and dress's Google text ─── */

type ItemStatus = 'custom' | 'auto' | 'hidden' | undefined;
function statusWhere(status: ItemStatus) {
  if (status === 'hidden') return { seoNoindex: true };
  if (status === 'custom') return { seoNoindex: false, OR: [{ seoTitle: { not: null } }, { seoDescription: { not: null } }] };
  if (status === 'auto') return { seoNoindex: false, seoTitle: null, seoDescription: null };
  return {};
}

/** What Google shows for it now (with the admin's text, or the text built from its details). */
const preview = (config: SeoConfig, path: string, ctx: Parameters<typeof seoHead>[1]) => {
  const h = seoHead(path, ctx);
  return { title: h.title, description: h.description, indexed: h.robots === 'index,follow' };
};

adminSeoRoutes.get('/boutiques', view, async (req, res) => {
  const q = parse(itemListParams, req.query);
  const where: Prisma.BoutiqueWhereInput = { AND: [searchWhere(q.search, ['name', 'area', 'id']) ?? {}, statusWhere(q.status)] };
  const [config, rows, total, live] = await Promise.all([
    seoConfig(),
    prisma.boutique.findMany({ where, orderBy: { name: 'asc' }, select: { ...seoBoutiqueSelect, partner: { select: { status: true } } }, ...pageArgs(q) }),
    prisma.boutique.count({ where }),
    prisma.boutique.findMany({ where: { ...where, ...LIVE }, select: { id: true } }),
  ]);
  const visible = new Set(live.map(b => b.id));
  const items = rows.map(r => {
    const b = seoBoutiqueOf(r);
    const auto = seoBoutiqueOf({ ...r, seoTitle: null, seoDescription: null, seoNoindex: false });
    const path = `/boutiques/${encodeURIComponent(b.id)}`;
    return {
      id: b.id,
      name: b.name,
      subtitle: [b.area, b.city].filter(Boolean).join(', '),
      path,
      visible: visible.has(b.id),
      hasPhoto: !!b.image,
      seoTitle: r.seoTitle,
      seoDescription: r.seoDescription,
      noindex: r.seoNoindex,
      google: preview(config, path, { config, boutique: b }),
      auto: preview(config, path, { config, boutique: auto }),
    };
  });
  page(res, items, pageMeta(q, total));
});

adminSeoRoutes.patch('/boutiques/:id', edit, async (req, res) => {
  const { id } = parse(idParam, req.params);
  const body = parse(itemSeoPatch, req.body);
  const before = await prisma.boutique.findUnique({ where: { id }, select: { name: true, seoTitle: true, seoDescription: true, seoNoindex: true } });
  if (!before) throw notFound();
  const data = {
    ...(body.seoTitle !== undefined && body.seoTitle !== before.seoTitle ? { seoTitle: body.seoTitle } : {}),
    ...(body.seoDescription !== undefined && body.seoDescription !== before.seoDescription ? { seoDescription: body.seoDescription } : {}),
    ...(body.noindex !== undefined && body.noindex !== before.seoNoindex ? { seoNoindex: body.noindex } : {}),
  };
  if (!Object.keys(data).length) throw badRequest(Messages.seoItemNothing, 'nothing_changed');
  await prisma.boutique.update({ where: { id }, data });
  await logActivity(actor(req), { action: 'seo.boutique', entityType: 'boutique', entityId: id, summary: `Changed ${before.name}’s Google text${data.seoNoindex !== undefined ? (data.seoNoindex ? ' · kept out of Google' : ' · shown in Google') : ''}` });
  done(res, Messages.seoItemSaved(before.name));
});

adminSeoRoutes.get('/dresses', view, async (req, res) => {
  const q = parse(itemListParams, req.query);
  const where: Prisma.DressWhereInput = { AND: [searchWhere(q.search, ['name', 'boutique.name', 'id']) ?? {}, statusWhere(q.status)] };
  const [config, settings, categories, rows, total, inShop] = await Promise.all([
    seoConfig(),
    platformSettings(),
    seoCategories(),
    prisma.dress.findMany({ where, orderBy: { createdAt: 'desc' }, select: seoDressSelect, ...pageArgs(q) }),
    prisma.dress.count({ where }),
    prisma.dress.findMany({ where: { AND: [where, IN_SHOP] }, select: { id: true } }),
  ]);
  const visible = new Set(inShop.map(d => d.id));
  const items = rows.map(r => {
    const d = seoDressOf(r, settings.defaultDressCommissionPct, categories);
    const auto = seoDressOf({ ...r, seoTitle: null, seoDescription: null, seoNoindex: false }, settings.defaultDressCommissionPct, categories);
    const path = `/shop/product/${encodeURIComponent(d.id)}`;
    return {
      id: d.id,
      name: d.name,
      subtitle: d.boutique.name,
      path,
      visible: visible.has(d.id),
      hasPhoto: !!d.image,
      seoTitle: r.seoTitle,
      seoDescription: r.seoDescription,
      noindex: r.seoNoindex,
      google: preview(config, path, { config, dress: d }),
      auto: preview(config, path, { config, dress: auto }),
    };
  });
  page(res, items, pageMeta(q, total));
});

adminSeoRoutes.patch('/dresses/:id', edit, async (req, res) => {
  const { id } = parse(idParam, req.params);
  const body = parse(itemSeoPatch, req.body);
  const before = await prisma.dress.findUnique({ where: { id }, select: { name: true, seoTitle: true, seoDescription: true, seoNoindex: true } });
  if (!before) throw notFound();
  const data = {
    ...(body.seoTitle !== undefined && body.seoTitle !== before.seoTitle ? { seoTitle: body.seoTitle } : {}),
    ...(body.seoDescription !== undefined && body.seoDescription !== before.seoDescription ? { seoDescription: body.seoDescription } : {}),
    ...(body.noindex !== undefined && body.noindex !== before.seoNoindex ? { seoNoindex: body.noindex } : {}),
  };
  if (!Object.keys(data).length) throw badRequest(Messages.seoItemNothing, 'nothing_changed');
  await prisma.dress.update({ where: { id }, data });
  await logActivity(actor(req), { action: 'seo.dress', entityType: 'dress', entityId: id, summary: `Changed ${before.name}’s Google text${data.seoNoindex !== undefined ? (data.seoNoindex ? ' · kept out of Google' : ' · shown in Google') : ''}` });
  done(res, Messages.seoItemSaved(before.name));
});

/* ─── SEO check: what to fix, most important first ─── */

type Issue = { level: 'error' | 'warning' | 'ok'; area: 'general' | 'pages' | 'boutiques' | 'dresses' | 'redirects'; text: string };

adminSeoRoutes.get('/check', view, async (_req, res) => {
  const config = await seoConfig();
  const { settings, pages } = config;
  const issues: Issue[] = [];
  if (!settings.siteUrl) issues.push({ level: 'error', area: 'general', text: 'Add the website address — without it there is no sitemap and shared links have no address.' });
  if (!settings.allowIndexing) issues.push({ level: 'error', area: 'general', text: '“Show in Google” is off · Google is asked not to list any page of the website.' });
  if (!settings.googleVerification) issues.push({ level: 'warning', area: 'general', text: 'Add the Google Search Console code to see how the website does in Google and send it the sitemap.' });
  if (!settings.shareImage) issues.push({ level: 'warning', area: 'general', text: 'Add a share picture · links shared on WhatsApp and Facebook show it when a page has no photo.' });
  if (!settings.analyticsId) issues.push({ level: 'warning', area: 'general', text: 'Add a Google Analytics ID to count visitors.' });

  const titles = new Map<string, string[]>();
  for (const p of SEO_PAGES) {
    const meta = pages[p.key];
    const h = seoHead(p.path, { config });
    if (meta.noindex && p.key !== 'search') issues.push({ level: 'warning', area: 'pages', text: `${p.label} is kept out of Google.` });
    if (h.title.length > SEO_LIMITS.titleMax) issues.push({ level: 'warning', area: 'pages', text: `${p.label}: the title is ${h.title.length} letters with the site name · Google cuts it after about ${SEO_LIMITS.title}.` });
    if (meta.description.length > SEO_LIMITS.description) issues.push({ level: 'warning', area: 'pages', text: `${p.label}: the description is ${meta.description.length} letters · Google shows about ${SEO_LIMITS.description}.` });
    if (!meta.title && !meta.description && p.key !== 'search') issues.push({ level: 'ok', area: 'pages', text: `${p.label} uses the built-in text (“${SEO_PAGE_DEFAULTS[p.key].title}”).` });
    titles.set(h.title, [...(titles.get(h.title) ?? []), p.label]);
  }
  for (const [title, labels] of titles) if (labels.length > 1) issues.push({ level: 'warning', area: 'pages', text: `${labels.join(' and ')} have the same title (“${title}”) · give each page its own.` });

  const [noPhoto, noAbout, dressNoPhoto, dressNoText, longBoutique, longDress, redirects] = await Promise.all([
    prisma.boutique.count({ where: { ...LIVE, seoNoindex: false, OR: [{ image: null }, { NOT: { image: { startsWith: 'http' } } }] } }),
    prisma.boutique.count({ where: { ...LIVE, seoNoindex: false, seoDescription: null, about: null, tagline: null } }),
    prisma.dress.findMany({ where: { ...IN_SHOP, seoNoindex: false }, select: { photos: true } }),
    prisma.dress.count({ where: { ...IN_SHOP, seoNoindex: false, seoDescription: null, description: '' } }),
    prisma.boutique.findMany({ where: { OR: [{ seoTitle: { not: null } }, { seoDescription: { not: null } }] }, select: { seoTitle: true, seoDescription: true } }),
    prisma.dress.findMany({ where: { OR: [{ seoTitle: { not: null } }, { seoDescription: { not: null } }] }, select: { seoTitle: true, seoDescription: true } }),
    prisma.seoRedirect.findMany({ select: { fromPath: true, toPath: true } }),
  ]);
  const withoutUrl = dressNoPhoto.filter(d => {
    const first = (Array.isArray(d.photos) ? d.photos[0] : null) as { url?: string } | null;
    return !first?.url || !/^https?:\/\//.test(first.url);
  }).length;
  const plural = (n: number, one: string, many: string) => `${n} ${n === 1 ? one : many}`;
  if (noPhoto) issues.push({ level: 'warning', area: 'boutiques', text: `${plural(noPhoto, 'boutique has', 'boutiques have')} no uploaded cover photo · their shared links show the share picture instead.` });
  if (noAbout) issues.push({ level: 'warning', area: 'boutiques', text: `${plural(noAbout, 'boutique has', 'boutiques have')} no tagline or “about” · Google gets only a short built-in description.` });
  if (withoutUrl) issues.push({ level: 'warning', area: 'dresses', text: `${plural(withoutUrl, 'dress has', 'dresses have')} no uploaded photo · Google Shopping needs one.` });
  if (dressNoText) issues.push({ level: 'warning', area: 'dresses', text: `${plural(dressNoText, 'dress has', 'dresses have')} no description.` });
  const tooLong = (rows: { seoTitle: string | null; seoDescription: string | null }[]) =>
    rows.filter(r => (r.seoTitle?.length ?? 0) + settings.titleSeparator.length + settings.siteName.length > SEO_LIMITS.titleMax || (r.seoDescription?.length ?? 0) > SEO_LIMITS.description).length;
  const lb = tooLong(longBoutique);
  const ld = tooLong(longDress);
  if (lb) issues.push({ level: 'warning', area: 'boutiques', text: `${plural(lb, 'boutique’s', 'boutiques’')} Google text is longer than Google shows.` });
  if (ld) issues.push({ level: 'warning', area: 'dresses', text: `${plural(ld, 'dress’s', 'dresses’')} Google text is longer than Google shows.` });

  const pagePaths = new Set<string>(SEO_PAGES.map(p => p.path));
  for (const r of redirects) {
    if (pagePaths.has(r.fromPath)) issues.push({ level: 'warning', area: 'redirects', text: `${r.fromPath} is one of the website’s own pages · the redirect hides it.` });
    if (r.toPath.startsWith('/') && normalisePath(r.toPath) === r.fromPath) issues.push({ level: 'error', area: 'redirects', text: `${r.fromPath} sends people to itself.` });
  }
  const order = { error: 0, warning: 1, ok: 2 } as const;
  issues.sort((a, b) => order[a.level] - order[b.level]);
  ok(res, {
    issues,
    errors: issues.filter(i => i.level === 'error').length,
    warnings: issues.filter(i => i.level === 'warning').length,
    sitemapUrl: settings.siteUrl ? `${settings.siteUrl}/sitemap.xml` : null,
    robotsUrl: settings.siteUrl ? `${settings.siteUrl}/robots.txt` : null,
  });
});
