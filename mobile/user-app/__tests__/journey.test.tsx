/**
 * Client-demo journeys, driven by taps through the real navigator:
 *  - a new booking walks EVERY status: request → accepted → measured → paid → stitching stages
 *    → out for delivery → delivered → rated → scratch card in Rewards (the boutique's steps are
 *    made in the fake API, as the partner app would; she pulls to refresh to see each one)
 *  - review step with coupon (no platform fee), visit address picker, category → pre-selected service
 *  - account: saved boutiques, edit profile, addresses, payment methods, help, logout
 */
import { fireEvent, screen } from '@testing-library/react-native';
import { CUSTOMER_MEASUREMENTS, quoteOrder, WORK_STATUSES } from '../src/contract';
import { formatINR } from '../src/utils/format';
import { setDevice } from './helpers/device';
import { partnerStep } from './helpers/fakeOrders';
import { pullToRefresh, renderApp, stackState, tabState } from './helpers/renderApp';
import { labelled, seen, tap, tapTab, type, unseen } from './helpers/ui';

jest.useFakeTimers();

/** Blouse × 2 at Sri Vani with BRIDE (FIRST100 is for a first booking; Priya has booked before): ₹1,400 + ₹100 visit − ₹100 coupon. */
const WITH_COUPON = quoteOrder({ stitching: 1400, couponDiscount: 100, itemsLabel: 'Blouse × 2' });

/** Tailoring → Sri Vani → Continue → Design → Visit → Review. */
async function bookToReview() {
  await tap('Tailoring');
  await tap('Open Sri Vani Boutique');
  await tap('Continue'); // gallery tab with a non-empty default cart → straight on
  seen('Choose Design');
  await tap('Next: Book Appointment');
  await tap('Review Booking');
  seen('Estimated bill');
}

async function applyCoupon(code: string) {
  await type('Coupon code', code);
  await tap('Apply');
}

