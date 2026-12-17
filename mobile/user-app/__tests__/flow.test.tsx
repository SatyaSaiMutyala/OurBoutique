/**
 * End-to-end user journeys, driven by taps:
 *  sign-in → free booking with no measurements step and no neck / sleeve questions
 *  (design → visit → review → request → accepted / cancelled)
 *  → the tailor measures at the home visit → pay → delivery & rating.
 */
import { fireEvent, screen } from '@testing-library/react-native';
import { DEMO_PARTNER_ACCEPTS_AFTER_MS, quoteOrder } from '../src/contract';
import { buildBookingOrder, createBookingDraft, designLabel } from '../src/store/bookingDraft';
import { formatINR } from '../src/utils/format';
import { setDevice } from './helpers/device';
import { renderApp, settle, tabState } from './helpers/renderApp';

jest.useFakeTimers();

const BLOUSES = quoteOrder({ stitching: 2 * 700, itemsLabel: 'Blouse × 2' });
const BLOUSES_AND_GOWN = quoteOrder({ stitching: 2 * 700 + 1800, itemsLabel: 'Blouse × 2, Gown' });
const BLOUSES_AND_GOWN_FASTRACK = quoteOrder({ stitching: 2 * 700 + 1800, fastrack: true, itemsLabel: 'Blouse × 2, Gown' });

/** Presses the last (top-most screen) element matching a text or accessibility label. */
async function tap(matcher: string | RegExp) {
  const byLabel = screen.queryAllByLabelText(matcher);
  const nodes = byLabel.length ? byLabel : screen.getAllByText(matcher);
  await fireEvent.press(nodes[nodes.length - 1]);
  await settle();
}

const seen = (matcher: string | RegExp) => expect(screen.getAllByText(matcher).length).toBeGreaterThan(0);
const unseen = (matcher: string | RegExp) => expect(screen.queryAllByText(matcher)).toHaveLength(0);

/** Boutique page (gallery first) → Services tab to add a service → Continue to ChooseDesign. */
async function continueFromBoutique(addService?: string, expectStitching?: number) {
  if (addService) {
    const servicesTab = screen.queryAllByRole('tab', { name: 'Services' });
    if (servicesTab.length) {
      await fireEvent.press(servicesTab[servicesTab.length - 1]);
      await settle();
    }
    await tap(`Add ${addService}`);
  }
  if (expectStitching !== undefined) seen(formatINR(expectStitching));
  await tap('Continue');
  seen('Choose design');
}

/** ChooseDesign → ScheduleVisit, checking the booking never asks for measurements or neck / sleeve styles. */
async function designThenVisit() {
  seen(/Step 1 of 3/);
  seen(/Your tailor takes measurements at the home visit/);
  unseen(/Bust/);
  unseen(/Neck style/);
  unseen(/Sleeve style/);
  seen('Reference photo');
  seen('Instructions for tailor');
  await tap('Next: Schedule Visit');
  seen(/Step 2 of 3/);
  seen(/Booking is free/);
}

/** ScheduleVisit → Review (estimate, no platform fee) → Confirm Booking. */
async function reviewAndConfirm() {
  await tap('Next: Review Booking');
  seen('Review booking');
  seen(/Step 3 of 3/);
  seen('Estimated bill');
  unseen(/Platform fee/i);
  await tap('Confirm Booking');
}

describe('booking draft', () => {
  it('has no measurement state and labels the new order with the customer only', () => {
    const draft = createBookingDraft();
    expect(draft).not.toHaveProperty('measurements');
    expect(draft).not.toHaveProperty('presets');
    const order = buildBookingOrder(draft, 1045, 'Today');
    expect(order?.id).toBe('MB1045');
    expect(order?.details).toBe('Priya · As per reference photo');
    expect(order?.design).toBe('As per reference photo');
    expect(order?.measurements).toBeUndefined(); // the tailor adds them at the visit
  });

  it('asks no neck / sleeve questions — the design is the reference photo or a chat at the visit', () => {
    const draft = createBookingDraft();
    expect(draft.design).not.toHaveProperty('neck');
    expect(draft.design).not.toHaveProperty('sleeve');
    expect(designLabel(draft.design)).toBe('As per reference photo');
    const noPhoto = { ...draft, design: { ...draft.design, referencePhoto: null } };
    expect(designLabel(noPhoto.design)).toBe('Design discussed at home visit');
    expect(buildBookingOrder(noPhoto, 1045, 'Today')?.details).toBe('Priya · Design discussed at home visit');
  });
});

