import { screen, waitFor, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { describe, expect, it } from 'vitest';
import { renderApp, setViewport, VIEWPORTS } from './renderApp';

const first = <T,>(items: T[]) => items[0];

describe('customer flows', () => {
  it('books for free: boutique → measurements → review → request sent → boutique accepts → cancel', async () => {
    setViewport(VIEWPORTS.desktop);
    const user = userEvent.setup();
    renderApp('/boutiques/sri-vani');

    await user.click(first(await screen.findAllByText(/Continue to measurements/i)));
    expect(await screen.findByText(/’s measurements/i)).toBeInTheDocument();
    // Free booking: no advance anywhere.
    expect(screen.queryByText(/40%|advance|₹690/i)).toBeNull();
    // Contract pricing: Blouse × 2 ₹1,400 + home visit ₹100 = ₹1,500 (no platform fee).
    expect(screen.getAllByText(/₹1,500/).length).toBeGreaterThan(0);
    expect(screen.queryByText(/Platform fee/i)).toBeNull();

    await user.click(first(screen.getAllByRole('link', { name: /^Continue/i })));
    expect(await screen.findByText(/Review your booking/i)).toBeInTheDocument();

    await user.click(first(screen.getAllByRole('button', { name: /Confirm booking/i })));
    // New bookings are requests until the boutique accepts (demo: after DEMO_PARTNER_ACCEPTS_AFTER_MS).
    expect(await screen.findByText(/Booking request sent, Priya!/i, {}, { timeout: 3000 })).toBeInTheDocument();
    expect(screen.getByText(/Waiting for Sri Vani Boutique to accept — usually under 15 minutes/i)).toBeInTheDocument();
    expect(screen.getAllByText(/MB1045/).length).toBeGreaterThan(0);
    expect(screen.getAllByText('TV1045').length).toBeGreaterThan(0);
    expect(screen.queryByText(/₹690 paid/i)).toBeNull();

    expect(await screen.findByText(/Booking confirmed, Priya!/i, {}, { timeout: 6000 })).toBeInTheDocument();
    expect(await screen.findByText(/Sri Vani Boutique accepted your booking · visit/i)).toBeInTheDocument();

    const trackNew = screen.getAllByRole('link', { name: /Track order/i }).find(a => a.getAttribute('href') === '/orders/MB1045');
    expect(trackNew).toBeDefined();
    await user.click(trackNew!);
    expect(await screen.findByText(/Accepted by Sri Vani Boutique/i)).toBeInTheDocument();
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

  it('pays the full bill after measurements, then stitching starts', async () => {
    setViewport(VIEWPORTS.laptop);
    const user = userEvent.setup();
    renderApp('/orders/MB1039/pay');

    // Anarkali ₹1,500 → home visit Free → ₹1,500 (contract quote).
    await user.click(first(await screen.findAllByRole('button', { name: /^Pay ₹1,500/ })));
    await waitFor(() => expect(screen.getAllByText(/Stitching in progress/i).length).toBeGreaterThan(0), { timeout: 3000 });
    // customerPay → fabricCollected: the work progress is shown.
    expect(screen.getAllByText(/Fabric collected · 10%/).length).toBeGreaterThan(0);
    expect(screen.getAllByText(/₹1,500/).length).toBeGreaterThan(0);
  });

  it('confirms delivery and rating (no payment on delivery)', async () => {
    setViewport(VIEWPORTS.laptop);
    const user = userEvent.setup();
    renderApp('/orders/MB1024/delivered');
    const submit = first(await screen.findAllByRole('button', { name: /^Confirm delivery/i }));
    expect(screen.queryByText(/balance/i)).toBeNull();
    await user.click(submit);
    expect(await screen.findByText(/Please rate your tailor/i)).toBeInTheDocument();

    await user.click(first(screen.getAllByRole('radio', { name: /^5 stars$/i })));
    await user.click(submit);
    expect(await screen.findByText(/Thanks, Priya!/i)).toBeInTheDocument();
  });

  it('logs out, protects pages, and signs back in with OTP', async () => {
    setViewport(VIEWPORTS.laptop);
    const user = userEvent.setup();
    renderApp('/account');

    await user.click(first(await screen.findAllByRole('button', { name: /Logout/i })));
    expect(await screen.findByText(/What would you like stitched\?/i)).toBeInTheDocument();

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
