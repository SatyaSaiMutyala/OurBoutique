/* GENERATED from shared/contract — do not edit here. Run `node scripts/sync-contract.mjs`. */
/**
 * SEO for the website: what Google, WhatsApp, Facebook and the browser tab show for each page.
 *
 * The admin sets it (Admin → SEO): the site's name and default text, each page's title and
 * description, per-boutique and per-dress text, Google tools, redirects. Every page also has sensible
 * text without anything set (built from the boutique, the dress, the category).
 *
 * One builder (`seoHead`) for everyone: the website server writes its answer into the HTML before
 * sending it (bots that don't run JavaScript — WhatsApp, Facebook — see the right preview), and the
 * website keeps the browser's <head> the same while she moves between pages.
 */

/* ─── What the admin sets ─── */

export type SeoSettings = {
  /** "My Style Boutique" — the end of every title and the site's name in Google. */
  siteName: string;
  /** Between a page's title and the site name: " · ". */
  titleSeparator: string;
  /** Used where a page has no description of its own (150–160 letters reads best). */
  defaultDescription: string;
  /** The picture shared links show when the page has none (1200 × 630 reads best). */
  shareImage: string;
  /** The website's address, no trailing slash ("https://www.mystyleboutique.in"): links in the sitemap and previews. */
  siteUrl: string;
  /** Off: the whole site asks search engines not to list it (a test site). */
  allowIndexing: boolean;
  /** Google Search Console → HTML tag → the `content` value. */
  googleVerification: string;
  /** Bing Webmaster Tools → the `content` value of msvalidate.01. */
  bingVerification: string;
  /** Google Analytics 4: "G-XXXXXXXXXX" (empty: no analytics). */
  analyticsId: string;
  /** Extra lines for robots.txt (e.g. "Disallow: /festive"). */
  robotsExtra: string;
};

/** The pages anyone can open (the rest — her account, orders, cart — are never listed). */
export const SEO_PAGES = [
  { key: 'home', path: '/', label: 'Home' },
  { key: 'boutiques', path: '/boutiques', label: 'Boutiques near you' },
  { key: 'tailoring', path: '/tailoring', label: 'Book a tailor' },
  { key: 'shop', path: '/shop', label: 'Shop dresses' },
  { key: 'festive', path: '/festive', label: 'Festive offers' },
  { key: 'search', path: '/search', label: 'Search' },
] as const;
export type SeoPageKey = (typeof SEO_PAGES)[number]['key'];

/** A page's own text (empty = the built-in text). */
export type SeoPageMeta = { title: string; description: string; image: string; noindex: boolean };

/** What the admin set for one boutique or dress (empty = built from its details). */
export type SeoOverride = { seoTitle: string | null; seoDescription: string | null; noindex: boolean };

export type SeoRedirect = { id: string; from: string; to: string; permanent: boolean; hits: number; createdAt: string };

/** GET /api/seo (the website) and the admin's SEO page. */
export type SeoConfig = { settings: SeoSettings; pages: Record<SeoPageKey, SeoPageMeta> };

/** Google shows about this much; the admin panel counts against it. */
export const SEO_LIMITS = { title: 60, titleMax: 70, description: 160, descriptionMax: 300, robotsExtra: 2000, redirects: 500 } as const;

export const DEFAULT_SEO_SETTINGS: SeoSettings = {
  siteName: 'My Style Boutique',
  titleSeparator: ' · ',
  defaultDescription: 'Verified neighbourhood tailors who come home, measure you, stitch with care and deliver to your door. Book free — pay after measurements.',
  shareImage: '',
  siteUrl: '',
  allowIndexing: true,
  googleVerification: '',
  bingVerification: '',
  analyticsId: '',
  robotsExtra: '',
};

