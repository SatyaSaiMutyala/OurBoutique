import { screen, waitFor, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { beforeEach, describe, expect, it } from 'vitest';
import { renderApp, setViewport, VIEWPORTS } from '../renderApp';

const location = () => screen.getByTestId('location').getAttribute('data-location');

describe('phone UI · discovery screens', () => {
  beforeEach(() => setViewport(VIEWPORTS.phone));

  it('home renders the app layout and links to the right paths', async () => {
    renderApp('/');
    expect(await screen.findByRole('heading', { level: 1, name: /Hi Priya/i })).toBeInTheDocument();
    expect(screen.getByTestId('mobile-shell')).toBeInTheDocument();
    expect(screen.getByTestId('bottom-tab-bar')).toBeInTheDocument();
    expect(screen.queryByRole('button', { name: 'Back' })).toBeNull();
    expect(screen.getAllByRole('heading', { level: 1 })).toHaveLength(1);

    const page = within(screen.getByRole('main'));
    expect(page.getByRole('link', { name: 'Account' })).toHaveAttribute('href', '/account');
    expect(page.getByRole('link', { name: 'Search' })).toHaveAttribute('href', '/boutiques');
    expect(page.getByRole('link', { name: 'See all' })).toHaveAttribute('href', '/boutiques');
    expect(page.getByRole('link', { name: 'View all' })).toHaveAttribute('href', '/boutiques');
    expect(page.getByRole('link', { name: 'Blouse' })).toHaveAttribute('href', '/boutiques?style=blouse');
    expect(page.getByRole('link', { name: 'Kurti' })).toHaveAttribute('href', '/boutiques?style=kurti-set');
    expect(page.getByRole('link', { name: 'Fastrack' })).toHaveAttribute('href', '/boutiques?fastrack=1');
    expect(page.getByRole('link', { name: 'Home visit' })).toHaveAttribute('href', '/book');
    expect(page.getByRole('link', { name: 'Rewards' })).toHaveAttribute('href', '/account/rewards');
    expect(page.getByRole('link', { name: 'Book for +₹300' })).toHaveAttribute('href', '/boutiques?fastrack=1');
    expect(page.getByRole('link', { name: 'Sri Vani Boutique' })).toHaveAttribute('href', '/boutiques/sri-vani');

    // Live order strip → Pay when payment is due, otherwise Track.
    const strip = page.getByRole('link', { name: /\. (Pay|Track|View)$/ });
    expect(strip.getAttribute('href')).toMatch(/^\/orders\/MB\d+(\/pay)?$/);
  });

  it('home shows snackbars for features the web does not have yet', async () => {
    const user = userEvent.setup();
    renderApp('/');
    await user.click(await screen.findByRole('button', { name: 'Voice search' }));
    expect(await screen.findByText(/Voice search is coming soon/i)).toBeInTheDocument();
  });

  it('opens a category from home and lists matching boutiques', async () => {
    const user = userEvent.setup();
    renderApp('/');
    await user.click(await screen.findByRole('link', { name: 'Lehenga' }));
    expect(await screen.findByRole('heading', { level: 1, name: 'Boutiques near you' })).toBeInTheDocument();
    expect(location()).toBe('/boutiques?style=lehenga');
    expect(screen.getByRole('button', { name: 'Remove Lehenga filter' })).toHaveAttribute('aria-pressed', 'true');
    const list = screen.getByRole('list', { name: 'Boutiques' });
    expect(within(list).getByRole('link', { name: /Elegant Trends/ })).toBeInTheDocument();
    expect(within(list).queryByRole('link', { name: /Trendy Stitches/ })).toBeNull();
  });

  it('boutiques list searches and filters', async () => {
    const user = userEvent.setup();
    renderApp('/boutiques');
    const list = await screen.findByRole('list', { name: 'Boutiques' });
    expect(within(list).getAllByRole('listitem')).toHaveLength(6);
    expect(screen.getByText(/32 open now · Jubilee Hills/)).toBeInTheDocument();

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

    await user.click(within(restored).getByRole('link', { name: /Ritu Designer Studio/ }));
    expect(await screen.findByRole('heading', { level: 1, name: 'Ritu Designer Studio' })).toBeInTheDocument();
    expect(location()).toBe('/boutiques/ritu-designer-studio');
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
    expect(tabs).toEqual(['Photos', 'Services', 'Reviews', 'About']);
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

    // Other tabs show web data.
    await user.click(screen.getByRole('tab', { name: 'Reviews' }));
    expect(await screen.findByText(/Perfect fitting for both me and Amma/)).toBeInTheDocument();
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
