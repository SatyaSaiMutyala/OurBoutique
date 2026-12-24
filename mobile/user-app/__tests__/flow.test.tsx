/**
 * End-to-end user journeys, driven by taps:
 *  sign-in → free booking with no measurements step and no neck / sleeve questions
 *  (design → visit → review → request → accepted / cancelled)
 *  → the tailor measures at the home visit → pay → delivery & rating.
 */
import { launchImageLibrary } from 'react-native-image-picker';
import { DEMO_PARTNER_ACCEPTS_AFTER_MS, quoteOrder } from '../src/contract';
import { buildBookingOrder, createBookingDraft, designLabel } from '../src/store/bookingDraft';
import { formatINR } from '../src/utils/format';
import { setDevice } from './helpers/device';
import { renderApp, settle, stackState, tabState } from './helpers/renderApp';
import { labelled, seen, tap, tapTab, type, unseen } from './helpers/ui';

jest.useFakeTimers();

const BLOUSES = quoteOrder({ stitching: 2 * 700, itemsLabel: 'Blouse × 2' });
const BLOUSES_AND_GOWN = quoteOrder({ stitching: 2 * 700 + 1800, itemsLabel: 'Blouse × 2, Gown' });
const BLOUSES_AND_GOWN_FASTRACK = quoteOrder({ stitching: 2 * 700 + 1800, fastrack: true, itemsLabel: 'Blouse × 2, Gown' });

/** Sri Vani page (Services tab) → optionally add a service → Continue to Choose Design. */
async function continueFromBoutique(addService?: string, expectStitching?: number) {
  if (addService) {
    await tapTab('Services');
    await tap(`Add ${addService}`);
  }
  if (expectStitching !== undefined) seen(formatINR(expectStitching));
  await tap('Continue');
  seen('Choose Design');
}

/** Choose Design → Book Appointment, checking the booking never asks for measurements or neck / sleeve styles. */
async function designThenVisit() {
  seen(/Step 2 of 3/);
  unseen(/Bust/);
  unseen(/Neck style/);
  unseen(/Sleeve style/);
  seen('Reference photo');
  seen('Instructions for tailor');
  await tap('Next: Book Appointment');
  seen(/Step 3 of 3/);
}

/** Book Appointment → Review (estimate, no platform fee) → Confirm booking. */
async function reviewAndConfirm() {
  await tap('Review Booking');
  seen('Estimated bill');
  unseen(/Platform fee/i);
  await tap('Confirm booking');
}

describe('booking draft', () => {
  it('has no measurement state and labels the new order with the customer only', () => {
    const draft = createBookingDraft();
    expect(draft).not.toHaveProperty('measurements');
    expect(draft).not.toHaveProperty('presets');
    const order = buildBookingOrder(draft, 1045, 'Today');
    expect(order?.id).toBe('MB1045');
    expect(order?.details).toBe('Priya · Basic Design · As per reference photo');
    expect(order?.design).toBe('Basic Design · As per reference photo');
    expect(order?.measurements).toBeUndefined(); // the tailor adds them at the visit
  });

  it('asks no neck / sleeve questions — the design is the reference photo or a chat at the visit', () => {
    const draft = createBookingDraft();
    expect(draft.design).not.toHaveProperty('neck');
    expect(draft.design).not.toHaveProperty('sleeve');
    expect(designLabel(draft.design)).toBe('As per reference photo');
    const noPhoto = { ...draft, design: { ...draft.design, referencePhoto: null } };
    expect(designLabel(noPhoto.design)).toBe('Design discussed at home visit');
    expect(buildBookingOrder(noPhoto, 1045, 'Today')?.details).toBe('Priya · Basic Design · Design discussed at home visit');
  });

  it('prices each piece with its design level (Medium adds the boutique’s charge, Custom is quoted at the visit)', () => {
    const draft = createBookingDraft();
    const medium = buildBookingOrder({ ...draft, designLevels: { blouse: 'medium' } }, 1045, 'Today');
    expect(medium?.design).toBe('Medium Design · As per reference photo');
    const base = buildBookingOrder(draft, 1045, 'Today');
    const total = (o: typeof base) => o?.bill.reduce((sum, l) => sum + l.amount, 0) ?? 0;
    expect(total(base)).toBe(BLOUSES.customerTotal);
    expect(total(medium)).toBe(quoteOrder({ stitching: 2 * (700 + 200) }).customerTotal); // + ₹200 a piece
    const custom = buildBookingOrder({ ...draft, designLevels: { blouse: 'custom' } }, 1045, 'Today');
    expect(total(custom)).toBe(total(base)); // quoted by the tailor at the visit
    expect(custom?.design).toBe('Custom / Bridal Design · As per reference photo');
  });
});

