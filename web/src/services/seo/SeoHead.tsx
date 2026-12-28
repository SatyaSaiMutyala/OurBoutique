import { useEffect, useRef } from 'react';
import { useLocation } from 'react-router-dom';
import { SEO_CONFIG, seoHead, seoRouteOf, setSeoConfig, type SeoConfig, type SeoContext, type SeoHead as Head } from '../../contract';
import { findBoutique } from '../../data/boutiques';
import { findProduct, findShopCategory } from '../../data/shop';
import { useConfigVersion } from '../config/liveConfig';
import { trackPageView } from './analytics';
import { writeHead } from './writeHead';

/**
 * The page the website server already filled in (its <head> is exact, with the admin's own text):
 * left as it is. The website server also sends the SEO settings, so they're known before /api/config.
 */
const served = typeof document === 'undefined' ? null : document.getElementById('seo-config');
const servedPath = served?.dataset.path ?? null;
if (served?.textContent) {
  try {
    setSeoConfig(JSON.parse(served.textContent) as SeoConfig);
  } catch {
    // A broken copy: /api/config brings the settings a moment later.
  }
}

/** A picture a shared link can show: an uploaded photo, or one of the website's own built files. */
const pictureOf = (src: string | undefined | null) => (src && (/^https?:\/\//.test(src) || src.startsWith('/')) ? src : null);

/** What this website knows about the page (the boutiques and dresses it loaded). */
function contextFor(pathname: string, config: SeoConfig): SeoContext | null {
  const route = seoRouteOf(pathname);
  const ctx: SeoContext = { config };
  if (route.kind === 'boutique') {
    const b = findBoutique(route.id);
    if (!b) return null;
    ctx.boutique = {
      id: b.id,
      name: b.name,
      tagline: null,
      about: null,
      address: b.address,
      area: b.area,
      city: '',
      pincode: null,
      latitude: null,
      longitude: null,
      image: pictureOf(b.image),
      rating: b.rating,
      reviewsCount: b.reviewsCount,
      opensAt: '',
      closesAt: '',
      closedOn: [],
      tags: b.tags,
      seo: { seoTitle: null, seoDescription: null, noindex: false },
    };
  } else if (route.kind === 'dress') {
    const p = findProduct(route.id);
    if (!p) return null;
    const category = findShopCategory(p.categoryId);
    ctx.dress = {
      id: p.id,
      name: p.name,
      description: p.description,
      fabric: p.fabric,
      price: p.price,
      mrp: p.mrp,
      image: pictureOf(p.image),
      rating: p.rating,
      reviewsCount: p.reviews,
      inStock: p.stock > 0,
      boutique: { id: p.boutiqueId, name: findBoutique(p.boutiqueId)?.name ?? '' },
      category: category ? { id: category.id, name: category.name } : null,
      seo: { seoTitle: null, seoDescription: null, noindex: false },
    };
  } else if (route.kind === 'category') {
    const c = findShopCategory(route.id);
    ctx.category = c ? { id: c.id, name: c.name, image: pictureOf(c.image) } : null;
  }
  return ctx;
}

/**
 * Keeps the browser's <head> right as she moves between pages: title, description, robots, the link
 * preview and Google's rich data (shared/contract/seo.ts). With Google Analytics on, one page view per
 * page. Renders nothing.
 */
export function SeoHead() {
  const { pathname } = useLocation();
  const version = useConfigVersion();
  const touched = useRef(false);
  const tracked = useRef('');

  useEffect(() => {
    const config: SeoConfig = { settings: SEO_CONFIG.settings, pages: SEO_CONFIG.pages };
    if (!touched.current && pathname === servedPath) {
      // The server's head is exact for this page: keep it.
    } else {
      touched.current = true;
      const ctx = contextFor(pathname, config);
      const head: Head = ctx
        ? seoHead(pathname, ctx)
        : { title: config.settings.siteName, description: config.settings.defaultDescription, canonical: '', robots: 'index,follow', image: config.settings.shareImage, ogType: 'website', jsonLd: [], heading: config.settings.siteName, notFound: false };
      writeHead(head, config.settings);
    }
    if (tracked.current !== pathname) {
      tracked.current = pathname;
      trackPageView(config.settings.analyticsId, pathname, document.title);
    }
  }, [pathname, version]);

  return null;
}
