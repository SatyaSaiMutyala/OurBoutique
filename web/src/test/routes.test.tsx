import { screen } from '@testing-library/react';
import { describe, expect, it } from 'vitest';
import { showsTabBar } from '../mobile/tabs';
import { renderApp, setViewport, VIEWPORTS } from './renderApp';

/** Every route renders inside the site shell at every viewport, with its key content. */
const ROUTES: Array<[string, RegExp]> = [
  ['/', /Your Complete Fashion Destination/i],
  ['/boutiques', /boutiques near you/i],
  ['/boutiques?style=lehenga', /match your filters|boutiques near you/i],
  ['/boutiques/sri-vani', /Sri Vani Boutique/],
  ['/boutiques/unknown', /not found/i],
  ['/festive', /Celebrate with these deals/i],
  ['/book', /Your tailor measures you at the home visit/i],
  ['/book/review', /Confirm booking/i],
  ['/orders/MB1024', /Arriving in ~20 minutes/i],
  ['/orders/MB1039', /pay/i],
  ['/orders/MB1031', /Tue, 9 Dec/],
  ['/orders/MB1039/pay', /Choose payment method/i],
  ['/orders/MB1024/pay', /Balance of the final bill/i],
  ['/orders/MB1031/pay', /Nothing to pay/i],
  ['/orders/MB1024/delivered', /Confirm delivery/i],
  ['/orders/NOPE', /not found/i],
  ['/account', /Hi, Priya/],
  ['/account/orders', /My orders/i],
  ['/account/measurements', /My measurements/i],
  ['/account/addresses', /Addresses/i],
  ['/account/rewards', /PRIYA100/],
  ['/account/payments', /Payment methods/i],
  ['/account/help', /Questions|Help/i],
  ['/login', /Priya|Account|My orders/i],
  ['/this-page-does-not-exist', /Page not found/i],
];

/** Redesign (web/design/mobile-v2) routes: tailoring hub + Shop Now — a page at every width. */
const REDESIGN_ROUTES = [
  '/tailoring',
  '/tailoring?style=blouse',
  '/shop',
  '/shop/category/kurtis',
  '/shop/category/all',
  '/shop/product/pink-embroidered-kurti',
  '/cart',
  '/checkout',
  '/search',
];

/** Website widths (≥ 900px): marquee · site header · page · footer. */
const SITE_VIEWPORTS = { laptop: VIEWPORTS.laptop, desktop: VIEWPORTS.desktop };
/** Phone & small-tablet widths: the customer-app UI (app header, tab bar on tab roots, no site chrome). */
const APP_VIEWPORTS = { phone: VIEWPORTS.phone, tablet: VIEWPORTS.tablet };

describe.each(Object.entries(SITE_VIEWPORTS))('%s viewport', (_, width) => {
  it.each(ROUTES)('renders %s', async (path, expected) => {
    setViewport(width);
    renderApp(path);
    expect((await screen.findAllByText(expected, {}, { timeout: 5000 })).length).toBeGreaterThan(0);
    // Shell is always present.
    expect(screen.getByRole('banner')).toBeInTheDocument();
    expect(screen.getByRole('contentinfo')).toBeInTheDocument();
  });

  it.each(REDESIGN_ROUTES)('renders %s as a website page', async path => {
    setViewport(width);
    renderApp(path);
    expect(await screen.findByRole('heading', { level: 1 }, { timeout: 5000 })).toBeInTheDocument();
    expect(screen.getByRole('banner')).toBeInTheDocument();
    expect(screen.getByRole('contentinfo')).toBeInTheDocument();
    expect(screen.queryByTestId('mobile-shell')).toBeNull();
  });
});

describe.each(Object.entries(APP_VIEWPORTS))('%s viewport (app UI)', (_, width) => {
  it.each([...ROUTES.map(([path]) => path), ...REDESIGN_ROUTES])('renders %s like the mobile app', async path => {
    setViewport(width);
    renderApp(path);
    expect(await screen.findByTestId('mobile-shell')).toBeInTheDocument();
    expect(await screen.findByRole('heading', { level: 1 }, { timeout: 5000 })).toBeInTheDocument();
    // No website chrome on phones.
    expect(screen.queryByRole('contentinfo')).toBeNull();
    // Tab bar everywhere except screens with their own bottom CTA. Signed in, /login forwards to Home.
    const finalPath = path === '/login' ? '/' : path.split('?')[0];
    expect(screen.queryByTestId('bottom-tab-bar') !== null).toBe(showsTabBar(finalPath));
  });
});