describe.each(['phone', 'tablet'] as const)('user journeys on %s', device => {
  beforeEach(() => setDevice(device));

  it('signs in: splash → login → OTP → location → home', async () => {
    const view = await renderApp();
    await tap('Get Started');
    seen('Enter your mobile number');
    await tap('Continue');
    seen('Verify number');
    await tap('Verify'); // OTP only half typed ("48") → backend-style error in the snackbar
    seen('Enter the 4-digit OTP');
    await tap('2');
    await tap('7');
    await tap('Verify');
    await tap('Confirm Location & Continue');
    seen('Book stitching');
    await view.unmount();
  });

  it('books for free with the chosen services, then the boutique accepts', async () => {
    const view = await renderApp(tabState('Home'));
    await tap('Book stitching'); // raised FAB in the tab bar (accessibility label)
    seen('Boutiques near you');
    await tap(/^Sri Vani Boutique, rated/);
    await continueFromBoutique('Gown', BLOUSES_AND_GOWN.stitching); // cart: Blouse × 2 (design default) + Gown
    seen(/Blouse × 2, Gown/);
    await designThenVisit();
    await tap(/^Fastrack,/);
    await tap('6:00 PM');
    await reviewAndConfirm();

    // Free booking starts as a request — the boutique still has to accept.
    seen('Booking request sent');
    seen(/Waiting for Sri Vani Boutique to accept/);
    seen('Free');
    seen('#MB1045');
    seen(formatINR(BLOUSES_AND_GOWN_FASTRACK.customerTotal));
    seen('Wed, 3 Dec · 6:00 PM');
    seen('After measurements');
    expect(screen.queryAllByText(/^Pay ₹/)).toHaveLength(0);

    await settle(DEMO_PARTNER_ACCEPTS_AFTER_MS);
    seen('Booking confirmed');
    seen('Sri Vani Boutique accepted your booking · visit Wed, 3 Dec, 6:00 PM'); // snackbar

    await tap('Track Order');
    seen('#MB1045');
    seen('Blouse × 2, Gown · Sri Vani Boutique');
    seen(/Tailor visit ·/);
    seen('Accepted by Sri Vani Boutique');
    seen('Reschedule visit');
    seen('As per reference photo'); // design summary
    unseen(/neck/i);
    expect(screen.queryAllByText(/^Pay ₹/)).toHaveLength(0);
    await view.unmount();
  });

  it('shows a new booking as requested, then cancels it for free', async () => {
    const view = await renderApp(tabState('Home'));
    await tap('Book stitching');
    await tap(/^Manju Fashion Hub, rated/);
    await continueFromBoutique();
    await designThenVisit();
    await reviewAndConfirm();
    await tap('Track Order');

    seen('Waiting for Manju Fashion Hub to accept');
    seen(/Usually under 15 minutes/);
    seen('Booking requested');

    await tap('Cancel booking');
    seen('Cancel booking?');
    await tap('Yes, cancel');

    seen('Booking cancelled');
    seen('Nothing was charged');
    seen('Booking #MB1045 cancelled · nothing was charged'); // snackbar

    // The demo boutique never accepts a cancelled booking.
    await settle(DEMO_PARTNER_ACCEPTS_AFTER_MS * 2);
    seen('Booking cancelled');
    expect(screen.queryAllByText(/accepted your booking/)).toHaveLength(0);

    await tap('Book again');
    seen('Manju Fashion Hub');
    await view.unmount();
  });

  it('books straight from a design (no measurements step) and creates MB1045 for the customer only', async () => {
    const view = await renderApp(tabState('Home'));
    await tap('Upload\ndesign'); // quick action → ChooseDesign with the default cart (Blouse × 2 at Sri Vani)
    seen(/Blouse × 2 · Sri Vani Boutique/);
    await designThenVisit();
    await reviewAndConfirm();

    seen('Booking request sent');
    seen('#MB1045');
    seen(formatINR(BLOUSES.customerTotal));
    seen(/Your tailor measures you at the home visit/);

    await tap('Track Order');
    seen('#MB1045');
    seen('Your tailor takes measurements at the home visit');
    unseen('Your measurements');
    await view.unmount();
  });

  it('pays the full amount after measurements, then stitching starts', async () => {
    const view = await renderApp(tabState('Home'));
    await tap(/^#MB1039 measured · pay ₹1,500/); // Home banner: payment due comes first
    seen('Pay for stitching');
    seen('Free'); // home visit waived (stitching ≥ ₹1,500)
    expect(screen.queryAllByText(/Platform fee/)).toHaveLength(0);
    await tap('Pay ₹1,500 with PhonePe');

    seen('Stitching in progress');
    seen(/Fabric collected · 10% · Paid ₹1,500/);
    seen('₹1,500 paid · stitching has started'); // success snackbar
    expect(screen.queryAllByText(/^Pay ₹/)).toHaveLength(0);
    await view.unmount();
  });

  it('confirms delivery and rates the order', async () => {
    const view = await renderApp(tabState('Orders'));
    await tap('Track order MB1024');
    seen(/Arriving in ~20 mins/);
    await tap('I’ve received it → Confirm');
    seen('Quick check before confirming');
    seen('Already paid');
    await tap('Confirm Delivery');

    seen('Order delivered');
    await tap('Submit Rating');
    seen(/Thanks for rating/);
    seen('My orders');
    await tap('Rewards');
    seen(/MB1024/); // rating unlocked a scratch card for this order
    await view.unmount();
  });
});
