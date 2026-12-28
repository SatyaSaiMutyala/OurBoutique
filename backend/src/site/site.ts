import { readFileSync } from 'node:fs';
import { join, resolve } from 'node:path';
import express, { type Request, type Response } from 'express';
import {
  ALL_DRESSES,
  SEO_PAGES,
  escapeHtml,
  headTagsHtml,
  jsonForScript,
  robotsTxt,
  seoHead,
  seoRouteOf,
  sitemapXml,
  type SeoContext,
  type SitemapUrl,
} from '../contract/index.js';
import { prisma } from '../db/prisma.js';
import { errorFields, logLine } from '../lib/log.js';
import { LIVE } from '../modules/boutiques/boutiques.service.js';
import { IN_SHOP } from '../modules/dresses/dresses.service.js';
import { forgetContent } from '../services/content.js';
import { forgetSeo, redirectFor, seoBoutique, seoCategories, seoConfig, seoDress } from '../services/seo.js';
import { forgetSettings } from '../services/settings.js';

/**
 * The website server: sends the built website (web/dist) with each page's <head> already filled in —
 * title, description, Google's rich data and the preview WhatsApp / Facebook show for a shared link —
 * plus /robots.txt, /sitemap.xml and the admin's redirects (admin → SEO).
 *
 * Bots that don't run JavaScript read the right text; people get the same page and the website takes
 * over from there. Nothing runs on a timer: what it reads is kept for a minute after a visit asks for it.
 */

/** Matches render.yaml's headers for the static site (Phase 10), with Google Maps and Analytics allowed. */
export const SITE_CSP = [
  "default-src 'self'",
  "script-src 'self' https://checkout.razorpay.com https://*.razorpay.com https://maps.googleapis.com https://maps.gstatic.com https://www.googletagmanager.com",
  "style-src 'self' 'unsafe-inline' https://fonts.googleapis.com",
  "img-src 'self' data: blob: https:",
  "font-src 'self' data: https://fonts.gstatic.com",
  "connect-src 'self' https: wss:",
  "worker-src 'self' blob:",
  'frame-src https://api.razorpay.com https://checkout.razorpay.com https://*.razorpay.com',
  "object-src 'none'",
  "base-uri 'self'",
  "form-action 'self'",
  "frame-ancestors 'none'",
  'upgrade-insecure-requests',
].join('; ');

function securityHeaders(res: Response) {
  res.setHeader('X-Content-Type-Options', 'nosniff');
  res.setHeader('X-Frame-Options', 'DENY');
  res.setHeader('Referrer-Policy', 'strict-origin-when-cross-origin');
  res.setHeader('Content-Security-Policy', SITE_CSP);
  res.setHeader('Strict-Transport-Security', 'max-age=31536000; includeSubDomains');
  res.setHeader('Permissions-Policy', 'camera=(), microphone=(), geolocation=(self), payment=(self "https://checkout.razorpay.com")');
}

/** Kept for a minute after a visit asked for it (no timer: an old entry is replaced on the next ask). */
class ShortCache<T> {
  private readonly items = new Map<string, { at: number; value: T }>();
  constructor(
    private readonly ttlMs: number,
    private readonly max: number,
  ) {}
  async get(key: string, load: () => Promise<T>): Promise<T> {
    const hit = this.items.get(key);
    if (hit && Date.now() - hit.at < this.ttlMs) return hit.value;
    const value = await load();
    if (this.items.size >= this.max) this.items.delete(this.items.keys().next().value as string);
    this.items.set(key, { at: Date.now(), value });
    return value;
  }
  clear() {
    this.items.clear();
  }
}

/** The built page split where the per-page parts go. */
export type PageTemplate = { beforeHead: string; afterHead: string; beforeRoot: string; afterRoot: string };

/** Cuts the built index.html: its own <title> and description come out (each page gets its own). */
export function pageTemplate(html: string): PageTemplate {
  const cleaned = html
    .replace(/<title>[\s\S]*?<\/title>\s*/i, '')
    .replace(/<meta\s+name="description"[\s\S]*?\/?>\s*/i, '')
    .replace(/<meta\s+name="robots"[\s\S]*?\/?>\s*/i, '');
  const headEnd = cleaned.search(/<\/head>/i);
  const root = /<div id="root"><\/div>/i.exec(cleaned);
  if (headEnd < 0 || !root) throw new Error('The website build has no </head> or <div id="root"></div> — is SITE_DIST_DIR the built web/dist?');
  return {
    beforeHead: cleaned.slice(0, headEnd),
    afterHead: cleaned.slice(headEnd, root.index),
    beforeRoot: '<div id="root">',
    afterRoot: cleaned.slice(root.index + root[0].length - '</div>'.length),
  };
}