/** The built-in text of each page (what shows until the admin writes their own). */
export const SEO_PAGE_DEFAULTS: Record<SeoPageKey, { title: string; description: string }> = {
  home: { title: 'Tailors at your doorstep', description: DEFAULT_SEO_SETTINGS.defaultDescription },
  boutiques: { title: 'Boutiques and tailors near you', description: 'Compare verified boutiques near you: prices, ratings, photos of their work and home visits. Book a home visit for measurements.' },
  tailoring: { title: 'Book a tailor for blouses, kurtis and lehengas', description: 'Pick a style, choose a boutique and book a home visit. The tailor measures you at home; pay only after measurements.' },
  shop: { title: 'Shop ready-made dresses from local boutiques', description: 'Kurtis, salwar suits, lehengas and gowns from boutiques near you, delivered to your door.' },
  festive: { title: 'Festive offers on stitching and dresses', description: 'This season’s offers from boutiques near you: blouses, lehengas and festive wear.' },
  search: { title: 'Search boutiques and dresses', description: 'Find boutiques, styles and dresses near you.' },
};

/** The website's SEO as the admin last saved it (GET /api/config → seo); the defaults until then. */
export const SEO_CONFIG: SeoConfig = { settings: { ...DEFAULT_SEO_SETTINGS }, pages: {} as Record<SeoPageKey, SeoPageMeta> };
export function setSeoConfig(config: SeoConfig) {
  Object.assign(SEO_CONFIG.settings, config.settings);
  SEO_CONFIG.pages = { ...defaultSeoPages(), ...config.pages };
}

export const emptySeoPage = (): SeoPageMeta => ({ title: '', description: '', image: '', noindex: false });
export const defaultSeoPages = (): Record<SeoPageKey, SeoPageMeta> =>
  Object.fromEntries(SEO_PAGES.map(p => [p.key, { ...emptySeoPage(), noindex: p.key === 'search' }])) as Record<SeoPageKey, SeoPageMeta>;
SEO_CONFIG.pages = defaultSeoPages();

/** Her own pages (account, orders, cart…): never listed, whatever is set. */
export const PRIVATE_PREFIXES = ['/book', '/orders', '/track', '/account', '/login', '/logout', '/cart', '/checkout', '/shop/orders', '/saved', '/notifications'] as const;
export const isPrivatePath = (path: string) => PRIVATE_PREFIXES.some(p => path === p || path.startsWith(`${p}/`));

/** "G-ABC123XYZ" */
export const ANALYTICS_ID_PATTERN = /^G-[A-Z0-9]{4,12}$/;
/** Search Console / Bing codes: letters, digits, - and _ . */
export const VERIFICATION_PATTERN = /^[A-Za-z0-9_-]{8,100}$/;
/** A redirect's old address: a path on this site ("/old-page", no query). */
export const REDIRECT_FROM_PATTERN = /^\/[A-Za-z0-9\-._~/%]*$/;

