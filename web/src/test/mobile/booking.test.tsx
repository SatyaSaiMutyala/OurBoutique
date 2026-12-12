import { screen, waitFor, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { describe, expect, it } from 'vitest';
import { renderApp, setViewport, VIEWPORTS } from '../renderApp';

const location = () => screen.getByTestId('location').getAttribute('data-location');

/** No measurement inputs, people pickers, size presets or video guide anywhere on screen. */
function expectNoMeasurementsUi() {
  expect(screen.queryByRole('textbox', { name: /in inches/ })).toBeNull();
  expect(screen.queryByRole('button', { name: /^Size [SMLX]/ })).toBeNull();
  expect(screen.queryByRole('button', { name: /Add person|Video guide|Save & Choose Design/ })).toBeNull();
  expect(screen.queryByText(/re-measure/i)).toBeNull();
}
const h1 = (name: string | RegExp) => screen.findByRole('heading', { level: 1, name });

describe('phone booking (app screens)', () => {
  it('books for free without any measurements UI: design → visit → booking request sent (MB1045)', async () => {
    setViewport(VIEWPORTS.phone);
    const user = userEvent.setup();
    renderApp('/book');

    // Step 1 · Choose design (no measurements step — the tailor measures at the home visit)
    expect(await h1('Choose design')).toBeInTheDocument();
    expect(screen.getByTestId('mobile-shell')).toBeInTheDocument();
    expect(screen.getByRole('progressbar', { name: 'Step 1 of 2' })).toHaveAttribute('aria-valuenow', '50');
    expect(screen.getByText('Step 1 of 2 · for both blouses')).toBeInTheDocument();
    expect(screen.getByText('Your tailor measures you at the home visit — free.')).toBeInTheDocument();
    expectNoMeasurementsUi();

    const neck = screen.getByRole('radiogroup', { name: 'Neck style' });
    await user.click(within(neck).getByRole('radio', { name: 'V neck' }));
    expect(within(neck).getByRole('radio', { name: 'V neck' })).toHaveAttribute('aria-checked', 'true');
    await user.click(screen.getByRole('button', { name: '+ Add lining' }));
    expect(screen.getByRole('textbox', { name: 'Instructions for tailor' })).toHaveValue(
      'Perfect fitting please. Add latkans at the back. Add lining.',
    );
    expect(screen.getByRole('button', { name: '+ Add lining' })).toHaveAttribute('aria-pressed', 'true');

    await user.click(screen.getByRole('button', { name: 'Next: Schedule Visit' }));

    // Step 2 · Schedule visit
    expect(await h1('Schedule home visit')).toBeInTheDocument();
    expect(location()).toBe('/book?step=visit');
    expect(screen.getByText('Step 2 of 2 · tailor measures you at home')).toBeInTheDocument();
    expect(screen.getByRole('progressbar', { name: 'Step 2 of 2' })).toHaveAttribute('aria-valuenow', '100');
    expectNoMeasurementsUi();

    // Header back returns to the design step.
    await user.click(screen.getByRole('button', { name: 'Back' }));
    expect(await h1('Choose design')).toBeInTheDocument();
    expect(location()).toBe('/book?step=design');
    await user.click(screen.getByRole('button', { name: 'Next: Schedule Visit' }));
    expect(await h1('Schedule home visit')).toBeInTheDocument();
    expect(screen.getByRole('radio', { name: '12:00 PM, booked' })).toBeDisabled();
    await user.click(screen.getByRole('radio', { name: '6:00 PM' }));
    await user.click(screen.getByRole('radio', { name: 'Fri, 5 Dec' }));
    const footer = screen.getByTestId('sticky-footer');
    expect(within(footer).getByText('Fri, 5 Dec')).toBeInTheDocument();
    expect(within(footer).getByText('6:00 PM')).toBeInTheDocument();
    expect(screen.getByText(/Booking is free\. Your tailor measures you at the home visit/)).toBeInTheDocument();
    expect(screen.queryByText(/platform fee/i)).toBeNull();

    await user.click(within(footer).getByRole('button', { name: 'Confirm Booking' }));

    // Booking confirmed (request sent — the boutique accepts next)
    expect(await h1('Booking request sent')).toBeInTheDocument();
    expect(location()).toBe('/orders/MB1045/confirmed');
    expect(screen.getByText('#MB1045')).toBeInTheDocument();
    expect(screen.getByText('Fri, 5 Dec · 6:00 PM')).toBeInTheDocument();
    expect(screen.getByText('Free')).toBeInTheDocument();
    expect(screen.getByText('TV1045')).toBeInTheDocument();
    expect(screen.getByText(/Waiting for Sri Vani Boutique to accept/)).toBeInTheDocument();
    expect(screen.queryByText(/platform fee/i)).toBeNull();
    expect(screen.getByRole('link', { name: 'Go to home' })).toHaveAttribute('href', '/');

    await user.click(screen.getByRole('button', { name: 'Track Order' }));
    await waitFor(() => expect(location()).toBe('/orders/MB1045'));
    // The new order is for the customer herself; the tailor adds measurements at the visit.
    expect(await screen.findByText(/Your tailor takes measurements at the home visit/)).toBeInTheDocument();
    expect(screen.queryByRole('heading', { name: 'Your measurements' })).toBeNull();
  });

  it.each(['measurements', 'bogus'])('falls back to the design step for /book?step=%s', async step => {
    setViewport(VIEWPORTS.phone);
    renderApp(`/book?step=${step}`);
    expect(await h1('Choose design')).toBeInTheDocument();
    expect(screen.getByRole('progressbar', { name: 'Step 1 of 2' })).toBeInTheDocument();
    expectNoMeasurementsUi();
  });

  it('reviews, rejects a bad coupon in the snackbar, applies a good one and confirms', async () => {
    setViewport(VIEWPORTS.phone);
    const user = userEvent.setup();
    renderApp('/book/review');

    expect(await h1('Review booking')).toBeInTheDocument();
    expect(screen.getByText('Blouse')).toBeInTheDocument();
    // No measurements card — only a note that the tailor measures at the visit.
    expect(screen.queryByRole('heading', { name: 'Measurements', level: 2 })).toBeNull();
    expect(screen.queryByRole('link', { name: 'Edit measurements' })).toBeNull();
    expect(screen.getByText('Your tailor measures you at the home visit — free')).toBeInTheDocument();
    expectNoMeasurementsUi();
    expect(screen.getByText('Wed, 3 Dec · 4:00 PM')).toBeInTheDocument();
    expect(screen.getByText('Estimated total').nextElementSibling).toHaveTextContent('₹1,500');
    expect(screen.queryByText(/platform fee/i)).toBeNull();

    const input = screen.getByRole('textbox', { name: 'Coupon code' });
    await user.type(input, 'bogus');
    await user.click(screen.getByRole('button', { name: 'Apply' }));
    expect(await screen.findByText('BOGUS is not a valid coupon')).toBeInTheDocument();

    await user.clear(input);
    await user.type(input, 'first100');
    await user.click(screen.getByRole('button', { name: 'Apply' }));
    expect(await screen.findByText('FIRST100 applied')).toBeInTheDocument();
    expect(screen.getByText(/You save ₹100/)).toBeInTheDocument();
    expect(screen.getByText('Estimated total').nextElementSibling).toHaveTextContent('₹1,400');

    await user.click(screen.getByRole('button', { name: 'Remove coupon FIRST100' }));
    expect(await screen.findByText('Coupon removed')).toBeInTheDocument();
    expect(screen.getByRole('textbox', { name: 'Coupon code' })).toBeInTheDocument();

    await user.click(screen.getByRole('button', { name: 'Confirm booking' }));
    expect(await h1('Booking request sent')).toBeInTheDocument();
    expect(location()).toBe('/orders/MB1045/confirmed');
    expect(screen.getByText('#MB1045')).toBeInTheDocument();
  });

  it('shows "Order not found" for an unknown order id', async () => {
    setViewport(VIEWPORTS.phone);
    renderApp('/orders/NOPE/confirmed');
    expect(await h1('Order not found')).toBeInTheDocument();
    expect(screen.getByRole('link', { name: /Go to my orders/ })).toHaveAttribute('href', '/account/orders');
  });
});
