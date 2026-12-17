import { screen, waitFor, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { beforeEach, describe, expect, it } from 'vitest';
import { renderApp, setViewport, VIEWPORTS } from '../renderApp';

const location = () => screen.getByTestId('location').getAttribute('data-location');

describe('phone UI · orders (track, pay, delivered)', () => {
  beforeEach(() => setViewport(VIEWPORTS.phone));

  it('tracks MB1024 out for delivery: ETA banner, call partner, confirm CTA', async () => {
    renderApp('/orders/MB1024');
    expect(await screen.findByRole('heading', { level: 1, name: 'Order #MB1024' })).toBeInTheDocument();
    expect(within(screen.getByRole('region', { name: 'Order status' })).getByRole('heading', { name: 'Arriving in ~20 mins' })).toBeInTheDocument();
    expect(screen.getByTestId('mobile-shell')).toBeInTheDocument();
        expect(screen.getByText('Ramesh is on the way')).toBeInTheDocument();
    expect(screen.getByRole('link', { name: 'Call Ramesh' })).toHaveAttribute('href', 'tel:+919700011223');
    expect(screen.getByRole('link', { name: /I’ve received it · Confirm/ })).toHaveAttribute('href', '/orders/MB1024/delivered');
    expect(screen.getByRole('link', { name: 'Help' })).toHaveAttribute('href', '/account/help');
    expect(screen.getByRole('heading', { name: 'Your fabric' })).toBeInTheDocument();
    // The tailor's measurements from the home visit, one card per person with every row.
    expect(screen.getByRole('heading', { name: 'Your measurements' })).toBeInTheDocument();
    expect(screen.getByText('Taken by Lakshmi Devi · Wed, 3 Dec · 4:30 PM')).toBeInTheDocument();
    const priya = screen.getByRole('region', { name: "Priya's measurements" });
    const amma = screen.getByRole('region', { name: "Amma's measurements" });
    expect(within(priya).getAllByRole('term')).toHaveLength(8);
    expect(within(priya).getByText('Hip').nextElementSibling).toHaveTextContent('38 in');
    expect(within(amma).getByText('Hip').nextElementSibling).toHaveTextContent('40 in');
    expect(screen.getByLabelText('Out, in progress')).toBeInTheDocument();
    expect(screen.queryByRole('button', { name: /Cancel booking/i })).toBeNull();
    expect(screen.getAllByRole('heading', { level: 1 })).toHaveLength(1);
  });

  it('tracks MB1031 visit scheduled: visit code, tailor, cancel + reschedule', async () => {
    renderApp('/orders/MB1031');
    expect(await screen.findByText('Tailor visit · Tue, 9 Dec')).toBeInTheDocument();
    expect(screen.getByText('TV1031')).toBeInTheDocument();
    expect(screen.getByRole('button', { name: 'Chat with Manju Rani' })).toBeInTheDocument();
    expect(screen.getByRole('link', { name: 'Call Manju Rani' })).toHaveAttribute('href', expect.stringMatching(/^tel:\+91/));
    expect(screen.getByRole('button', { name: 'Copy code' })).toBeInTheDocument();
    expect(screen.getByRole('button', { name: 'Cancel booking' })).toBeInTheDocument();
    expect(screen.getByRole('button', { name: 'Reschedule visit' })).toBeInTheDocument();
    expect(screen.getByText('Accepted by Manju Fashion Hub')).toBeInTheDocument();
    // Not measured yet: a note instead of the measurements section.
    expect(screen.getByRole('note')).toHaveTextContent('Your tailor takes measurements at the home visit');
    expect(screen.queryByRole('heading', { name: 'Your measurements' })).toBeNull();
  });

  it('tracks MB0987 delivered without a footer action', async () => {
    renderApp('/orders/MB0987');
    expect(await screen.findByText(/Delivered on 18 Nov · Free alteration within 7 days/)).toBeInTheDocument();
    expect(screen.getByText('Delivered · 18 Nov')).toBeInTheDocument();
    expect(screen.queryByTestId('sticky-footer')).toBeNull();
  });

  it('pays MB1039 after measurements → track shows stitching / fabric collected', async () => {
    const user = userEvent.setup();
    renderApp('/orders/MB1039');
    expect(await screen.findByText('Measurements done')).toBeInTheDocument();
    expect(screen.getByText('Final bill')).toBeInTheDocument();
    await user.click(screen.getByRole('link', { name: 'Pay ₹1,500' }));

    expect(await screen.findByRole('heading', { level: 1, name: 'Pay for stitching' })).toBeInTheDocument();
    expect(screen.getByText('Paying Trendy Stitches')).toBeInTheDocument();
    expect(screen.getByText(/took your measurements on/)).toBeInTheDocument();
    expect(screen.getAllByRole('heading', { level: 1 })).toHaveLength(1);
    expect(screen.getByText('Total to pay')).toBeInTheDocument();
    expect(screen.queryByText(/Platform fee/i)).toBeNull();
    await user.click(screen.getByRole('radio', { name: /Google Pay/ }));
    expect(screen.getByRole('radio', { name: /Google Pay/ })).toHaveAttribute('aria-checked', 'true');
    await user.click(screen.getByRole('button', { name: /Pay ₹1,500 with Google Pay/ }));

    await waitFor(() => expect(location()).toBe('/orders/MB1039'));
    expect(await screen.findByText('Stitching in progress')).toBeInTheDocument();
    expect(screen.getByText(/Fabric collected · 10% · Paid ₹1,500/)).toBeInTheDocument();
    expect(screen.getByText('₹1,500 paid · stitching has started')).toBeInTheDocument();
    expect(screen.getByText('Payment done')).toBeInTheDocument();
  });

  it('shows "nothing to pay" for an order that is not awaiting payment', async () => {
    renderApp('/orders/MB1024/pay');
    expect(await screen.findByRole('heading', { name: 'Nothing to pay right now' })).toBeInTheDocument();
    expect(screen.getByRole('link', { name: /Track this order/ })).toHaveAttribute('href', '/orders/MB1024');
  });

  it('cancels MB1031 through the bottom sheet', async () => {
    const user = userEvent.setup();
    renderApp('/orders/MB1031');
    await user.click(await screen.findByRole('button', { name: 'Cancel booking' }));
    const sheet = await screen.findByRole('dialog', { name: 'Cancel booking?' });
    expect(within(sheet).getByText(/Nothing has been charged/)).toBeInTheDocument();
    await user.click(within(sheet).getByRole('button', { name: 'Yes, cancel' }));

    expect(screen.queryByRole('dialog')).toBeNull();
    expect(await screen.findByText('Booking #MB1031 cancelled · nothing was charged')).toBeInTheDocument();
    expect(screen.getAllByText('Booking cancelled').length).toBeGreaterThan(0);
    expect(screen.getByRole('link', { name: 'Book again' })).toHaveAttribute('href', '/boutiques/manju-fashion-hub?tab=services');
    expect(screen.queryByRole('button', { name: 'Cancel booking' })).toBeNull();
  });

  it('keeps the booking when the sheet is dismissed', async () => {
    const user = userEvent.setup();
    renderApp('/orders/MB1031');
    await user.click(await screen.findByRole('button', { name: 'Cancel booking' }));
    await user.click(within(await screen.findByRole('dialog')).getByRole('button', { name: 'Keep booking' }));
    expect(screen.queryByRole('dialog')).toBeNull();
    expect(screen.getByText('Tailor visit · Tue, 9 Dec')).toBeInTheDocument();
  });

  it('confirms MB1024 delivery → rates → done', async () => {
    const user = userEvent.setup();
    renderApp('/orders/MB1024/delivered');
    expect(await screen.findByRole('heading', { level: 1, name: 'Confirm delivery' })).toBeInTheDocument();
    expect(screen.getByText('Already paid')).toBeInTheDocument();
    expect(screen.getByText('Delivered by Ramesh')).toBeInTheDocument();

    // "All items received" is required.
    const received = screen.getByRole('checkbox', { name: 'All items received' });
    await user.click(received);
    await user.click(screen.getByRole('button', { name: 'Confirm Delivery' }));
    expect(await screen.findByText('Please confirm you received all items')).toBeInTheDocument();
    await user.click(received);
    await user.click(screen.getByRole('button', { name: 'Confirm Delivery' }));

    expect(await screen.findByRole('heading', { level: 1, name: 'Order delivered' })).toBeInTheDocument();
    expect(location()).toBe('/orders/MB1024/delivered?step=rate');
    expect(screen.getByText('Loved it!')).toBeInTheDocument();
    await user.click(screen.getByRole('radio', { name: '5 stars' }));
    expect(screen.getByText('Excellent!')).toBeInTheDocument();
    await user.click(screen.getByRole('button', { name: 'Submit Rating' }));

    await waitFor(() => expect(location()).toBe('/account/orders'));
    expect(await screen.findByText('Thanks for rating Sri Vani Boutique!')).toBeInTheDocument();
  });

  it('shows the thank-you for an order that is already delivered and rated', async () => {
    renderApp('/orders/MB0987/delivered');
    expect(await screen.findByText('Thanks for rating Ritu Designer Studio')).toBeInTheDocument();
    expect(screen.getByRole('img', { name: 'Rated 5 out of 5' })).toBeInTheDocument();
  });

  it('explains when an order is not out for delivery yet', async () => {
    renderApp('/orders/MB1039/delivered');
    expect(await screen.findByRole('heading', { name: 'This order isn’t out for delivery yet' })).toBeInTheDocument();
  });

  it('shows an app-styled not-found state for an unknown order', async () => {
    renderApp('/orders/MB0000');
    expect(await screen.findByRole('heading', { name: 'Order not found' })).toBeInTheDocument();
    expect(screen.getByText('#MB0000')).toBeInTheDocument();
    expect(screen.getByRole('link', { name: /Go to my orders/ })).toHaveAttribute('href', '/account/orders');
    expect(screen.getByTestId('mobile-shell')).toBeInTheDocument();
  });
});
