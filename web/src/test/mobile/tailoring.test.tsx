import { screen, waitFor, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { beforeEach, describe, expect, it } from 'vitest';
import { renderApp, setViewport, VIEWPORTS } from '../renderApp';

const location = () => screen.getByTestId('location').getAttribute('data-location');
const h1 = (name: string | RegExp) => screen.findByRole('heading', { level: 1, name });
const tailors = () => screen.getByRole('list', { name: 'Tailors' });
const tailorNames = () => within(tailors()).getAllByRole('heading', { level: 2 }).map(h => h.textContent);

function expectCurrentStep(label: string) {
  const steps = screen.getByRole('list', { name: 'Booking steps' });
  expect(within(steps).getByText(label).closest('li')).toHaveAttribute('aria-current', 'step');
}

describe('phone UI · Book Tailor (/tailoring)', () => {
  beforeEach(() => setViewport(VIEWPORTS.phone));

  it('renders the design: hero, 3 steps, search + Filters, category tiles and the tailor list', async () => {
    renderApp('/tailoring');
    expect(await h1('Book Tailor')).toBeInTheDocument();
    expect(screen.getAllByRole('heading', { level: 1 })).toHaveLength(1);
    expect(screen.getByRole('heading', { level: 2, name: 'Book a Tailor' })).toBeInTheDocument();
    expect(screen.getByText('Get your designs stitched with expert tailors')).toBeInTheDocument();
    expect(screen.getByRole('button', { name: 'Your Style Our Stitch' })).toBeInTheDocument();
    expect(screen.getByRole('button', { name: 'Back' })).toBeInTheDocument();
    expect(screen.getByTestId('bottom-tab-bar')).toBeInTheDocument();

    const steps = screen.getByRole('list', { name: 'Booking steps' });
    expect(within(steps).getByText('Select Tailor')).toBeInTheDocument();
    expect(within(steps).getByText('Choose Design')).toBeInTheDocument();
    expect(within(steps).getByText('Book Appointment')).toBeInTheDocument();
    expectCurrentStep('Select Tailor');

    expect(screen.getByRole('searchbox', { name: 'Search tailors' })).toHaveAttribute('placeholder', 'Search by location or tailor name...');
    expect(screen.getByRole('button', { name: 'Filters' })).toBeInTheDocument();

    const chips = screen.getByRole('group', { name: 'Categories' });
    const labels = within(chips).getAllByRole('button').map(b => b.textContent);
    expect(labels).toEqual(["Women's Wear", 'Kurtis', 'Sarees', 'Lehengas', 'Blouses', 'More']);
    expect(within(chips).getByRole('button', { name: "Women's Wear" })).toHaveAttribute('aria-pressed', 'true');

    expect(tailorNames()).toEqual([
      'Sri Vani Boutique',
      'Ritu Designer Studio',
      'Manju Fashion Hub',
      'Trendy Stitches',
      'Elegant Trends',
      'Lakshmi Tailors',
    ]);
    const first = within(tailors()).getAllByRole('listitem')[0];
    expect(within(first).getByText('4.8')).toBeInTheDocument();
    expect(within(first).getByText('(3.2k reviews)')).toBeInTheDocument();
    expect(within(first).getByText('Jubilee Hills, Hyderabad')).toBeInTheDocument();
    expect(within(first).getByText('Verified Tailor')).toBeInTheDocument();
    expect(within(first).getByText('Maggam')).toBeInTheDocument();
    expect(within(first).getByRole('link', { name: 'Book Now at Sri Vani Boutique' })).toHaveAttribute('href', '/boutiques/sri-vani?tab=services');
    expect(within(first).getByRole('img', { name: 'Tailor at Sri Vani Boutique' })).toBeInTheDocument();
  });

  it('category tiles filter the list by style (URL-driven); "More" opens the remaining styles', async () => {
    const user = userEvent.setup();
    renderApp('/tailoring?style=lehenga');
    await h1('Book Tailor');
    const chips = screen.getByRole('group', { name: 'Categories' });
    expect(within(chips).getByRole('button', { name: 'Lehengas' })).toHaveAttribute('aria-pressed', 'true');
    expect(tailorNames()).toEqual(['Sri Vani Boutique', 'Manju Fashion Hub', 'Elegant Trends']);

    await user.click(within(chips).getByRole('button', { name: 'Sarees' }));
    await waitFor(() => expect(location()).toBe('/tailoring?style=saree-blouse'));
    expect(tailorNames()).toEqual(['Sri Vani Boutique', 'Lakshmi Tailors']);

    await user.click(within(chips).getByRole('button', { name: 'More styles' }));
    const sheet = await screen.findByRole('dialog', { name: 'More styles' });
    await user.click(within(sheet).getByRole('button', { name: 'Gowns' }));
    await waitFor(() => expect(screen.queryByRole('dialog')).toBeNull());
    expect(location()).toBe('/tailoring?style=gown');
    expect(within(chips).getByRole('button', { name: 'More styles, Gowns selected' })).toBeInTheDocument();
    expect(tailorNames()).toEqual(['Sri Vani Boutique', 'Ritu Designer Studio', 'Elegant Trends']);

    await user.click(within(chips).getByRole('button', { name: "Women's Wear" }));
    await waitFor(() => expect(location()).toBe('/tailoring'));
    expect(tailorNames()).toHaveLength(6);
  });

  it('search filters by area or tailor name; no match shows an empty state that clears', async () => {
    const user = userEvent.setup();
    renderApp('/tailoring');
    const search = await screen.findByRole('searchbox', { name: 'Search tailors' });

    await user.type(search, 'banjara');
    await waitFor(() => expect(tailorNames()).toEqual(['Manju Fashion Hub', 'Elegant Trends']));

    await user.clear(search);
    await user.type(search, 'ritu');
    await waitFor(() => expect(tailorNames()).toEqual(['Ritu Designer Studio']));

    await user.clear(search);
    await user.type(search, 'zzz');
    expect(await screen.findByRole('heading', { name: 'No tailors match' })).toBeInTheDocument();
    await user.click(screen.getByRole('button', { name: 'Clear filters' }));
    await waitFor(() => expect(tailorNames()).toHaveLength(6));
  });

  it('Filters sheet: Fastrack narrows the list, shows the count and closes with Esc', async () => {
    const user = userEvent.setup();
    renderApp('/tailoring');
    await h1('Book Tailor');
    await user.click(screen.getByRole('button', { name: 'Filters' }));
    const sheet = await screen.findByRole('dialog', { name: 'Filters' });
    expect(sheet).toHaveAttribute('aria-modal', 'true');

    await user.click(within(sheet).getByRole('button', { name: 'Fastrack 24 hrs' }));
    await waitFor(() => expect(location()).toBe('/tailoring?fastrack=1'));
    expect(within(sheet).getByRole('button', { name: 'Show 3 tailors' })).toBeInTheDocument();
    await user.keyboard('{Escape}');
    await waitFor(() => expect(screen.queryByRole('dialog')).toBeNull());

    expect(tailorNames()).toEqual(['Sri Vani Boutique', 'Manju Fashion Hub', 'Lakshmi Tailors']);
    expect(screen.getByRole('button', { name: 'Filters, 1 applied' })).toBeInTheDocument();
  });

  it('Book Now → boutique (step 1) → add a service → Continue → Choose Design (step 2) → Book Appointment (step 3) → MB1045', async () => {
    const user = userEvent.setup();
    renderApp('/tailoring');
    await h1('Book Tailor');
    await user.click(screen.getByRole('link', { name: 'Book Now at Ritu Designer Studio' }));

    // Step 1 · pick services at the boutique (photos first, services second).
    expect(await h1('Ritu Designer Studio')).toBeInTheDocument();
    expect(location()).toBe('/boutiques/ritu-designer-studio?tab=services');
    expectCurrentStep('Select Tailor');
    expect(screen.getByRole('tab', { name: 'Services' })).toHaveAttribute('aria-selected', 'true');
    const footer = screen.getByTestId('sticky-footer');
    await user.click(screen.getByRole('button', { name: 'Add Gown' }));
    expect(within(footer).getByText('3 items · Ritu Designer Studio')).toBeInTheDocument();
    await user.click(within(footer).getByRole('button', { name: 'Continue' }));

    // Step 2 · Choose Design (no measurements).
    expect(await h1('Choose Design')).toBeInTheDocument();
    expect(location()).toBe('/book');
    expectCurrentStep('Choose Design');
    expect(screen.queryByRole('textbox', { name: /in inches/ })).toBeNull();
    await user.click(screen.getByRole('button', { name: 'Next: Book Appointment' }));

    // Step 3 · Book Appointment.
    expect(await h1('Book Appointment')).toBeInTheDocument();
    expectCurrentStep('Book Appointment');
    await user.click(within(screen.getByTestId('sticky-footer')).getByRole('button', { name: 'Review Booking' }));

    // Review (coupon + estimate) → confirm the free booking request.
    expect(await h1('Review Booking')).toBeInTheDocument();
    await user.click(within(screen.getByTestId('sticky-footer')).getByRole('button', { name: 'Confirm booking' }));

    expect(await h1('Booking request sent')).toBeInTheDocument();
    expect(location()).toBe('/orders/MB1045/confirmed');
    expect(screen.getByText('#MB1045')).toBeInTheDocument();
    expect(screen.getByText(/Waiting for Ritu Designer Studio to accept/)).toBeInTheDocument();
  });
});
