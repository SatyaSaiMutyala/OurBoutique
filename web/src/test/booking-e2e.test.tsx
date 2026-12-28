import { screen, waitFor, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { describe, expect, it } from 'vitest';
import { renderApp, setViewport, VIEWPORTS } from './renderApp';

/**
 * Client-demo journeys, end to end: boutique → design → visit → review (coupon, no platform fee)
 * → confirm → the new order in My orders → its Track page. The design step never asks for a
 * neck or sleeve style — the tailor discusses those at the home visit.
 */

const location = () => screen.getByTestId('location').getAttribute('data-location');
const first = <T,>(items: T[]) => items[0];

function expectNoNeckOrSleeveQuestion() {
  expect(screen.queryByText(/neck style|sleeve style/i)).toBeNull();
  expect(screen.queryByRole('radiogroup', { name: /neck|sleeve/i })).toBeNull();
  expect(screen.queryByRole('group', { name: /neck|sleeve/i })).toBeNull();
  expect(screen.queryByRole('button', { name: /^(Round|Boat|V neck|Sweetheart|Sleeveless|Elbow|Puff)$/ })).toBeNull();
}

async function signInWithOtp(user: ReturnType<typeof userEvent.setup>) {
  const phone = await screen.findByRole('textbox', { name: /mobile|phone/i });
  await user.type(phone, '9876543210');
  await user.click(screen.getByRole('button', { name: /Get OTP/i }));
  await user.click(await screen.findByLabelText('Digit 1', {}, { timeout: 3000 }));
  await user.keyboard('1234');
}

describe('booking journey · desktop (end to end)', () => {
  it('boutique → design & visit → review with coupon → confirm → My orders → track', async () => {
    setViewport(VIEWPORTS.desktop);
    const user = userEvent.setup();
    renderApp('/boutiques/sri-vani');

    // Boutique page: Photos first, then Services with the cart.
    expect(await screen.findByRole('heading', { level: 1, name: 'Sri Vani Boutique' })).toBeInTheDocument();
    const tabs = screen.getByRole('tablist', { name: 'Boutique sections' });
    await user.click(within(tabs).getByRole('tab', { name: /Services/ }));
    expect(await screen.findByRole('heading', { name: 'Services & prices' })).toBeInTheDocument();
    for (const name of ['Reviews', 'About']) {
      await user.click(within(tabs).getByRole('tab', { name: new RegExp(name) }));
    }
    expect(await screen.findByRole('heading', { name: 'About Sri Vani Boutique' })).toBeInTheDocument();

    const cta = (await screen.findAllByRole('link', { name: /^Continue/i })).find(a => a.getAttribute('href') === '/book');
    await user.click(cta!);

    // /book: design (reference photo + notes) and visit — no neck / sleeve questions.
    expect(await screen.findByRole('heading', { level: 2, name: 'Design' })).toBeInTheDocument();
    expect(location()).toBe('/book');
    expectNoNeckOrSleeveQuestion();
    expect(screen.getAllByText(/As per reference photo/).length).toBeGreaterThan(0);
    await user.click(first(screen.getAllByRole('link', { name: /^Continue/i })));

    // Review: items / visit / design rows with sensible edit links, coupon, bill without platform fee.
    expect(await screen.findByText(/Review your booking/i)).toBeInTheDocument();
    expect(location()).toBe('/book/review');
    expectNoNeckOrSleeveQuestion();
    expect(screen.getByRole('link', { name: 'Edit items' })).toHaveAttribute('href', '/boutiques/sri-vani?tab=services');
    expect(screen.getByRole('link', { name: 'Change home visit' })).toHaveAttribute('href', '/book#schedule');
    expect(screen.getByRole('link', { name: 'Edit design' })).toHaveAttribute('href', '/book#design');
    expect(screen.getAllByText('As per reference photo').length).toBeGreaterThan(0);
    expect(screen.queryByText(/platform fee/i)).toBeNull();
    // Priya has booked before, so FIRST100 isn't for her; BRIDE (₹100 off) is. Lower case works too.
    await user.type(screen.getByRole('textbox', { name: 'Coupon code' }), 'bride');
    await user.click(screen.getByRole('button', { name: 'Apply' }));
    expect(await screen.findByText('BRIDE applied')).toBeInTheDocument();
    expect(screen.getAllByText(/₹1,400/).length).toBeGreaterThan(0);

    await user.click(first(screen.getAllByRole('button', { name: /Confirm booking/i })));

    // Confirmed: a free booking *request* — the boutique accepts next, payment only after measurements.
    expect(await screen.findByText(/Booking request sent, Priya!/i, {}, { timeout: 3000 })).toBeInTheDocument();
    expect(location()).toBe('/orders/MB1045/confirmed');
    expect(screen.queryByText(/platform fee/i)).toBeNull();

    // My orders lists the new booking first, awaiting the boutique, with a View → track link.
    await user.click(first(screen.getAllByRole('link', { name: /My orders/i })));
    await waitFor(() => expect(location()).toBe('/account/orders'));
    const row = (await screen.findByText('#MB1045')).closest('li')!;
    expect(within(row).getByText('Blouse × 2 · Sri Vani Boutique')).toBeInTheDocument();
    expect(within(row).getAllByText(/Awaiting boutique|Visit Wed, 3 Dec/).length).toBeGreaterThan(0);
    expect(within(row).queryByRole('link', { name: /^Pay/ })).toBeNull();
    await user.click(within(row).getByRole('link', { name: /View order MB1045|Track order MB1045/ }));

    // Track: the order with its design line and the tailor measuring at the visit; payment comes later.
    await waitFor(() => expect(location()).toBe('/orders/MB1045'));
    expect(await screen.findByText(/Your tailor takes measurements at the home visit/)).toBeInTheDocument();
    expect(screen.getAllByText(/As per reference photo/).length).toBeGreaterThan(0);
    expect(screen.getAllByText(/Pay 40% in the app after measurements/).length).toBeGreaterThan(0);
    expect(screen.queryByRole('link', { name: /^Pay now$/ })).toBeNull();
    expect(screen.getByRole('button', { name: /^Cancel booking$/i })).toBeInTheDocument();
  });

  it('sends a signed-out customer to login and back to booking', async () => {
    setViewport(VIEWPORTS.desktop);
    const user = userEvent.setup();
    renderApp('/logout');
    await waitFor(() => expect(location()).toBe('/'));
    await user.click(first(await screen.findAllByRole('link', { name: 'Explore Sri Vani Boutique' })));
    expect(await screen.findByRole('heading', { level: 1, name: 'Sri Vani Boutique' })).toBeInTheDocument();
    const cta = (await screen.findAllByRole('link', { name: /^Continue/i })).find(a => a.getAttribute('href') === '/book');
    await user.click(cta!);

    await waitFor(() => expect(location()).toBe('/login?next=%2Fbook'));
    await signInWithOtp(user);
    await waitFor(() => expect(location()).toBe('/book'), { timeout: 3000 });
    expect(await screen.findByRole('heading', { level: 2, name: 'Design' })).toBeInTheDocument();
  });
});

describe('booking journey · phone (end to end)', () => {
  it('boutique → Choose Design → Book Appointment → Review → confirm → My Orders → track', async () => {
    setViewport(VIEWPORTS.phone);
    const user = userEvent.setup();
    renderApp('/boutiques/sri-vani?tab=services');

    // `?tab=services` opens Services directly; Continue goes to the design step.
    expect(await screen.findByRole('tab', { name: /Services/, selected: true })).toBeInTheDocument();
    await user.click(within(screen.getByTestId('sticky-footer')).getByRole('button', { name: 'Continue' }));

    expect(await screen.findByRole('heading', { level: 1, name: 'Choose Design' })).toBeInTheDocument();
    expect(location()).toBe('/book');
    expectNoNeckOrSleeveQuestion();
    await user.click(screen.getByRole('button', { name: 'Next: Book Appointment' }));

    expect(await screen.findByRole('heading', { level: 1, name: 'Book Appointment' })).toBeInTheDocument();
    await user.click(screen.getByRole('radio', { name: 'Thu, 4 Dec' }));
    await user.click(screen.getByRole('radio', { name: '10:00 AM' }));
    await user.click(within(screen.getByTestId('sticky-footer')).getByRole('button', { name: 'Review Booking' }));

    // Review: design summary, coupon, estimate without platform fee.
    expect(await screen.findByRole('heading', { level: 1, name: 'Review Booking' })).toBeInTheDocument();
    expect(location()).toBe('/book/review');
    expectNoNeckOrSleeveQuestion();
    expect(screen.getByText('As per reference photo')).toBeInTheDocument();
    expect(screen.getByText('Thu, 4 Dec · 10:00 AM')).toBeInTheDocument();
    expect(screen.queryByText(/platform fee/i)).toBeNull();
    await user.type(screen.getByRole('textbox', { name: 'Coupon code' }), 'BRIDE');
    await user.click(screen.getByRole('button', { name: 'Apply' }));
    expect(await screen.findByText('BRIDE applied')).toBeInTheDocument();
    await user.click(within(screen.getByTestId('sticky-footer')).getByRole('button', { name: 'Confirm booking' }));

    expect(await screen.findByRole('heading', { level: 1, name: 'Booking request sent' })).toBeInTheDocument();
    expect(location()).toBe('/orders/MB1045/confirmed');
    await user.click(within(screen.getByTestId('sticky-footer')).getByRole('button', { name: 'Track Order' }));

    // Track: requested (or already accepted by the demo boutique); back goes to My Orders.
    await waitFor(() => expect(location()).toBe('/orders/MB1045'));
    expect(await screen.findByText(/Your tailor takes measurements at the home visit/)).toBeInTheDocument();
    expect(screen.queryByRole('link', { name: /^Pay / })).toBeNull();
    await user.click(screen.getByRole('button', { name: 'Back' }));
    await waitFor(() => expect(location()).toBe('/account/orders'));

    // My Orders: the new booking is listed and its title opens tracking.
    const card = await screen.findByRole('link', { name: 'Blouse × 2 · Sri Vani, order #MB1045' });
    expect(card).toHaveAttribute('href', '/orders/MB1045');
    await user.click(card);
    await waitFor(() => expect(location()).toBe('/orders/MB1045'));
  });
});
