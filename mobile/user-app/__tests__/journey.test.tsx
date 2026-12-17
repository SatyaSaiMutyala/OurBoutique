/**
 * Client-demo journeys, driven by taps through the real navigator:
 *  - a new booking walks EVERY status: request → accepted → measured → paid → stitching stages
 *    → out for delivery → delivered → rated → scratch card in Rewards
 *  - review step with coupon (no platform fee), visit address picker, category → pre-selected service
 *  - account: saved boutiques, edit profile, addresses, payment methods, help, logout
 */
import { fireEvent, screen } from '@testing-library/react-native';
import { DEMO_PARTNER_ACCEPTS_AFTER_MS, quoteOrder } from '../src/contract';
import { DEMO_VISIT_DONE_AFTER_MS, DEMO_WORK_STEP_MS } from '../src/store/demo';
import { formatINR } from '../src/utils/format';
import { setDevice } from './helpers/device';
import { renderApp, settle, stackState, tabState } from './helpers/renderApp';

jest.useFakeTimers();

async function tap(matcher: string | RegExp, wait = 1500) {
  const byLabel = screen.queryAllByLabelText(matcher);
  const nodes = byLabel.length ? byLabel : screen.getAllByText(matcher);
  await fireEvent.press(nodes[nodes.length - 1]);
  await settle(wait);
}

const seen = (matcher: string | RegExp) => expect(screen.getAllByText(matcher).length).toBeGreaterThan(0);
const unseen = (matcher: string | RegExp) => expect(screen.queryAllByText(matcher)).toHaveLength(0);

/** Blouse × 2 at Sri Vani with FIRST100: ₹1,400 + ₹100 visit − ₹100 coupon. */
const WITH_COUPON = quoteOrder({ stitching: 1400, couponDiscount: 100, itemsLabel: 'Blouse × 2' });

/** Home → Book → Sri Vani → Continue → Design → Visit → Review. */
async function bookToReview() {
  await tap('Book stitching');
  await tap(/^Sri Vani Boutique, rated/);
  await tap('Continue'); // gallery tab with a non-empty default cart → straight on
  seen('Choose design');
  unseen(/Neck style/);
  unseen(/Sleeve style/);
  await tap('Next: Schedule Visit');
  await tap('Next: Review Booking');
  seen('Review booking');
}

