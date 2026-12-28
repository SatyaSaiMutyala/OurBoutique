/**
 * SEO on the website: each page's title, description, robots, link preview and Google's rich data
 * follow the admin's settings (admin → SEO, sent with GET /api/config) as she moves between pages,
 * and Google Analytics counts one page view per page when the admin set an ID.
 */
import { screen, waitFor } from '@testing-library/react';
import { afterEach, describe, expect, it } from 'vitest';
import { DEFAULT_SEO_SETTINGS, defaultSeoPages, setSeoConfig } from '../contract';
import { fakeApi } from './fakeApi';
import { goTo } from './goTo';
import { renderApp } from './renderApp';

const metaOf = (attr: 'name' | 'property', key: string) => document.head.querySelector(`meta[${attr}="${key}"]`)?.getAttribute('content') ?? null;
const ld = () => [...document.head.querySelectorAll('script[data-seo="ld"]')].map(s => JSON.parse(s.textContent ?? '{}') as Record<string, unknown>);

afterEach(() => {
  setSeoConfig({ settings: { ...DEFAULT_SEO_SETTINGS }, pages: defaultSeoPages() });
  document.head.querySelectorAll('script[src*="googletagmanager"]').forEach(s => s.remove());
  delete (window as { dataLayer?: unknown }).dataLayer;
});

describe('SEO on the website', () => {
  it('pages use the admin’s titles; a boutique page gets its own title, preview and rich data', async () => {
    fakeApi.config.seo = {
      settings: { ...DEFAULT_SEO_SETTINGS, siteUrl: 'https://www.mystyleboutique.in', googleVerification: 'abcDEF123_xyz-987' },
      pages: { ...defaultSeoPages(), home: { title: 'Tailors at home in Hyderabad', description: 'Book a tailor who comes home.', image: '', noindex: false } },
    };
    renderApp('/');
    await waitFor(() => expect(document.title).toBe('Tailors at home in Hyderabad · My Style Boutique'));
    expect(metaOf('name', 'description')).toBe('Book a tailor who comes home.');
    expect(metaOf('name', 'robots')).toBe('index,follow');
    expect(metaOf('name', 'google-site-verification')).toBe('abcDEF123_xyz-987');
    expect(document.head.querySelector('link[rel="canonical"]')?.getAttribute('href')).toBe('https://www.mystyleboutique.in/');
    expect(ld().some(o => o['@type'] === 'WebSite')).toBe(true);

    await goTo('/boutiques/sri-vani');
    await waitFor(() => expect(document.title).toBe('Sri Vani Boutique · Jubilee Hills — tailor & boutique · My Style Boutique'));
    expect(metaOf('property', 'og:title')).toBe(document.title);
    expect(metaOf('property', 'og:type')).toBe('business.business');
    expect(document.head.querySelector('link[rel="canonical"]')?.getAttribute('href')).toBe('https://www.mystyleboutique.in/boutiques/sri-vani');
    const store = ld().find(o => o['@type'] === 'ClothingStore');
    expect(store?.name).toBe('Sri Vani Boutique');
    expect(ld().some(o => o['@type'] === 'WebSite')).toBe(false);
  });

  it('her own pages are never listed; a test site is hidden everywhere', async () => {
    fakeApi.config.seo = { settings: { ...DEFAULT_SEO_SETTINGS }, pages: defaultSeoPages() };
    renderApp('/search');
    await waitFor(() => expect(metaOf('name', 'robots')).toBe('noindex,follow'));
    await goTo('/cart');
    await waitFor(() => expect(metaOf('name', 'robots')).toBe('noindex,nofollow'));
    expect(document.head.querySelector('link[rel="canonical"]')).toBeNull();

    fakeApi.config.seo = { settings: { ...DEFAULT_SEO_SETTINGS, allowIndexing: false }, pages: defaultSeoPages() };
    renderApp('/shop');
    await waitFor(() => expect(metaOf('name', 'robots')).toBe('noindex,follow'));
  });

  it('Google Analytics: loaded once when the admin set an ID, one page view per page', async () => {
    fakeApi.config.seo = { settings: { ...DEFAULT_SEO_SETTINGS, analyticsId: 'G-AB12CD34EF' }, pages: defaultSeoPages() };
    renderApp('/shop');
    await screen.findAllByRole('heading');
    await waitFor(() => expect(document.head.querySelectorAll('script[src*="googletagmanager"]')).toHaveLength(1));
    await goTo('/boutiques');
    const views = () => ((window as { dataLayer?: IArguments[] }).dataLayer ?? []).filter(a => a[0] === 'event' && a[1] === 'page_view').map(a => (a[2] as { page_path: string }).page_path);
    await waitFor(() => expect(views()).toContain('/boutiques'));
    expect(document.head.querySelectorAll('script[src*="googletagmanager"]')).toHaveLength(1);
    expect(views().filter(p => p === '/boutiques')).toHaveLength(1);
  });
});
