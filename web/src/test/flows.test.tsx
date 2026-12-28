import { screen, waitFor, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { describe, expect, it } from 'vitest';
import { renderApp, setViewport, VIEWPORTS } from './renderApp';
import { partnerStep } from './fakeOrders';

const first = <T,>(items: T[]) => items[0];

/** No people pickers, measurement inputs, size presets or "re-measure" copy on the booking pages. */
function expectNoMeasurementsUi() {
  expect(screen.queryByText(/’s measurements/i)).toBeNull();
  expect(screen.queryByRole('button', { name: /Add person|Video guide/i })).toBeNull();
  expect(screen.queryByRole('spinbutton')).toBeNull();
  expect(screen.queryByText(/re-measure/i)).toBeNull();
}

describe('customer flows', () => {
  it('books for free without measurements: boutique → design & visit → review → request sent → boutique accepts → cancel', async () => {
    setViewport(VIEWPORTS.desktop);
    const user = userEvent.setup();
    renderApp('/boutiques/sri-vani');

    const cta = (await screen.findAllByRole('link', { name: /^Continue/i })).find(a => a.getAttribute('href') === '/book');
    expect(cta).toBeDefined();
    await user.click(cta!);
    // /book: Design + Schedule visit only — the tailor measures at the home visit.
    expect(await screen.findByRole('heading', { level: 2, name: 'Design' })).toBeInTheDocument();
    expect(screen.getByText(/Your tailor measures you at the home visit — free/)).toBeInTheDocument();
    expectNoMeasurementsUi();
    const stepper = screen.getByRole('list', { name: 'Booking progress' });
    expect(within(stepper).queryByText(/Measurements/i)).toBeNull();
    expect(within(stepper).getByText('Design')).toBeInTheDocument();
    expect(within(stepper).getByText('Schedule visit')).toBeInTheDocument();
    // Design level per item (the admin's levels; this boutique's charges). Basic is included.
    expect(screen.getByRole('radio', { name: 'Blouse: Basic Design, Included' })).toHaveAttribute('aria-checked', 'true');
    expect(screen.getByRole('radio', { name: 'Blouse: Medium Design, + ₹200' })).toBeInTheDocument();
    // Contract pricing: Blouse × 2 ₹1,400 + home visit ₹100 = ₹1,500 (no platform fee).
    expect(screen.getAllByText(/₹1,500/).length).toBeGreaterThan(0);
    // Free booking now: 40% after measurements, the rest at delivery.
    expect(screen.getAllByText(/after the tailor measures you/).length).toBeGreaterThan(0);
    // Medium design: 2 × (₹700 + ₹200) = ₹1,800 → home visit free → ₹1,800
    await user.click(screen.getByRole('radio', { name: 'Blouse: Medium Design, + ₹200' }));
    expect(screen.getAllByText(/₹1,800/).length).toBeGreaterThan(0);
    expect(screen.getAllByText('₹900 each').length).toBeGreaterThan(0);
    await user.click(screen.getByRole('radio', { name: 'Blouse: Basic Design, Included' }));
    expect(screen.getAllByText(/₹1,500/).length).toBeGreaterThan(0);
    expect(screen.queryByText(/Platform fee/i)).toBeNull();

    await user.click(first(screen.getAllByRole('link', { name: /^Continue/i })));
    expect(await screen.findByText(/Review your booking/i)).toBeInTheDocument();
    expect(screen.queryByText(/People & measurements/i)).toBeNull();
    expectNoMeasurementsUi();

    await user.click(first(screen.getAllByRole('button', { name: /Confirm booking/i })));
    // New bookings are requests until the boutique accepts in the partner app.
    expect(await screen.findByText(/Booking request sent, Priya!/i, {}, { timeout: 3000 })).toBeInTheDocument();
    expect(screen.getByText(/Waiting for Sri Vani Boutique to accept — usually under 15 minutes/i)).toBeInTheDocument();
    expect(screen.getAllByText(/MB1045/).length).toBeGreaterThan(0);
    expect(screen.getAllByText('TV1045').length).toBeGreaterThan(0);
    expect(screen.queryByText(/₹690 paid/i)).toBeNull();

    // The boutique accepts; the site shows it when she comes back to the tab (no polling).
    partnerStep('MB1045', { type: 'partnerAccept' });
    window.dispatchEvent(new Event('focus'));
    expect(await screen.findByText(/Booking confirmed, Priya!/i, {}, { timeout: 6000 })).toBeInTheDocument();

    const trackNew = screen.getAllByRole('link', { name: /Track order/i }).find(a => a.getAttribute('href') === '/orders/MB1045');
    expect(trackNew).toBeDefined();
    await user.click(trackNew!);
    expect(await screen.findByText(/Accepted by Sri Vani Boutique/i)).toBeInTheDocument();
    // Booked for the customer herself; measurements come at the visit.
    expect(screen.getByText(/Your tailor takes measurements at the home visit/)).toBeInTheDocument();
    expect(screen.queryByText('Your measurements')).toBeNull();
    await user.click(screen.getByRole('button', { name: /^Cancel booking$/i }));
    const dialog = await screen.findByRole('dialog', { name: /Cancel this booking\?/i });
    expect(within(dialog).getByText(/nothing has been charged/i)).toBeInTheDocument();
    await user.click(within(dialog).getByRole('button', { name: /^Cancel booking$/i }));

    expect((await screen.findAllByText(/^Booking cancelled$/i)).length).toBeGreaterThan(0);
    expect(screen.getAllByText(/Nothing was charged/i).length).toBeGreaterThan(0);
    expect(screen.getByRole('link', { name: /Book again/i })).toBeInTheDocument();
    expect(screen.queryByRole('button', { name: /^Cancel booking$/i })).toBeNull();
  });

  it('offers free cancellation only before measurements', async () => {
    setViewport(VIEWPORTS.laptop);
    renderApp('/orders/MB1024');
    expect((await screen.findAllByText(/Arriving in ~20 minutes/i)).length).toBeGreaterThan(0);
    expect(screen.queryByRole('button', { name: /Cancel booking/i })).toBeNull();
  });

  it('lets the customer cancel an accepted booking (visit scheduled)', async () => {
    setViewport(VIEWPORTS.laptop);
    const user = userEvent.setup();
    renderApp('/orders/MB1031');
    await user.click(await screen.findByRole('button', { name: /^Cancel booking$/i }));
    const dialog = await screen.findByRole('dialog');
    await user.click(within(dialog).getByRole('button', { name: /Keep booking/i }));
    await waitFor(() => expect(screen.queryByRole('dialog')).toBeNull());
    expect(screen.getAllByText(/Tailor visits Tue, 9 Dec/i).length).toBeGreaterThan(0);
  });

  it('pays the 40% advance after measurements, then stitching starts', async () => {
    setViewport(VIEWPORTS.laptop);
    const user = userEvent.setup();
    renderApp('/orders/MB1039/pay');

    // Anarkali ₹1,500 → home visit Free → ₹1,500 (contract quote) → 40% = ₹600 now, ₹900 at delivery.
    expect((await screen.findAllByText(/40% advance of the final bill/)).length).toBeGreaterThan(0);
    expect(screen.getByText('At delivery (online or cash)')).toBeInTheDocument();
    await user.click(first(await screen.findAllByRole('button', { name: /^Pay ₹600/ })));
    // The payment is recorded on the server, then the lazily loaded Track page chunk renders —
    // on a cold, busy worker that can take a few seconds, so wait on the navigation first with a generous timeout.
    await waitFor(() => expect(screen.getByTestId('location')).toHaveAttribute('data-location', '/orders/MB1039'), { timeout: 10000 });
    expect((await screen.findAllByText(/Stitching in progress/i, {}, { timeout: 10000 })).length).toBeGreaterThan(0);
    // customerPay → fabricCollected: the work progress is shown.
    expect(screen.getAllByText(/Fabric collected · 10%/).length).toBeGreaterThan(0);
    expect(screen.getAllByText(/40% advance ₹600/).length).toBeGreaterThan(0);
  });

  it('settles the balance at delivery (cash), then confirms delivery and rating', async () => {
    setViewport(VIEWPORTS.laptop);
    const user = userEvent.setup();
    renderApp('/orders/MB1024/delivered');
    const submit = first(await screen.findAllByRole('button', { name: /^Confirm delivery/i }));
    expect(screen.getByText('Balance due')).toBeInTheDocument();
    // The balance has to be settled first.
    await user.click(first(screen.getAllByRole('radio', { name: /^5 stars$/i })));
    await user.click(submit);
    expect(await screen.findByText('Please pay the ₹900 balance first — online, or choose cash.')).toBeInTheDocument();
    await user.click(screen.getByRole('button', { name: 'Pay cash to delivery partner' }));
    expect(await screen.findByText('Give ₹900 to the delivery partner, then confirm delivery.')).toBeInTheDocument();
    await user.click(submit);
    expect(await screen.findByText(/Thanks, Priya!/i)).toBeInTheDocument();
  });

  it('asks for a rating before confirming', async () => {
    setViewport(VIEWPORTS.laptop);
    const user = userEvent.setup();
    renderApp('/orders/MB1024/delivered');
    await user.click(await screen.findByRole('button', { name: 'Pay cash to delivery partner' }));
    const submit = first(await screen.findAllByRole('button', { name: /^Confirm delivery/i }));
    await user.click(submit);
    expect(await screen.findByText(/Please rate your tailor/i)).toBeInTheDocument();

    await user.click(first(screen.getAllByRole('radio', { name: /^5 stars$/i })));
    await user.click(submit);
    expect(await screen.findByText(/Thanks, Priya!/i)).toBeInTheDocument();
  });

  it('tracks MB1024 with the tailor’s measurements for Priya and Amma', async () => {
    setViewport(VIEWPORTS.laptop);
    renderApp('/orders/MB1024');
    expect(await screen.findByText('Your measurements')).toBeInTheDocument();
    expect(screen.getByText('Taken by Lakshmi Devi · Wed, 3 Dec · 4:30 PM')).toBeInTheDocument();
    const priya = screen.getByRole('region', { name: "Priya's measurements" });
    const amma = screen.getByRole('region', { name: "Amma's measurements" });
    expect(within(priya).getAllByRole('term')).toHaveLength(8);
    expect(within(priya).getByText('Bust / Chest').nextElementSibling).toHaveTextContent('36 in');
    expect(within(priya).getByText('Neck depth front').nextElementSibling).toHaveTextContent('6 in');
    expect(within(amma).getByText('Bust / Chest').nextElementSibling).toHaveTextContent('38 in');
    expect(within(amma).getByText('Neck depth front').nextElementSibling).toHaveTextContent('7 in');
    expect(screen.queryByText(/Your tailor takes measurements at the home visit/)).toBeNull();
  });

  it('shows the visit note on MB1031 before the tailor has measured', async () => {
    setViewport(VIEWPORTS.laptop);
    renderApp('/orders/MB1031');
    expect(await screen.findByText(/Your tailor takes measurements at the home visit/)).toBeInTheDocument();
    expect(screen.queryByText('Your measurements')).toBeNull();
  });

  it('shows the tailor’s measurements read-only under Account → measurements', async () => {
    setViewport(VIEWPORTS.laptop);
    renderApp('/account/measurements');
    expect(await screen.findByRole('heading', { level: 2, name: 'My measurements' })).toBeInTheDocument();
    const priya = screen.getByRole('listitem', { name: "Priya's measurements" });
    const amma = screen.getByRole('listitem', { name: "Amma's measurements" });
    expect(within(priya).getByText(/Taken by Lakshmi Devi at your home visit on Wed, 3 Dec · 4:30 PM/)).toBeInTheDocument();
    expect(within(priya).getByRole('link', { name: 'order #MB1024' })).toHaveAttribute('href', '/orders/MB1024');
    expect(within(priya).getByText('36 in')).toBeInTheDocument();
    expect(within(amma).getByText('38 in')).toBeInTheDocument();
    expect(within(priya).getByText('Sleeve length')).toBeInTheDocument();
    expect(screen.queryByRole('button', { name: /Edit|Add person/i })).toBeNull();
    expect(screen.queryByRole('dialog')).toBeNull();
  });

  it('logs out, protects pages, and signs back in with OTP', async () => {
    setViewport(VIEWPORTS.laptop);
    const user = userEvent.setup();
    renderApp('/account');

    await user.click(first(await screen.findAllByRole('button', { name: /Logout/i })));
    expect(await screen.findByRole('heading', { level: 1, name: /Your Complete Fashion Destination/i })).toBeInTheDocument();

    // Header now offers Sign in; protected page redirects to login.
    const header = screen.getByRole('banner');
    await user.click(first(within(header).getAllByRole('link', { name: /Sign in/i })));

    const phone = await screen.findByRole('textbox', { name: /mobile|phone/i });
    await user.type(phone, '12345');
    await user.click(screen.getByRole('button', { name: /Get OTP/i }));
    expect(await screen.findByText(/valid 10-digit mobile number/i)).toBeInTheDocument();

    await user.clear(phone);
    await user.type(phone, '9876543210');
    await user.click(screen.getByRole('button', { name: /Get OTP/i }));
    const digit1 = await screen.findByLabelText('Digit 1', {}, { timeout: 3000 });
    await user.click(digit1);
    await user.keyboard('1234');
    await waitFor(() => expect(screen.queryByLabelText('Digit 1')).toBeNull(), { timeout: 3000 });
  });

  it('filters boutiques from the URL', async () => {
    setViewport(VIEWPORTS.desktop);
    renderApp('/boutiques?fastrack=1');
    expect((await screen.findAllByText(/match your filters/i)).length).toBeGreaterThan(0);
    expect(screen.queryByText('Ritu Designer Studio')).toBeNull();
    expect(screen.getAllByText('Sri Vani Boutique').length).toBeGreaterThan(0);
  });
});