describe.each(['phone', 'tablet'] as const)('demo journeys on %s', device => {
  beforeEach(() => setDevice(device));

  it('walks a new booking through every status to a rated delivery', async () => {
    const view = await renderApp(tabState('Home'));
    await bookToReview();

    // Coupon on the review step; the bill has no platform fee.
    await tap('FIRST100 · ₹100 off');
    seen('FIRST100 applied'); // snackbar + coupon card
    seen('Coupon FIRST100');
    seen(formatINR(WITH_COUPON.customerTotal));
    unseen(/platform fee/i);
    seen('As per reference photo');
    await tap('Confirm Booking');

    seen('Booking request sent');
    seen('#MB1045');
    seen('As per reference photo');
    seen('FIRST100');

    // The new booking is in My orders as a request (awaiting the boutique) — checked before the demo accept.
    await tap('Track Order', 300);
    seen('Waiting for Sri Vani Boutique to accept');
    await tap('Back', 300);
    await tap('Orders', 300);
    seen('Blouse × 2 · Sri Vani');
    seen('Awaiting boutique');
    seen('Priya · As per reference photo');
    await tap('View order MB1045');
    seen('#MB1045');

    // Boutique accepts → home visit scheduled.
    await settle(DEMO_PARTNER_ACCEPTS_AFTER_MS);
    seen(/Tailor visit ·/);
    unseen('Your measurements');

    // Tailor measures at the visit → payment due, measurements read-only on the order.
    await settle(DEMO_VISIT_DONE_AFTER_MS);
    seen('Measurements done');
    seen(/took your measurements/); // snackbar
    await tap(`Pay ${formatINR(WITH_COUPON.customerTotal)}`);
    seen('Pay for stitching');
    seen('Coupon FIRST100');
    unseen(/platform fee/i);
    await tap(`Pay ${formatINR(WITH_COUPON.customerTotal)} with PhonePe`);
    seen('Stitching in progress');
    seen(/Fabric collected · 10%/);

    // Partner works through the stages and hands over.
    await settle(DEMO_WORK_STEP_MS);
    seen(/Cutting · 30%/);
    await settle(DEMO_WORK_STEP_MS);
    seen(/Stitching · 60%/);
    await settle(DEMO_WORK_STEP_MS);
    seen(/Quality check · 85%/);
    await settle(DEMO_WORK_STEP_MS);
    seen(/Ready for delivery/);
    await settle(DEMO_WORK_STEP_MS);
    seen(/Arriving in ~20 mins/);

    await tap('I’ve received it → Confirm');
    await tap('Confirm Delivery');
    seen('Order delivered');
    await tap('View scratch card'); // rates and opens Rewards
    seen('Scratch cards');
    seen(/MB1045/);

    // Measurements now show on the profile, read-only.
    await tap('Account');
    await tap('Sizes');
    seen('My measurements');
    seen(/From order #MB1045/);
    unseen(/Add measurements/i);
    await view.unmount();
  });

  it('rejects an unknown coupon and lets the customer remove an applied one', async () => {
    const view = await renderApp(tabState('Home'));
    await bookToReview();
    await fireEvent.changeText(screen.getByLabelText('Coupon code'), 'BOGUS');
    await tap('Apply');
    seen('BOGUS is not a valid coupon');
    await tap('MAGGAM150 · ₹150 off');
    seen('MAGGAM150 applied');
    await tap('Remove coupon');
    seen('Coupon removed');
    unseen('Coupon MAGGAM150');
    await view.unmount();
  });

  it('review edit links go back to the right step', async () => {
    const view = await renderApp(tabState('Home'));
    await bookToReview();
    await tap('Edit design');
    seen('Choose design');
    await tap('Next: Schedule Visit');
    await tap('Next: Review Booking');
    await tap('Edit visit');
    seen('Schedule home visit');
    await tap('Next: Review Booking');
    await tap('Edit services');
    seen('Sri Vani Boutique');
    seen('Continue');
    await view.unmount();
  });

  it('books for the address picked on Schedule visit', async () => {
    const view = await renderApp(tabState('Home'));
    await tap('Book stitching');
    await tap(/^Sri Vani Boutique, rated/);
    await tap('Continue');
    await tap('Next: Schedule Visit');
    await tap('Change visit address');
    seen('Choose visit address');
    await tap(/^Work/);
    seen('Schedule home visit'); // picked → back
    seen(/Cyber Towers, Hitech City, Madhapur/);
    await tap('Next: Review Booking');
    await tap('Confirm Booking');
    await tap('Track Order');
    seen(/Cyber Towers, Hitech City, Madhapur/);
    await view.unmount();
  });

  it('a Home category opens that stitching with the service already in the cart', async () => {
    const view = await renderApp(tabState('Home'));
    await tap('Gown');
    seen('Gown stitching');
    await tap(/^Sri Vani Boutique, rated/);
    expect(screen.queryAllByLabelText('Remove one Gown').length).toBeGreaterThan(0);
    expect(screen.queryAllByLabelText('Remove one Blouse')).toHaveLength(0);
    seen('1 item · Sri Vani');
    await tap('Continue');
    seen(/Gown · Sri Vani Boutique/);
    await view.unmount();
  });

  it('boutique page: reviews and about tabs have content, the heart saves it', async () => {
    const view = await renderApp(stackState('BoutiqueDetail', { boutiqueId: 'ritu-designer-studio' }));
    await fireEvent.press(screen.getAllByRole('tab', { name: 'Reviews' }).pop()!);
    await settle();
    seen('Sravani K');
    await fireEvent.press(screen.getAllByRole('tab', { name: 'About' }).pop()!);
    await settle();
    seen('Mon – Sun · 10:00 AM – 8:00 PM');
    await tap('Save');
    seen('Saved to your boutiques');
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
    seen('Saved addresses');
    await tap('Add new address');
    await tap('Save Address'); // flat empty → error in the snackbar
    seen('Please add your name and flat / floor');
    await fireEvent.changeText(screen.getByLabelText('Flat / Floor'), 'Villa 7');
    await tap('Save Address');
    seen('Other address saved · tailor visits here');
    seen(/3 saved/);
    await tap('Back');

    await tap('Payment methods');
    await tap('Google Pay');
    seen('Google Pay is now your default');
    await tap('Back');
    seen('Default: Google Pay');

    await tap('Help & support');
    seen('Frequently asked');
    seen('Do I need to choose neck or sleeve styles?');
    await tap('Back');

    await tap('Logout');
    seen('Log out?');
    await tap('Log out');
    seen('Get Started');
    await view.unmount();
  });

  it('logged-in Home: location opens the address picker, help opens support', async () => {
    const view = await renderApp(tabState('Home'));
    await tap(/^Location/);
    seen('Choose visit address');
    await tap('Back');
    await tap('Help');
    seen('Help & support');
    await view.unmount();
  });
});
