import type { SeoHead, SeoSettings } from '../../contract';

/** Sets (or removes, when empty) one <meta name|property="key">. */
function meta(attr: 'name' | 'property', key: string, content: string) {
  let el = document.head.querySelector<HTMLMetaElement>(`meta[${attr}="${key}"]`);
  if (!content) {
    el?.remove();
    return;
  }
  if (!el) {
    el = document.createElement('meta');
    el.setAttribute(attr, key);
    document.head.appendChild(el);
  }
  el.setAttribute('content', content);
}

function canonical(href: string) {
  let el = document.head.querySelector<HTMLLinkElement>('link[rel="canonical"]');
  if (!href) {
    el?.remove();
    return;
  }
  if (!el) {
    el = document.createElement('link');
    el.rel = 'canonical';
    document.head.appendChild(el);
  }
  el.href = href;
}

/**
 * Puts a page's SEO into the browser's <head>: the same tags the website server writes
 * (shared/contract/seo.ts headTagsHtml), so what Google renders matches what the server sent.
 */
export function writeHead(h: SeoHead, settings: SeoSettings) {
  document.title = h.title;
  meta('name', 'description', h.description);
  meta('name', 'robots', h.robots);
  canonical(h.canonical);
  meta('property', 'og:site_name', settings.siteName);
  meta('property', 'og:type', h.ogType);
  meta('property', 'og:title', h.title);
  meta('property', 'og:description', h.description);
  meta('property', 'og:url', h.canonical);
  meta('property', 'og:image', h.image);
  meta('property', 'og:locale', 'en_IN');
  meta('name', 'twitter:card', h.image ? 'summary_large_image' : 'summary');
  meta('name', 'twitter:title', h.title);
  meta('name', 'twitter:description', h.description);
  meta('name', 'twitter:image', h.image);
  meta('name', 'google-site-verification', settings.googleVerification);
  meta('name', 'msvalidate.01', settings.bingVerification);
  document.head.querySelectorAll('script[data-seo="ld"]').forEach(s => s.remove());
  for (const o of h.jsonLd) {
    const s = document.createElement('script');
    s.type = 'application/ld+json';
    s.dataset.seo = 'ld';
    s.textContent = JSON.stringify(o);
    document.head.appendChild(s);
  }
}