describe.each(['phone', 'tablet'] as const)('user journeys on %s', device => {
  beforeEach(() => setDevice(device));

  it('signs in: splash → login → OTP → location → home', async () => {
    const view = await renderApp();
    await tap('Get Started');
    seen('Welcome back');
    await type('Mobile number', '12345');
    await tap('Continue');
    seen('Enter a valid 10-digit mobile number'); // error in the snackbar
    await type('Mobile number', '+91 98765 43210'); // as the phone autofills it
    await tap('Continue');
    seen('Verify OTP');
    seen('Code sent to +91 98765 43210');
    await tap('Verify');
    seen('Enter the 4-digit OTP');
    await type('4-digit one-time password', '9999');
    await tap('Verify');
    seen('Incorrect OTP. Please try again.');
    await type('4-digit one-time password', '1234');
    await tap('Verify');
    await tap('Confirm Location & Continue');
    seen('Customise by Category');
    await view.unmount();
  });

  it('books for free with the chosen services, then the boutique accepts', async () => {
    const view = await renderApp(tabState('Home'));
    await tap('Tailoring');
    seen('Book Tailor');
    await tap('Open Sri Vani Boutique');
    await continueFromBoutique('Gown', BLOUSES_AND_GOWN.stitching); // cart: Blouse × 2 (design default) + Gown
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
    seen('40% after measurements · rest at delivery');
    unseen(/^Pay ₹/);

    await settle(DEMO_PARTNER_ACCEPTS_AFTER_MS);
    seen('Booking confirmed');
    seen('Sri Vani Boutique accepted your booking · visit Wed, 3 Dec, 6:00 PM'); // snackbar

    await tap('Track Order');
    seen('Order #MB1045');
    seen('Blouse × 2, Gown · Sri Vani Boutique');
    seen(/Tailor visit ·/);
    seen('Basic Design · As per reference photo'); // design summary
    unseen(/neck/i);
    unseen(/^Pay ₹/);
    await view.unmount();
  });

  it('books with the customer’s own reference photo', async () => {
    const picker = launchImageLibrary as jest.Mock;
    const view = await renderApp(stackState('ChooseDesign'));
    await tap('Upload a reference photo'); // cancelled → nothing changes, no error
    unseen('Could not open your photos');
    picker.mockResolvedValueOnce({ errorCode: 'others' });
    await tap('Upload a reference photo');
    seen('Could not open your photos');
    picker.mockResolvedValueOnce({ assets: [{ uri: 'file:///my-design.jpg' }] });
    await tap('Upload a reference photo');
    await designThenVisit();
    await reviewAndConfirm();
    await tap('Track Order');
    seen('Basic Design · As per reference photo');
    await view.unmount();
  });

  it('shows a new booking as requested, moves the visit, then cancels it for free', async () => {
    const view = await renderApp(tabState('Tailoring'));
    await tap('Book Now at Manju Fashion Hub'); // straight to its services
    await continueFromBoutique();
    await designThenVisit();
    await reviewAndConfirm();
    await tap('Track Order');

    seen('Waiting for Manju Fashion Hub to accept');
    seen(/Usually under 15 minutes/);
    seen('Booking requested');

    await tap('Reschedule visit');
    seen('Reschedule home visit');
    await tap('6:00 PM');
    await tap('Save new time');
    seen(/^Home visit moved to .* · 6:00 PM$/);

    await tap('Cancel booking');
    seen('Cancel booking?');
    await tap('Yes, cancel');
    seen('Booking cancelled');
    seen('Nothing was charged');
    seen('Booking #MB1045 cancelled · nothing was charged'); // snackbar

    // The demo boutique never accepts a cancelled booking.
    await settle(DEMO_PARTNER_ACCEPTS_AFTER_MS * 2);
    seen('Booking cancelled');
    unseen(/accepted your booking/);

    await tap('Book again');
    seen('Manju Fashion Hub');
    await view.unmount();
  });

  it('books without a measurements step and creates MB1045 for the customer only', async () => {
    const view = await renderApp(stackState('ChooseDesign')); // default cart: Blouse × 2 at Sri Vani
    await designThenVisit();
    await reviewAndConfirm();
    seen('Booking request sent');
    seen('#MB1045');
    seen(formatINR(BLOUSES.customerTotal));
    seen(/The tailor takes your measurements at the visit/);

    await tap('Track Order');
    seen(/nothing to measure yourself/);
    unseen('Your measurements');
    await view.unmount();
  });

  it('pays the 40% advance after measurements, then stitching starts', async () => {
    const view = await renderApp(tabState('Home'));
    await tap(/^#MB1039 measured · pay ₹600 advance/); // Home strip: payment due comes first
    seen('Pay advance');
    seen(/^Free/); // home visit waived (stitching ≥ ₹1,500)
    unseen(/Platform fee/i);
    seen('Advance now (40%)');
    seen('Balance at delivery');
    labelled(/^Google Pay, /);
    await tap(/^Google Pay, /);
    await tap('Pay ₹600 with Google Pay');

    seen('Stitching in progress');
    seen(/Fabric collected · 10% · Advance ₹600 paid/);
    seen('₹600 advance paid · stitching has started'); // success snackbar
    seen('₹600 of ₹1,500 · Google Pay'); // order details remember how it was paid
    unseen(/^Pay ₹/);
    await view.unmount();
  });

  it('pays the balance online at delivery, then confirms and rates the order', async () => {
    const view = await renderApp(stackState('Orders'));
    await tap('Track order MB1024');
    seen(/Arriving in ~20 mins/);
    seen(/pay the ₹900 balance online or in cash/);
    await tap('Pay ₹900 balance');
    seen('Pay balance');
    seen('Advance paid (40%)');
    await tap('Pay ₹900 with PhonePe');
    seen('₹900 balance paid · confirm delivery once you receive it');
    seen(/balance paid/);
    await tap('I’ve received it · Confirm');
    seen('Quick check before confirming');
    await tap('Confirm Delivery');

    seen('Order delivered');
    await tap('Submit Rating');
    seen(/Thanks for rating/);
    seen('My Orders');
    await tap('Back');
    await tap('Rewards');
    labelled('Tap to scratch, from order #MB1024'); // rating unlocked a scratch card for this order
    await view.unmount();
  });

  it('pays the balance in cash to the delivery partner, then confirms delivery', async () => {
    const view = await renderApp(stackState('TrackOrder', { orderId: 'MB1024' }));
    await tap('Pay ₹900 balance');
    await tap('Pay ₹900 in cash instead');
    seen('Pay ₹900 in cash to the delivery partner'); // info snackbar
    seen(/keep ₹900 cash ready/);
    await tap('I’ve received it · Confirm');
    seen('Hand ₹900 in cash to Ramesh, then confirm');
    seen('Cash to pay now');
    await tap('Confirm Delivery');
    seen('Order delivered');
    seen(/cash balance/);
    await view.unmount();
  });
});
