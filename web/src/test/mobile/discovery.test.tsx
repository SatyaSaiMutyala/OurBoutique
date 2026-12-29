import { screen, waitFor, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { beforeEach, describe, expect, it } from 'vitest';
import { renderApp, setViewport, VIEWPORTS } from '../renderApp';

const location = () => screen.getByTestId('location').getAttribute('data-location');

describe('phone UI · discovery screens', () => {
  beforeEach(() => setViewport(VIEWPORTS.phone));

  it('home renders the redesign layout and links to the right paths', async () => {
    renderApp('/');
    expect(await screen.findByRole('heading', { level: 1, name: /My Style Boutique/ })).toBeInTheDocument();
    expect(screen.getByTestId('mobile-shell')).toBeInTheDocument();
    expect(screen.getByTestId('bottom-tab-bar')).toBeInTheDocument();
    expect(screen.queryByRole('button', { name: 'Back' })).toBeNull();
    expect(screen.getAllByRole('heading', { level: 1 })).toHaveLength(1);

    const page = within(screen.getByRole('main'));
    expect(page.getByRole('link', { name: 'Search' })).toHaveAttribute('href', '/search');
    expect(page.getByRole('link', { name: 'Book Tailor' })).toHaveAttribute('href', '/tailoring');
    expect(page.getByRole('link', { name: 'Find Boutiques — Near You' })).toHaveAttribute('href', '/boutiques');
    expect(page.getByRole('link', { name: 'Blouses' })).toHaveAttribute('href', '/tailoring?style=blouse');
    expect(page.getByRole('link', { name: 'Explore Sri Vani Boutique' })).toHaveAttribute('href', '/boutiques/sri-vani');
  });

  it('home header search opens the search screen', async () => {
    const user = userEvent.setup();
    renderApp('/');
    // The home screen (not its loading shimmer, which has the same logo bar) is open.
    await screen.findByRole('link', { name: 'Book Tailor' });
    await user.click(screen.getByRole('link', { name: 'Search' }));
    expect(await screen.findByRole('heading', { level: 1, name: 'Search' })).toBeInTheDocument();
    expect(location()).toBe('/search');
  });

  it('opens a category from home into Book Tailor filtered by style', async () => {
    const user = userEvent.setup();
    renderApp('/');
    await user.click(await screen.findByRole('link', { name: 'Lehengas' }));
    await waitFor(() => expect(location()).toBe('/tailoring?style=lehenga'));
  });

  it('boutiques list searches and filters', async () => {
    const user = userEvent.setup();
    renderApp('/boutiques');
    expect(await screen.findByRole('heading', { level: 1, name: 'Find Boutiques' })).toBeInTheDocument();
    expect(screen.getByTestId('bottom-tab-bar')).toBeInTheDocument();
    const list = await screen.findByRole('list', { name: 'Boutiques' });
    expect(within(list).getAllByRole('listitem')).toHaveLength(6);
    expect(screen.getByText('Near you · Jubilee Hills')).toBeInTheDocument();
    expect(within(list).getByRole('link', { name: 'Explore Sri Vani Boutique store' })).toHaveAttribute('href', '/boutiques/sri-vani');

    // Fastrack chip → only Fastrack boutiques.
    await user.click(screen.getByRole('button', { name: 'Fastrack' }));
    await waitFor(() => expect(within(list).getAllByRole('listitem')).toHaveLength(3));
    expect(location()).toBe('/boutiques?fastrack=1');
    expect(screen.getByRole('button', { name: 'Fastrack' })).toHaveAttribute('aria-pressed', 'true');

    // + Offers chip.
    await user.click(screen.getByRole('button', { name: 'Offers' }));
    await waitFor(() => expect(within(list).getAllByRole('listitem')).toHaveLength(2));
    expect(within(list).getByText('₹100 OFF')).toBeInTheDocument();

    // Search with no match → empty state → clear.
    await user.type(screen.getByRole('searchbox', { name: 'Search boutiques' }), 'zzz');
    expect(await screen.findByRole('heading', { name: 'No boutiques match' })).toBeInTheDocument();
    await user.click(screen.getByRole('button', { name: 'Clear filters' }));
    const restored = await screen.findByRole('list', { name: 'Boutiques' });
    expect(within(restored).getAllByRole('listitem')).toHaveLength(6);

    await user.click(within(restored).getByRole('link', { name: 'Ritu Designer Studio' }));
    expect(await screen.findByRole('heading', { level: 1, name: 'Ritu Designer Studio' })).toBeInTheDocument();
    expect(location()).toBe('/boutiques/ritu-designer-studio');
  });

  it('boutiques: ?style= shows a removable style pill; the Filters sheet sorts and closes with Esc', async () => {
    const user = userEvent.setup();
    renderApp('/boutiques?style=lehenga');
    const list = await screen.findByRole('list', { name: 'Boutiques' });
    expect(screen.getByRole('button', { name: 'Remove Lehengas filter' })).toHaveAttribute('aria-pressed', 'true');
    expect(within(list).getByRole('link', { name: 'Elegant Trends' })).toBeInTheDocument();
    expect(within(list).queryByRole('link', { name: 'Trendy Stitches' })).toBeNull();

    await user.click(screen.getByRole('button', { name: /^Filters/ }));
    const sheet = await screen.findByRole('dialog', { name: 'Filters' });
    await user.click(within(sheet).getByRole('radio', { name: 'Nearest' }));
    await waitFor(() => expect(location()).toBe('/boutiques?sort=nearest&style=lehenga'));
    await user.keyboard('{Escape}');
    await waitFor(() => expect(screen.queryByRole('dialog')).toBeNull());

    await user.click(screen.getByRole('button', { name: 'Remove Lehengas filter' }));
    await waitFor(() => expect(within(screen.getByRole('list', { name: 'Boutiques' })).getAllByRole('listitem')).toHaveLength(6));
  });

  it('detail: add a service, change quantities and continue to booking', async () => {
    const user = userEvent.setup();
    renderApp('/boutiques/sri-vani');
    expect(await screen.findByRole('heading', { level: 1, name: 'Sri Vani Boutique' })).toBeInTheDocument();
    expect(screen.queryByTestId('bottom-tab-bar')).toBeNull();
    const footer = screen.getByTestId('sticky-footer');
    // Default cart: 2 × Blouse.
    expect(within(footer).getByText('2 items · Sri Vani')).toBeInTheDocument();
    expect(within(footer).getByText('₹1,400')).toBeInTheDocument();

    // Photos come first (default tab), Services second.
    const tabs = screen.getAllByRole('tab').map(t => t.textContent);
    expect(tabs).toEqual(['Photos', 'Services', 'Shop', 'Reviews', 'About']);
    // Step 1 of the tailoring flow, with the boutique's identity under the cover.
    const steps = screen.getByRole('list', { name: 'Booking steps' });
    expect(within(steps).getByText('Select Tailor').closest('li')).toHaveAttribute('aria-current', 'step');
    expect(screen.getByText('Verified Tailor')).toBeInTheDocument();
    expect(screen.getByRole('tab', { name: 'Photos' })).toHaveAttribute('aria-selected', 'true');
    expect(screen.getAllByRole('button', { name: /^Open photo \d+ of 12$/ })).toHaveLength(12);
    // Cart has items → "Continue" even on Photos.
    expect(within(footer).getByRole('button', { name: /^Continue/ })).toBeInTheDocument();

    await user.click(screen.getByRole('tab', { name: 'Services' }));
    await user.click(screen.getByRole('button', { name: 'Add Gown' }));
    expect(within(footer).getByText('3 items · Sri Vani')).toBeInTheDocument();
    expect(within(footer).getByText('₹3,200')).toBeInTheDocument();

    await user.click(screen.getByRole('button', { name: 'Remove one Blouse' }));
    await user.click(screen.getByRole('button', { name: 'Remove one Blouse' }));
    expect(within(footer).getByText('1 item · Sri Vani')).toBeInTheDocument();
    expect(screen.getByRole('button', { name: 'Add Blouse' })).toBeInTheDocument();

    // Shop lists this boutique's ready-made dresses.
    await user.click(screen.getByRole('tab', { name: 'Shop' }));
    const dresses = screen.getByRole('list', { name: 'Dresses from this boutique' });
    expect(within(dresses).getAllByRole('listitem')).toHaveLength(2);
    expect(within(dresses).getByRole('link', { name: /Pink Embroidered Kurti/ })).toHaveAttribute('href', '/shop/product/pink-embroidered-kurti');

    // Reviews come from the API (visible ones; stars only → "Rated …").
    await user.click(screen.getByRole('tab', { name: 'Reviews' }));
    expect(await screen.findByText('Beautiful gown, loved the finishing!')).toBeInTheDocument();
    expect(screen.getByText('Rated Blouse')).toBeInTheDocument();
    await user.click(screen.getByRole('tab', { name: 'Services' }));

    expect(within(footer).queryByRole('button', { name: /Add measurements/ })).toBeNull();
    await user.click(within(footer).getByRole('button', { name: /^Continue/ }));
    await waitFor(() => expect(location()).toBe('/book'));
  });

  it('detail: Photos with an empty cart → "Choose services" opens Services; add one → Continue → /book', async () => {
    const user = userEvent.setup();
    renderApp('/boutiques/sri-vani');
    await screen.findByRole('heading', { level: 1, name: 'Sri Vani Boutique' });
    const footer = screen.getByTestId('sticky-footer');

    // Empty the default cart (2 × Blouse), then go back to Photos.
    await user.click(screen.getByRole('tab', { name: 'Services' }));
    await user.click(screen.getByRole('button', { name: 'Remove one Blouse' }));
    await user.click(screen.getByRole('button', { name: 'Remove one Blouse' }));
    await user.click(screen.getByRole('tab', { name: 'Photos' }));

    await user.click(within(footer).getByRole('button', { name: /^Choose services/ }));
    expect(screen.getByRole('tab', { name: 'Services' })).toHaveAttribute('aria-selected', 'true');
    expect(location()).toBe('/boutiques/sri-vani');

    await user.click(screen.getByRole('button', { name: 'Add Kurthi Set' }));
    expect(within(footer).getByText('1 item · Sri Vani')).toBeInTheDocument();
    await user.click(within(footer).getByRole('button', { name: /^Continue/ }));
    await waitFor(() => expect(location()).toBe('/book'));
  });

  it('detail: an empty cart shows an error instead of continuing', async () => {
    const user = userEvent.setup();
    renderApp('/boutiques/sri-vani');
    await user.click(await screen.findByRole('tab', { name: 'Services' }));
    await user.click(screen.getByRole('button', { name: 'Remove one Blouse' }));
    await user.click(screen.getByRole('button', { name: 'Remove one Blouse' }));
    await user.click(screen.getByRole('button', { name: /^Continue/ }));
    expect(await screen.findByText('Add at least one service to continue')).toBeInTheDocument();
    expect(location()).toBe('/boutiques/sri-vani');
  });

  it('detail: unknown boutique shows a friendly not-found screen', async () => {
    renderApp('/boutiques/nope');
    expect(await screen.findByRole('heading', { level: 1, name: 'Boutique not found' })).toBeInTheDocument();
    expect(screen.getByRole('link', { name: /Browse boutiques/ })).toHaveAttribute('href', '/boutiques');
  });

  it('festive page renders the campaign in the app style', async () => {
    const user = userEvent.setup();
    renderApp('/festive');
    expect(await screen.findByRole('heading', { level: 1, name: 'Bridal & Festive Edit' })).toBeInTheDocument();
    expect(screen.getAllByRole('heading', { level: 1 })).toHaveLength(1);
    expect(screen.getByRole('link', { name: /Book bridal fitting/ })).toHaveAttribute('href', '/boutiques?style=lehenga');
    expect(screen.getAllByRole('link', { name: /^Apply .* and book$/ })).toHaveLength(3);
    expect(screen.getByRole('heading', { name: 'Your outfit, planned to the day' })).toBeInTheDocument();
    expect(screen.getByRole('link', { name: /Bridal lehenga — get this stitched/ })).toHaveAttribute('href', '/book');

    await user.click(screen.getByRole('link', { name: 'Apply FEST25 and book' }));
    expect(await screen.findByText(/FEST25 saved/)).toBeInTheDocument();
    expect(location()).toBe('/boutiques?style=lehenga');
  });
});