describe.each(['phone', 'tablet'] as const)('demo journeys on %s', device => {
  beforeEach(() => setDevice(device));

  it('walks a new booking through every status to a rated delivery', async () => {
    const view = await renderApp(tabState('Home'));
    await bookToReview();

    await applyCoupon('bride');
    seen('BRIDE applied'); // snackbar
    seen(formatINR(WITH_COUPON.customerTotal));
    unseen(/platform fee/i);
    seen('Basic Design · As per reference photo');
    seen(formatINR(WITH_COUPON.advance)); // 40% after measurements
    await tap('Confirm booking');
    seen('Booking request sent');
    seen('#MB1045');

    // The new booking is in My Orders as a request — checked before the demo accept.
    await tap('Track Order', 300);
    seen('Waiting for Sri Vani Boutique to accept');
    seen('BRIDE');
    await tap('Back', 300);
    seen('My Orders');
    seen('Blouse × 2 · Sri Vani');
    seen('Awaiting boutique');
    await tap('View order MB1045');
    seen('Order #MB1045');

    // Boutique accepts → home visit scheduled.
    partnerStep('MB1045', { type: 'partnerAccept' });
    await pullToRefresh();
    seen(/Tailor visit ·/);
    unseen('Your measurements');

    // Tailor measures at the visit → payment due, measurements read-only on the order.
    partnerStep('MB1045', { type: 'partnerSubmitMeasurements' }, { measurements: { takenBy: 'Lakshmi Devi', takenOn: 'Wed, 3 Dec · 4:00 PM', people: [{ person: 'Priya', values: [...CUSTOMER_MEASUREMENTS.MB1024!.people[0]!.values] }] } });
    await pullToRefresh();
    seen('Measurements done');
    seen('Your measurements');
    await tap(`Pay ${formatINR(WITH_COUPON.advance)} advance`);
    seen('Pay advance');
    unseen(/platform fee/i);
    await tap(`Pay ${formatINR(WITH_COUPON.advance)} with PhonePe`);
    seen('Stitching in progress');
    seen(/Fabric collected · 10%/);

    // Partner works through the stages and hands over.
    const stages = [/Cutting · 30%/, /Stitching · 60%/, /Quality check · 85%/, /Ready for delivery/];
    for (const [i, stage] of stages.entries()) {
      partnerStep('MB1045', { type: 'partnerSetWorkStatus', status: WORK_STATUSES[i + 1]! });
      await pullToRefresh();
      seen(stage);
    }
    partnerStep('MB1045', { type: 'partnerHandover' }, { delivery: { by: 'agent', agent: { id: 'ag-ramesh', name: 'Ramesh', phone: '9700011223', area: 'Jubilee Hills', vehicle: 'Bike', active: true }, at: new Date().toISOString() } });
    await pullToRefresh();
    seen(/Arriving in ~20 mins/);

    // Balance at delivery, online.
    await tap(`Pay ${formatINR(WITH_COUPON.balance)} balance`);
    seen('Pay balance');
    await tap(`Pay ${formatINR(WITH_COUPON.balance)} with PhonePe`);
    await tap('I’ve received it · Confirm');
    await tap('Confirm Delivery');
    seen('Order delivered');
    await tap('View scratch card'); // rates and opens Rewards
    seen('Scratch cards');
    await tap('Tap to scratch, from order #MB1045');
    seen(/^You won ₹75/);

    // Measurements now show on the profile, read-only.
    await tap('Back');
    await tap('Sizes');
    seen('My measurements');
    labelled('View order MB1045');
    unseen(/Add measurements/i);
    await view.unmount();
  });

  it('rejects an unknown coupon and lets the customer remove an applied one', async () => {
    const view = await renderApp(tabState('Home'));
    await bookToReview();
    await applyCoupon('BOGUS');
    seen('That coupon code isn’t valid. Please check it and try again.'); // the server's message
    await applyCoupon('MAGGAM150');
    seen('MAGGAM150 applied');
    await tap('Remove coupon MAGGAM150');
    seen('Coupon removed');
    expect(screen.queryAllByLabelText('Remove coupon MAGGAM150')).toHaveLength(0);
    await view.unmount();
  });

  it('review edit links go back to the right step', async () => {
    const view = await renderApp(tabState('Home'));
    await bookToReview();
    await tap('Edit design');
    seen('Choose Design');
    await tap('Next: Book Appointment');
    await tap('Review Booking');
    await tap('Edit home visit');
    seen('Book Appointment');
    await tap('Review Booking');
    await tap('Edit items');
    seen('Sri Vani Boutique');
    seen('Continue');
    await view.unmount();
  });

  it('books for the address picked on Book Appointment', async () => {
    const view = await renderApp(tabState('Home'));
    await tap('Tailoring');
    await tap('Open Sri Vani Boutique');
    await tap('Continue');
    await tap('Next: Book Appointment');
    await tap('Change visit address');
    await tap(/^Work: /);
    seen('Tailor will visit your work address');
    seen(/Cyber Towers, Hitech City, Madhapur/);
    await tap('Review Booking');
    await tap('Confirm booking');
    await tap('Track Order');
    seen(/Cyber Towers, Hitech City, Madhapur/);
    await view.unmount();
  });

  it('a style tile on Home opens Book Tailor for it, with that service already in the cart', async () => {
    const view = await renderApp(tabState('Home'));
    await tap('Blouses');
    seen('Book Tailor');
    await tap('Book Now at Sri Vani Boutique');
    labelled('Remove one Blouse');
    await tap('Continue');
    seen('Choose Design');
    await view.unmount();
  });

  it('boutique page: reviews and about tabs have content, the heart saves it', async () => {
    const view = await renderApp(stackState('BoutiqueDetail', { boutiqueId: 'ritu-designer-studio' }));
    await tapTab('Reviews');
    seen('Priya S.');
    await tapTab('About');
    seen('Orders done');
    await tap('Save');
    labelled('Remove from saved');
    await view.unmount();
  });

  it('account: saved boutiques, edit profile, addresses, payments, help and logout', async () => {
    const view = await renderApp(tabState('Account'));

    await tap('Saved');
    seen('Saved boutiques');
    seen('Sri Vani Boutique');
    unseen('Ritu Designer Studio');
    await tap('Back');

    await tap('Edit profile');
    await fireEvent.changeText(screen.getByDisplayValue('Priya Sharma'), 'Priya Reddy');
    await tap('Save Profile');
    seen('Profile updated');
    seen('Priya Reddy');

    await tap('Saved addresses');
    await tap('Add address');
    await tap('Save Address'); // flat empty → error in the snackbar
    seen('Please add your name and flat / floor');
    await type('Flat / Floor', 'Villa 7');
    await tap('Save Address');
    seen('Address added');
    seen(/^Villa 7, /);
    expect(screen.getAllByText('Default')).toHaveLength(1); // still Home
    await tap('Delete Other address');
    seen('Address deleted');
    unseen(/^Villa 7, /);
    await tap('Set Work address as default');
    await tap('Back');
    seen('Work · Madhapur');

    await tap('Payment methods');
    await tap('Add UPI ID');
    await type('UPI ID', 'priya');
    await tap('Verify & save');
    seen('Enter a valid UPI ID, e.g. name@okaxis');
    await type('UPI ID', 'Priya@okaxis');
    await tap('Verify & save');
    seen('priya@okaxis saved');
    await tap('Remove Google Pay priya@okhdfc');
    seen('Google Pay removed');
    await tap('Back');

    await tap('Notifications, on');
    seen('Order updates turned off · you still see them in the app.');
    seen('Order updates on your phone off');

    await tap('Help & support');
    seen('Frequently asked questions');
    await tap('Do I need to choose neck or sleeve styles?');
    seen(/^No. Pick a design level/);
    await tap('Back');

    await tap('Logout');
    seen('Log out?');
    await tap('Log out');
    seen('Get Started');
    await view.unmount();
  });

  it('header search and the empty bag lead somewhere useful', async () => {
    const view = await renderApp(tabState('Home'));
    await tap('Search');
    await type('Search boutiques, dresses and styles', 'lehenga');
    labelled(/^Maroon Embroidered Lehenga, /);
    await tap('Clear search');
    seen('Popular searches');
    await view.unmount();
  });
});
