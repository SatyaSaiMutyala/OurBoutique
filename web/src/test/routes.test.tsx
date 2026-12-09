import { screen } from '@testing-library/react';
import { describe, expect, it } from 'vitest';
import { renderApp, setViewport, VIEWPORTS } from './renderApp';

/** Every route renders inside the site shell at every viewport, with its key content. */
const ROUTES: Array<[string, RegExp]> = [
  ['/', /What would you like stitched\?/i],
  ['/boutiques', /boutiques near you/i],
  ['/boutiques?style=lehenga', /match your filters|boutiques near you/i],
  ['/boutiques/sri-vani', /Sri Vani Boutique/],
  ['/boutiques/unknown', /not found/i],
  ['/festive', /Celebrate with these deals/i],
  ['/book', /measurements/i],
  ['/book/review', /Confirm booking/i],
  ['/orders/MB1024', /Arriving in ~20 minutes/i],
  ['/orders/MB1039', /pay/i],
  ['/orders/MB1031', /Tue, 9 Dec/],
  ['/orders/MB1039/pay', /Choose payment method/i],
  ['/orders/MB1024/pay', /Nothing to pay/i],
  ['/orders/MB1024/delivered', /Confirm delivery/i],
  ['/orders/NOPE', /not found/i],
  ['/account', /Hi, Priya/],
  ['/account/orders', /My orders/i],
  ['/account/measurements', /Saved measurements/i],
  ['/account/addresses', /Addresses/i],
  ['/account/rewards', /PRIYA100/],
  ['/account/payments', /Payment methods/i],
  ['/account/help', /Questions|Help/i],
  ['/login', /Priya|Account|My orders/i],
  ['/this-page-does-not-exist', /Page not found/i],
];

describe.each(Object.entries(VIEWPORTS))('%s viewport', (_, width) => {
  it.each(ROUTES)('renders %s', async (path, expected) => {
    setViewport(width);
    renderApp(path);
    expect((await screen.findAllByText(expected, {}, { timeout: 5000 })).length).toBeGreaterThan(0);
    // Shell is always present.
    expect(screen.getByRole('banner')).toBeInTheDocument();
    expect(screen.getByRole('contentinfo')).toBeInTheDocument();
  });
});
