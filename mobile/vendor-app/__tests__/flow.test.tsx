/**
 * End-to-end partner journeys, driven by taps:
 *  sign-in & onboarding → accept a free booking → visit code → measurements & fabric
 *  → customer pays (simulated) → stitching stages → handover → delivered → wallet.
 */
import { act, fireEvent, screen } from '@testing-library/react-native';
import { setDevice } from './helpers/device';
import { renderApp, settle, stackState, tabState } from './helpers/renderApp';
import { DEMO_CUSTOMER_CONFIRMS_AFTER_MS, DEMO_CUSTOMER_PAYS_AFTER_MS } from '../src/contract';

jest.useFakeTimers();

/** Presses the last (top-most screen) element matching an accessibility label or text. */
async function tap(matcher: string | RegExp) {
  const byLabel = screen.queryAllByLabelText(matcher);
  const nodes = byLabel.length ? byLabel : screen.getAllByText(matcher);
  await fireEvent.press(nodes[nodes.length - 1]);
  await settle();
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

  it('takes a free booking all the way to delivery; payment happens after measurements', async () => {
    const view = await renderApp(tabState('Home'));

    // New request → accept (customer has paid nothing yet)
    await tap(/^New request from Priya Sharma/);
    seen(/After measurements/);
    await tap('Accept order');
    await tap('Start Home Visit');

    // Doorstep: wrong code first, then the right one
    for (const d of ['9', '9', '9', '9']) await tap(d);
    seen(/Code doesn’t match/);
    for (let i = 0; i < 4; i++) await tap('Delete');
    for (const d of ['1', '0', '2', '4']) await tap(d);
    seen(/Code matched/);
    await tap('Verify & Collect Fabric');

    // Measurements must all be verified before requesting payment
    await tap('Submit & Request Payment');
    seen('Verify all measurements first');
    await tap(/^Amma measurements, tap to verify/);
    await tap('Submit & Request Payment');
    seen(/Waiting for Priya to pay ₹1,500/);
    expect(screen.queryAllByText('Update Stage')).toHaveLength(0);

    // Customer pays in her app (simulated) → stitching can start
    await wait(DEMO_CUSTOMER_PAYS_AFTER_MS);
    seen('Priya paid ₹1,500 · start stitching');
    await tap('Update Stage');
    await tap(/^Ready for delivery, /);
    await tap('Go to Handover');

    // Handover: nothing to collect, checklist required
    seen(/Paid in app after measurements/);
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
    seen('+₹1,275');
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

  it('withdraws the wallet balance', async () => {
    const view = await renderApp(tabState('Money'));
    seen('₹12,400');
    await tap('Withdraw');
    seen(/Withdrawal of ₹12,400 requested/);
    seen('Withdrawal');
    await view.unmount();
  });
});
