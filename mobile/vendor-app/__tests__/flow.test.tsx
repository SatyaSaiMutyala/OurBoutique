/**
 * End-to-end partner journeys, driven by taps:
 *  sign-in & onboarding → accept a free booking → visit code → measurements & fabric
 *  → customer pays (simulated) → stitching stages → handover → delivered → wallet.
 */
import { act, fireEvent, screen } from '@testing-library/react-native';
import { setDevice } from './helpers/device';
import { renderApp, settle, stackState, tabState } from './helpers/renderApp';
import { DEMO_CUSTOMER_CONFIRMS_AFTER_MS, DEMO_CUSTOMER_PAYS_AFTER_MS, MEASUREMENT_FIELDS } from '../src/contract';

jest.useFakeTimers();

/** Presses the last (top-most screen) element matching an accessibility label or text. */
async function tap(matcher: string | RegExp) {
  const byLabel = screen.queryAllByLabelText(matcher);
  const nodes = byLabel.length ? byLabel : screen.getAllByText(matcher);
  await fireEvent.press(nodes[nodes.length - 1]);
  await settle();
}

const PRIYA = ['36', '30', '38', '14', '10', '16', '14', '6'];
const AMMA = ['38', '32', '40', '15', '11', '17', '15', '7'];

/** Types all 8 measurements for one person on "Take measurements". */
async function fillMeasurements(person: string, values: string[]) {
  for (const [i, field] of MEASUREMENT_FIELDS.entries()) {
    await fireEvent.changeText(screen.getByLabelText(`${person} ${field} in inches`), values[i]);
  }
  await settle(100);
}

const seen = (matcher: string | RegExp) => expect(screen.getAllByText(matcher).length).toBeGreaterThan(0);

const wait = (ms: number) =>
  act(async () => {
    jest.advanceTimersByTime(ms);
  });

describe.each(['phone', 'tablet'] as const)('partner journeys on %s', device => {
  beforeEach(() => setDevice(device));

  it('signs in and completes onboarding', async () => {
    const view = await renderApp();
    await tap('Register your boutique');
    seen('Enter your mobile number');
    await tap('Continue');
    await tap('Verify'); // OTP only half typed → snackbar error
    seen('Enter the 4-digit OTP');
    await tap('2');
    await tap('7');
    await tap('Verify');
    seen('Set up your boutique');
    await tap('Continue KYC');
    await tap('Save & Next');
    await tap('Submit for Approval');
    seen(/You’re live/);
    await tap('Go to Home');
    seen('Today’s schedule');
    await view.unmount();
  });

  it('takes a free booking all the way to delivery; 40% after measurements, the rest in cash at delivery', async () => {
    const view = await renderApp(tabState('Home'));

    // New request → accept (customer has paid nothing yet)
    await tap(/^New request from Priya Sharma/);
    seen('40% after measurements · rest at delivery');
    await tap('Accept order');
    await tap('Start Home Visit');

    // Doorstep: wrong code first, then the right one
    for (const d of ['9', '9', '9', '9']) await tap(d);
    seen(/Code doesn’t match/);
    for (let i = 0; i < 4; i++) await tap('Delete');
    for (const d of ['1', '0', '2', '4']) await tap(d);
    seen(/Code matched/);
    await tap('Verify & Collect Fabric');

    // The tailor takes every person's measurements before requesting the advance
    await tap('Submit & Request Advance');
    seen('Fill all 8 measurements for Priya · 8 left');
    await fillMeasurements('Priya', PRIYA);
    await fillMeasurements('Amma', AMMA);
    seen(/pays 40% \(₹600\) in her app.*rest ₹900 at delivery/);
    await tap('Submit & Request Advance');
    seen('Waiting for Priya to pay the 40% advance ₹600 · rest ₹900 at delivery');
    seen('Bust 36 · Waist 30 · Hip 38');
    expect(screen.queryAllByText('Update Stage')).toHaveLength(0);

    // Customer pays in her app (simulated) → stitching can start
    await wait(DEMO_CUSTOMER_PAYS_AFTER_MS);
    seen('Priya paid the ₹600 advance · start stitching');
    await tap('Update Stage');
    await tap(/^Ready for delivery, /);
    await tap('Mark Ready for Delivery');

    // Handover: the advance is paid; the ₹900 balance is collected in cash
    seen('40% advance ₹600 paid in app ✓');
    seen('₹900');
    await tap(/^Cash, /);
    seen(/taken off what goes into your wallet/);
    await tap('Request Customer Confirmation');
    seen('Complete the packing checklist');
    await tap(/ironed/);
    await tap('Leftover fabric packed');
    await tap('Invoice printed');
    await tap('Request Customer Confirmation');
    seen(/Waiting for Priya to confirm/);

    await wait(DEMO_CUSTOMER_CONFIRMS_AFTER_MS);
    await settle();
    seen('Order delivered!');
    // ₹1,275 earning − ₹900 cash she already holds
    seen('+₹375');
    seen('− ₹900');
    seen('Added to your wallet');
    await tap('Back to Home');
    seen('Today’s schedule');
    await view.unmount();
  });

  it('rejects a request', async () => {
    const view = await renderApp(stackState('IncomingOrder', { orderId: 'MB1035' }));
    await tap('Reject');
    await tap('Orders');
    await tap(/^Completed \(\d+\)$/);
    seen('Rejected');
    await view.unmount();
  });

  it('withdraws the wallet balance within the weekly limit', async () => {
    const view = await renderApp(tabState('Money'));
    seen('₹12,400');
    seen('1 time left this week · to HDFC ··4417');
    await tap('Withdraw');
    seen(/Withdrawal of ₹12,400 requested/);
    seen('Weekly limit used · next from Mon, 8 Dec');
    await tap('Withdraw');
    seen('No balance to withdraw yet');
    await view.unmount();
  });
});