/** "/Boutiques/Sri-Vani/" → "/boutiques/sri-vani" (how redirects are matched). */
export function normalisePath(path: string): string {
  const p = (path.split(/[?#]/)[0] ?? '/').toLowerCase().replace(/\/{2,}/g, '/');
  return p.length > 1 ? p.replace(/\/$/, '') : '/';
}

/* ─── What a page is about (the website server reads it from the database, the site from its store) ─── */

export type SeoBoutique = {
  id: string;
  name: string;
  tagline: string | null;
  about: string | null;
  address: string;
  area: string;
  city: string;
  pincode: string | null;
  latitude: number | null;
  longitude: number | null;
  /** A full URL (null: none, or a picture bundled in the apps). */
  image: string | null;
  rating: number;
  reviewsCount: number;
  opensAt: string;
  closesAt: string;
  closedOn: string[];
  tags: string[];
  seo: SeoOverride;
};

export type SeoDress = {
  id: string;
  name: string;
  description: string;
  fabric: string;
  /** What she pays (₹). */
  price: number;
  mrp: number;
  image: string | null;
  rating: number;
  reviewsCount: number;
  inStock: boolean;
  boutique: { id: string; name: string };
  category: { id: string; name: string } | null;
  seo: SeoOverride;
};

export type SeoCategory = { id: string; name: string; image: string | null };
/** /shop/category/all: every dress. */
export const ALL_DRESSES: SeoCategory = { id: 'all', name: 'All dresses', image: null };

export type SeoContext = {
  config: SeoConfig;
  boutique?: SeoBoutique | null;
  dress?: SeoDress | null;
  category?: SeoCategory | null;
};

export type SeoHead = {
  /** The whole <title> ("Sri Vani Boutique · Jubilee Hills · My Style Boutique"). */
  title: string;
  description: string;
  /** The page's one address (no ?tab=…) — empty without a site URL. */
  canonical: string;
  robots: 'index,follow' | 'noindex,follow' | 'noindex,nofollow';
  image: string;
  ogType: 'website' | 'product' | 'business.business';
  /** schema.org objects (Google's rich results). */
  jsonLd: Record<string, unknown>[];
  /** What a bot that can't run JavaScript reads in the page. */
  heading: string;
  /** This page doesn't exist (a boutique that's gone): the server answers 404. */
  notFound: boolean;
};

/* ─── The builder ─── */

const clip = (s: string, n: number) => {
  const t = s.replace(/\s+/g, ' ').trim();
  if (t.length <= n) return t;
  const cut = t.slice(0, n - 1);
  const space = cut.lastIndexOf(' ');
  return `${(space > n * 0.6 ? cut.slice(0, space) : cut).replace(/[\s,.;:–—-]+$/, '')}…`;
};
const pick = (...xs: (string | null | undefined)[]) => xs.map(x => (x ?? '').trim()).find(x => x.length > 0) ?? '';
const absolute = (base: string, url: string) => (!url ? '' : /^https?:\/\//i.test(url) ? url : base ? `${base}${url.startsWith('/') ? '' : '/'}${url}` : '');

const DAY_OF: Record<string, string> = { Mon: 'Monday', Tue: 'Tuesday', Wed: 'Wednesday', Thu: 'Thursday', Fri: 'Friday', Sat: 'Saturday', Sun: 'Sunday' };
/** "8:00 PM" → "20:00" */
function hhmm(t: string): string | null {
  const m = /^(\d{1,2}):(\d{2})\s*(AM|PM)$/i.exec(t.trim());
  if (!m) return null;
  let h = Number(m[1]) % 12;
  if (m[3]!.toUpperCase() === 'PM') h += 12;
  return `${String(h).padStart(2, '0')}:${m[2]}`;
}

/** Which page this is ("/boutiques/sri-vani?tab=photos" → boutique sri-vani). */
export type SeoRoute =
  | { kind: 'page'; key: SeoPageKey }
  | { kind: 'boutique'; id: string }
  | { kind: 'dress'; id: string }
  | { kind: 'category'; id: string }
  | { kind: 'private' }
  | { kind: 'unknown' };

export function seoRouteOf(rawPath: string): SeoRoute {
  const path = rawPath.split(/[?#]/)[0] || '/';
  if (isPrivatePath(path)) return { kind: 'private' };
  const page = SEO_PAGES.find(p => p.path === path || (p.path !== '/' && path === `${p.path}/`));
  if (page) return { kind: 'page', key: page.key };
  let m = /^\/boutiques\/([^/]+)\/?$/.exec(path);
  if (m) return { kind: 'boutique', id: decodeURIComponent(m[1]!) };
  m = /^\/shop\/product\/([^/]+)\/?$/.exec(path);
  if (m) return { kind: 'dress', id: decodeURIComponent(m[1]!) };
  m = /^\/shop\/category\/([^/]+)\/?$/.exec(path);
  if (m) return { kind: 'category', id: decodeURIComponent(m[1]!) };
  return { kind: 'unknown' };
}

/** Everything a page's <head> needs, from where she is and what the page is about. */
export function seoHead(rawPath: string, ctx: SeoContext): SeoHead {
  const { settings, pages } = ctx.config;
  const base = settings.siteUrl.replace(/\/+$/, '');
  const path = rawPath.split(/[?#]/)[0] || '/';
  const route = seoRouteOf(path);
  const full = (t: string) => (t ? `${t}${settings.titleSeparator}${settings.siteName}` : settings.siteName);
  const org = { '@type': 'Organization', name: settings.siteName, ...(base ? { url: `${base}/` } : {}), ...(settings.shareImage ? { logo: absolute(base, settings.shareImage) } : {}) };
  const crumbs = (items: { name: string; path: string }[]) =>
    base
      ? {
          '@context': 'https://schema.org',
          '@type': 'BreadcrumbList',
          itemListElement: items.map((it, i) => ({ '@type': 'ListItem', position: i + 1, name: it.name, item: `${base}${it.path}` })),
        }
      : null;
  const robotsFor = (noindex: boolean) => (!settings.allowIndexing || noindex ? 'noindex,follow' : 'index,follow') as SeoHead['robots'];
  const head = (h: Omit<SeoHead, 'canonical' | 'robots' | 'notFound'> & { noindex?: boolean; canonicalPath?: string; notFound?: boolean }): SeoHead => ({
    title: h.title,
    description: clip(h.description || settings.defaultDescription, SEO_LIMITS.descriptionMax),
    canonical: base && h.canonicalPath !== undefined ? `${base}${h.canonicalPath}` : '',
    robots: robotsFor(!!h.noindex || !!h.notFound),
    image: absolute(base, h.image || settings.shareImage),
    ogType: h.ogType,
    jsonLd: h.jsonLd.filter(Boolean),
    heading: h.heading,
    notFound: !!h.notFound,
  });

  if (route.kind === 'private') {
    return { ...head({ title: settings.siteName, description: settings.defaultDescription, image: '', ogType: 'website', jsonLd: [], heading: settings.siteName }), robots: 'noindex,nofollow', canonical: '' };
  }

  if (route.kind === 'page') {
    const own = pages[route.key] ?? emptySeoPage();
    const d = SEO_PAGE_DEFAULTS[route.key];
    const title = pick(own.title, d.title);
    const page = SEO_PAGES.find(p => p.key === route.key)!;
    const ld: Record<string, unknown>[] = [];
    if (route.key === 'home') {
      ld.push({ '@context': 'https://schema.org', ...org });
      if (base) {
        ld.push({
          '@context': 'https://schema.org',
          '@type': 'WebSite',
          name: settings.siteName,
          url: `${base}/`,
          potentialAction: { '@type': 'SearchAction', target: `${base}/search?q={search_term_string}`, 'query-input': 'required name=search_term_string' },
        });
      }
    }
    return head({ title: full(title), description: pick(own.description, route.key === 'home' ? settings.defaultDescription : d.description), image: own.image, ogType: 'website', jsonLd: ld, heading: title, noindex: own.noindex, canonicalPath: page.path });
  }

  if (route.kind === 'boutique') {
    const b = ctx.boutique;
    if (!b) return head({ title: full('Boutique not found'), description: settings.defaultDescription, image: '', ogType: 'website', jsonLd: [], heading: 'Boutique not found', notFound: true });
    const where = [b.area, b.city].filter(Boolean).join(', ');
    const title = pick(b.seo.seoTitle, `${b.name}${b.area ? ` · ${b.area}` : ''} — tailor & boutique`);
    const speciality = b.tags.length ? `${b.tags.slice(0, 3).join(', ')}. ` : '';
    const rated = b.reviewsCount > 0 ? `Rated ${b.rating.toFixed(1)} by ${b.reviewsCount.toLocaleString('en-IN')} customers. ` : '';
    const description = pick(b.seo.seoDescription, clip(`${b.name}${where ? ` in ${where}` : ''}: ${pick(b.tagline, 'tailoring at your doorstep')}. ${speciality}${rated}Book online · the tailor measures you at home and you pay after measurements.`, SEO_LIMITS.description));
    const opens = hhmm(b.opensAt);
    const closes = hhmm(b.closesAt);
    const days = Object.keys(DAY_OF).filter(d => !b.closedOn.includes(d)).map(d => DAY_OF[d]);
    const business: Record<string, unknown> = {
      '@context': 'https://schema.org',
      '@type': 'ClothingStore',
      name: b.name,
      description: pick(b.about, b.tagline, description),
      ...(base ? { url: `${base}/boutiques/${encodeURIComponent(b.id)}`, '@id': `${base}/boutiques/${encodeURIComponent(b.id)}` } : {}),
      ...(b.image ? { image: absolute(base, b.image) } : {}),
      address: { '@type': 'PostalAddress', streetAddress: b.address, addressLocality: b.area, addressRegion: b.city, ...(b.pincode ? { postalCode: b.pincode } : {}), addressCountry: 'IN' },
      ...(b.latitude != null && b.longitude != null ? { geo: { '@type': 'GeoCoordinates', latitude: b.latitude, longitude: b.longitude } } : {}),
      ...(opens && closes && days.length ? { openingHoursSpecification: [{ '@type': 'OpeningHoursSpecification', dayOfWeek: days, opens, closes }] } : {}),
      ...(b.reviewsCount > 0 ? { aggregateRating: { '@type': 'AggregateRating', ratingValue: Number(b.rating.toFixed(1)), reviewCount: b.reviewsCount, bestRating: 5, worstRating: 1 } } : {}),
    };
    return head({
      title: full(title),
      description,
      image: b.image ?? '',
      ogType: 'business.business',
      jsonLd: [business, crumbs([{ name: 'Home', path: '/' }, { name: 'Boutiques', path: '/boutiques' }, { name: b.name, path: `/boutiques/${encodeURIComponent(b.id)}` }])].filter(Boolean) as Record<string, unknown>[],
      heading: b.name,
      noindex: b.seo.noindex,
      canonicalPath: `/boutiques/${encodeURIComponent(b.id)}`,
    });
  }

  if (route.kind === 'dress') {
    const d = ctx.dress;
    if (!d) return head({ title: full('Dress not found'), description: settings.defaultDescription, image: '', ogType: 'website', jsonLd: [], heading: 'Dress not found', notFound: true });
    const title = pick(d.seo.seoTitle, `${d.name} — ₹${d.price.toLocaleString('en-IN')} · ${d.boutique.name}`);
    const off = d.mrp > d.price ? ` (${Math.round(((d.mrp - d.price) / d.mrp) * 100)}% off)` : '';
    const description = pick(d.seo.seoDescription, clip(`${d.name}${d.fabric ? `, ${d.fabric}` : ''} from ${d.boutique.name} at ₹${d.price.toLocaleString('en-IN')}${off}. ${pick(d.description)}`, SEO_LIMITS.description));
    const url = base ? `${base}/shop/product/${encodeURIComponent(d.id)}` : undefined;
    const product: Record<string, unknown> = {
      '@context': 'https://schema.org',
      '@type': 'Product',
      name: d.name,
      description: pick(d.description, description),
      sku: d.id,
      ...(d.image ? { image: [absolute(base, d.image)] } : {}),
      brand: { '@type': 'Brand', name: d.boutique.name },
      ...(d.category ? { category: d.category.name } : {}),
      ...(d.fabric ? { material: d.fabric } : {}),
      offers: {
        '@type': 'Offer',
        price: d.price,
        priceCurrency: 'INR',
        availability: d.inStock ? 'https://schema.org/InStock' : 'https://schema.org/OutOfStock',
        itemCondition: 'https://schema.org/NewCondition',
        ...(url ? { url } : {}),
        seller: { '@type': 'Organization', name: d.boutique.name },
      },
      ...(d.reviewsCount > 0 ? { aggregateRating: { '@type': 'AggregateRating', ratingValue: Number(d.rating.toFixed(1)), reviewCount: d.reviewsCount, bestRating: 5, worstRating: 1 } } : {}),
    };
    const trail = [{ name: 'Home', path: '/' }, { name: 'Shop', path: '/shop' }];
    if (d.category) trail.push({ name: d.category.name, path: `/shop/category/${encodeURIComponent(d.category.id)}` });
    trail.push({ name: d.name, path: `/shop/product/${encodeURIComponent(d.id)}` });
    return head({ title: full(title), description, image: d.image ?? '', ogType: 'product', jsonLd: [product, crumbs(trail)].filter(Boolean) as Record<string, unknown>[], heading: d.name, noindex: d.seo.noindex, canonicalPath: `/shop/product/${encodeURIComponent(d.id)}` });
  }

  if (route.kind === 'category') {
    const c = ctx.category ?? (route.id === ALL_DRESSES.id ? ALL_DRESSES : null);
    if (!c) return head({ title: full('Category not found'), description: settings.defaultDescription, image: '', ogType: 'website', jsonLd: [], heading: 'Category not found', notFound: true });
    const title = `${c.name} — shop from local boutiques`;
    return head({
      title: full(title),
      description: `${c.name} from boutiques near you, delivered to your door. Compare prices, fabrics and sizes.`,
      image: c.image ?? '',
      ogType: 'website',
      jsonLd: [crumbs([{ name: 'Home', path: '/' }, { name: 'Shop', path: '/shop' }, { name: c.name, path: `/shop/category/${encodeURIComponent(c.id)}` }])].filter(Boolean) as Record<string, unknown>[],
      heading: c.name,
      canonicalPath: `/shop/category/${encodeURIComponent(c.id)}`,
    });
  }

  // A page we don't know: the site shows its own "not found".
  return head({ title: full('Page not found'), description: settings.defaultDescription, image: '', ogType: 'website', jsonLd: [], heading: 'Page not found', notFound: true });
}

/* ─── Writing it out (the website server) ─── */

export const escapeHtml = (s: string) => s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;').replace(/'/g, '&#39;');
/** JSON inside <script>: no "</script>" can end it early. */
export const jsonForScript = (v: unknown) => JSON.stringify(v).replace(/</g, '\\u003c').replace(/>/g, '\\u003e').replace(/&/g, '\\u0026').replace(/\u2028/g, '\\u2028').replace(/\u2029/g, '\\u2029');

/** The <head> tags for a page (title, description, robots, canonical, previews, rich data, site verification). */
export function headTagsHtml(h: SeoHead, settings: SeoSettings): string {
  const e = escapeHtml;
  const tags = [
    `<title>${e(h.title)}</title>`,
    `<meta name="description" content="${e(h.description)}" />`,
    `<meta name="robots" content="${h.robots}" />`,
    h.canonical ? `<link rel="canonical" href="${e(h.canonical)}" />` : '',
    `<meta property="og:site_name" content="${e(settings.siteName)}" />`,
    `<meta property="og:type" content="${h.ogType === 'business.business' ? 'business.business' : h.ogType}" />`,
    `<meta property="og:title" content="${e(h.title)}" />`,
    `<meta property="og:description" content="${e(h.description)}" />`,
    h.canonical ? `<meta property="og:url" content="${e(h.canonical)}" />` : '',
    h.image ? `<meta property="og:image" content="${e(h.image)}" />` : '',
    `<meta property="og:locale" content="en_IN" />`,
    `<meta name="twitter:card" content="${h.image ? 'summary_large_image' : 'summary'}" />`,
    `<meta name="twitter:title" content="${e(h.title)}" />`,
    `<meta name="twitter:description" content="${e(h.description)}" />`,
    h.image ? `<meta name="twitter:image" content="${e(h.image)}" />` : '',
    settings.googleVerification ? `<meta name="google-site-verification" content="${e(settings.googleVerification)}" />` : '',
    settings.bingVerification ? `<meta name="msvalidate.01" content="${e(settings.bingVerification)}" />` : '',
    ...h.jsonLd.map(o => `<script type="application/ld+json" data-seo="ld">${jsonForScript(o)}</script>`),
  ];
  return tags.filter(Boolean).join('\n    ');
}

export type SitemapUrl = { path: string; lastmod?: string; priority?: number };

export function sitemapXml(base: string, urls: SitemapUrl[]): string {
  const root = base.replace(/\/+$/, '');
  const body = urls
    .map(u => `  <url><loc>${escapeHtml(`${root}${u.path}`)}</loc>${u.lastmod ? `<lastmod>${u.lastmod.slice(0, 10)}</lastmod>` : ''}${u.priority != null ? `<priority>${u.priority.toFixed(1)}</priority>` : ''}</url>`)
    .join('\n');
  return `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${body}\n</urlset>\n`;
}

export function robotsTxt(settings: SeoSettings): string {
  const base = settings.siteUrl.replace(/\/+$/, '');
  if (!settings.allowIndexing) return 'User-agent: *\nDisallow: /\n';
  const lines = ['User-agent: *', 'Allow: /', ...PRIVATE_PREFIXES.map(p => `Disallow: ${p}`)];
  const extra = settings.robotsExtra.trim();
  if (extra) lines.push(extra);
  if (base) lines.push('', `Sitemap: ${base}/sitemap.xml`);
  return `${lines.join('\n')}\n`;
}