type Link = { href: string; text: string };

/** What a bot reads in the page before the website starts (React replaces it). */
function fallbackBody(heading: string, description: string, links: Link[]) {
  const nav = SEO_PAGES.map(p => `<a href="${p.path}">${escapeHtml(p.label)}</a>`).join(' · ');
  const list = links.length ? `<ul>${links.map(l => `<li><a href="${escapeHtml(l.href)}">${escapeHtml(l.text)}</a></li>`).join('')}</ul>` : '';
  return `<main data-seo="fallback"><h1>${escapeHtml(heading)}</h1><p>${escapeHtml(description)}</p>${list}<nav>${nav}</nav></main>`;
}

export type SiteOptions = { distDir: string; cacheMs?: number };

export function createSiteApp({ distDir, cacheMs = 60_000 }: SiteOptions) {
  const dist = resolve(distDir);
  const template = pageTemplate(readFileSync(join(dist, 'index.html'), 'utf8'));
  const pages = new ShortCache<{ ctx: SeoContext; links: Link[] }>(cacheMs, 500);
  const files = new ShortCache<string>(cacheMs * 5, 4);

  const app = express();
  app.disable('x-powered-by');
  app.set('trust proxy', 1);
  // The admin saves in the API process: this one reads the settings again at most once a minute (on a visit, never on a timer).
  let freshAt = Date.now();
  app.use((_req, res, next) => {
    securityHeaders(res);
    if (Date.now() - freshAt >= cacheMs) {
      forgetSeo();
      forgetSettings();
      forgetContent();
      freshAt = Date.now();
    }
    next();
  });

  app.get('/robots.txt', async (_req, res, next) => {
    try {
      const { settings } = await seoConfig();
      res.type('text/plain').setHeader('Cache-Control', 'public, max-age=300');
      res.send(robotsTxt(settings));
    } catch (err) {
      next(err);
    }
  });

  app.get('/sitemap.xml', async (_req, res, next) => {
    try {
      const config = await seoConfig();
      const base = config.settings.siteUrl;
      if (!base || !config.settings.allowIndexing) {
        res.status(404).type('text/plain').send(base ? 'The website is hidden from search engines (admin → SEO → Show in Google).' : 'Add the website address in admin → SEO first.');
        return;
      }
      const xml = await files.get(`sitemap:${base}`, async () => {
        const [boutiques, dresses, categories] = await Promise.all([
          prisma.boutique.findMany({ where: { ...LIVE, seoNoindex: false }, select: { id: true, updatedAt: true }, orderBy: { name: 'asc' }, take: 20_000 }),
          prisma.dress.findMany({ where: { ...IN_SHOP, seoNoindex: false }, select: { id: true, updatedAt: true }, orderBy: { createdAt: 'desc' }, take: 25_000 }),
          seoCategories(),
        ]);
        const urls: SitemapUrl[] = [
          ...SEO_PAGES.filter(p => !config.pages[p.key].noindex).map(p => ({ path: p.path, priority: p.path === '/' ? 1 : 0.8 })),
          ...[ALL_DRESSES, ...categories].map(c => ({ path: `/shop/category/${encodeURIComponent(c.id)}`, priority: 0.7 })),
          ...boutiques.map(b => ({ path: `/boutiques/${encodeURIComponent(b.id)}`, lastmod: b.updatedAt.toISOString(), priority: 0.9 })),
          ...dresses.map(d => ({ path: `/shop/product/${encodeURIComponent(d.id)}`, lastmod: d.updatedAt.toISOString(), priority: 0.6 })),
        ];
        return sitemapXml(base, urls);
      });
      res.type('application/xml').setHeader('Cache-Control', 'public, max-age=300');
      res.send(xml);
    } catch (err) {
      next(err);
    }
  });

  // The admin's redirects: old addresses (a renamed boutique, an old site's pages) go on to the new ones.
  app.use(async (req, res, next) => {
    if ((req.method !== 'GET' && req.method !== 'HEAD') || req.path.startsWith('/assets/')) return next();
    try {
      const hit = await redirectFor(req.path);
      if (!hit) return next();
      const query = req.originalUrl.includes('?') ? req.originalUrl.slice(req.originalUrl.indexOf('?')) : '';
      const to = hit.to.includes('?') || !query ? hit.to : `${hit.to}${query}`;
      prisma.seoRedirect.update({ where: { id: hit.id }, data: { hits: { increment: 1 } } }).catch(() => undefined);
      res.setHeader('Cache-Control', 'no-cache');
      res.redirect(hit.permanent ? 301 : 302, to);
    } catch (err) {
      next(err);
    }
  });

  // The raw page file is the home page (one address for Google).
  app.get('/index.html', (_req, res) => res.redirect(301, '/'));

  // Built files: hashed assets never change; the rest (favicon…) for an hour.
  app.use('/assets', express.static(join(dist, 'assets'), { index: false, immutable: true, maxAge: '365d', fallthrough: false }));
  app.use(express.static(dist, { index: false, maxAge: '1h' }));

  // Every page: the website with its own <head>.
  app.get(/.*/, async (req, res, next) => {
    try {
      const path = req.path;
      const config = await seoConfig();
      const route = seoRouteOf(path);
      const { ctx, links } = await pages.get(path, async () => {
        const base: SeoContext = { config };
        if (route.kind === 'boutique') {
          const boutique = await seoBoutique(route.id);
          const dresses = boutique ? await prisma.dress.findMany({ where: { ...IN_SHOP, boutiqueId: boutique.id }, select: { id: true, name: true }, take: 24, orderBy: { createdAt: 'desc' } }) : [];
          return { ctx: { ...base, boutique }, links: dresses.map(d => ({ href: `/shop/product/${encodeURIComponent(d.id)}`, text: d.name })) };
        }
        if (route.kind === 'dress') {
          const dress = await seoDress(route.id);
          return { ctx: { ...base, dress }, links: dress ? [{ href: `/boutiques/${encodeURIComponent(dress.boutique.id)}`, text: dress.boutique.name }] : [] };
        }
        if (route.kind === 'category') {
          const categories = await seoCategories();
          const category = categories.find(c => c.id === route.id) ?? null;
          const known = !!category || route.id === ALL_DRESSES.id;
          const dresses = known
            ? await prisma.dress.findMany({ where: { ...IN_SHOP, ...(category ? { categoryId: category.id } : {}) }, select: { id: true, name: true }, take: 48, orderBy: { createdAt: 'desc' } })
            : [];
          return { ctx: { ...base, category }, links: dresses.map(d => ({ href: `/shop/product/${encodeURIComponent(d.id)}`, text: d.name })) };
        }
        if (route.kind === 'page' && (route.key === 'home' || route.key === 'boutiques' || route.key === 'tailoring')) {
          const boutiques = await prisma.boutique.findMany({ where: { ...LIVE, seoNoindex: false }, select: { id: true, name: true, area: true }, orderBy: { rating: 'desc' }, take: 48 });
          return { ctx: base, links: boutiques.map(b => ({ href: `/boutiques/${encodeURIComponent(b.id)}`, text: `${b.name}${b.area ? ` · ${b.area}` : ''}` })) };
        }
        if (route.kind === 'page' && (route.key === 'shop' || route.key === 'festive')) {
          const categories = await seoCategories();
          return { ctx: base, links: categories.map(c => ({ href: `/shop/category/${encodeURIComponent(c.id)}`, text: c.name })) };
        }
        return { ctx: base, links: [] };
      });
      // The SEO settings themselves are always the latest (they're kept in memory and dropped on save).
      const head = seoHead(path, { ...ctx, config });
      const html =
        template.beforeHead +
        `  ${headTagsHtml(head, config.settings)}\n    <script type="application/json" id="seo-config" data-path="${escapeHtml(path)}">${jsonForScript(config)}</script>\n  ` +
        template.afterHead +
        template.beforeRoot +
        fallbackBody(head.heading, head.description, links) +
        template.afterRoot;
      res.status(head.notFound ? 404 : 200);
      res.setHeader('Cache-Control', 'no-cache');
      if (head.robots !== 'index,follow') res.setHeader('X-Robots-Tag', head.robots.replace(',', ', '));
      res.type('html').send(html);
    } catch (err) {
      next(err);
    }
  });

  // The database is down: the website still opens (with its built-in head) instead of a blank error.
  app.use((err: unknown, req: Request, res: Response, _next: express.NextFunction) => {
    if (res.headersSent) return;
    // A built file that isn't there (an old /assets/… after a new build): a plain 404, not the page.
    const status = (err as { status?: number; statusCode?: number }).status ?? (err as { statusCode?: number }).statusCode;
    if (status && status < 500) {
      res.status(status).type('text/plain').send('Not found');
      return;
    }
    logLine('error', 'site_error', { path: req.path, ...errorFields(err) });
    if (req.path === '/robots.txt' || req.path === '/sitemap.xml') {
      res.status(503).type('text/plain').send('Please try again in a minute.');
      return;
    }
    try {
      res.status(200).setHeader('Cache-Control', 'no-cache');
      res.type('html').send(readFileSync(join(dist, 'index.html'), 'utf8'));
    } catch {
      res.status(503).type('text/plain').send('Please try again in a minute.');
    }
  });

  return { app, clearCache: () => (pages.clear(), files.clear()) };
}
