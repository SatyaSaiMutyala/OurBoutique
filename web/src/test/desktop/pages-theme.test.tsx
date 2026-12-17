import { screen, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { describe, expect, it } from 'vitest';
import { PRODUCTS } from '../../data/shop';
import { renderApp, setViewport, VIEWPORTS } from '../renderApp';

/** Desktop website (≥ 900px) in the redesign's structure (web/design/mobile-v2) at desktop scale. */
describe('desktop pages · redesign structure', () => {
  it('boutique detail: Photos tab first, then Services; Shop lists only that boutique’s products', async () => {
    setViewport(VIEWPORTS.desktop);
    const user = userEvent.setup();
    renderApp('/boutiques/sri-vani');

    expect(await screen.findByRole('heading', { level: 1, name: 'Sri Vani Boutique' })).toBeInTheDocument();
    expect(screen.getByRole('list', { name: 'Booking steps' })).toBeInTheDocument();
    const tabs = screen.getAllByRole('tab');
    expect(tabs.map(t => t.textContent?.replace(/\d+$/, ''))).toEqual(['Photos', 'Services', 'Shop', 'Reviews', 'About']);
    expect(tabs[0]).toHaveAttribute('aria-selected', 'true');
    expect(screen.getByRole('list', { name: 'Sri Vani Boutique photos' })).toBeInTheDocument();

    await user.click(screen.getByRole('tab', { name: /^Services/ }));
    expect(screen.getByRole('heading', { level: 2, name: /Services & prices/ })).toBeInTheDocument();

    await user.click(screen.getByRole('tab', { name: /^Shop/ }));
    const shop = screen.getByRole('list', { name: 'Dresses from this boutique' });
    const own = PRODUCTS.filter(p => p.boutiqueId === 'sri-vani');
    const items = within(shop).getAllByRole('listitem');
    expect(items).toHaveLength(own.length);
    for (const p of own) expect(within(shop).getByText(p.name)).toBeInTheDocument();
    const other = PRODUCTS.find(p => p.boutiqueId !== 'sri-vani');
    expect(within(shop).queryByText(other!.name)).toBeNull();
  });

  it('opens the tab named in ?tab= (Explore Store → Shop, deep links → Reviews)', async () => {
    setViewport(VIEWPORTS.laptop);
    renderApp('/boutiques/sri-vani?tab=reviews');
    expect(await screen.findByRole('tab', { name: /^Reviews/, selected: true })).toBeInTheDocument();
    expect(screen.getByRole('heading', { level: 2, name: 'What customers say' })).toBeInTheDocument();
  });

  it('boutiques list: wide store rows with Book Now and Explore Store pills', async () => {
    setViewport(VIEWPORTS.desktop);
    renderApp('/boutiques');
    expect(await screen.findByRole('heading', { level: 1, name: /boutiques near you/i })).toBeInTheDocument();
    const list = screen.getByRole('list', { name: 'Boutiques' });
    const sriVani = within(list).getByRole('article', { name: 'Sri Vani Boutique' });
    expect(within(sriVani).getByRole('link', { name: 'Book Now at Sri Vani Boutique' })).toHaveAttribute('href', '/boutiques/sri-vani?tab=services');
    expect(within(sriVani).getByRole('link', { name: 'Explore Sri Vani Boutique store' })).toHaveAttribute('href', '/boutiques/sri-vani?tab=shop');
    expect(within(sriVani).getByText('Verified Tailor')).toBeInTheDocument();
  });

  it('booking flow still reaches review from the boutique page (no measurements step)', async () => {
    setViewport(VIEWPORTS.desktop);
    const user = userEvent.setup();
    renderApp('/boutiques/sri-vani');
    const cta = (await screen.findAllByRole('link', { name: /^Continue/ })).find(a => a.getAttribute('href') === '/book');
    await user.click(cta!);
    const stepper = await screen.findByRole('list', { name: 'Booking progress' });
    expect(within(stepper).queryByText(/Measurements/i)).toBeNull();
    await user.click(screen.getAllByRole('link', { name: /^Continue/ })[0]);
    expect(await screen.findByText(/Review your booking/i)).toBeInTheDocument();
    expect(screen.getAllByRole('button', { name: /Confirm booking/i }).length).toBeGreaterThan(0);
  });

  it('footer carries the v2 logo and Tailoring / Shop Dresses links', async () => {
    setViewport(VIEWPORTS.desktop);
    renderApp('/festive');
    expect(await screen.findByRole('heading', { level: 1, name: /Festive Edit/ })).toBeInTheDocument();
    const footer = screen.getByRole('contentinfo');
    expect(within(footer).getByRole('img', { name: 'My Style Boutique' })).toBeInTheDocument();
    const nav = within(footer).getByRole('navigation', { name: 'Book or shop' });
    expect(within(nav).getByRole('link', { name: 'Tailoring' })).toHaveAttribute('href', '/tailoring');
    expect(within(nav).getByRole('link', { name: 'Shop Dresses' })).toHaveAttribute('href', '/shop');
  });
});
