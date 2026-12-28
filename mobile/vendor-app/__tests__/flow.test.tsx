/**
 * End-to-end partner journeys, driven by taps:
 *  sign-in & onboarding → accept a free booking → visit code → measurements & fabric
 *  → customer pays (in the fake API, as her app would; the partner pulls to refresh) → stitching
 *  stages → handover → delivered → wallet.
 */
import { fireEvent, screen } from '@testing-library/react-native';
import { setDevice } from './helpers/device';
import { pullToRefresh, renderApp, settle, stackState, tabState } from './helpers/renderApp';
import { partnerOf } from './helpers/fakeApi';
import { customerPatch, customerStep } from './helpers/fakeOrders';
import { MEASUREMENT_FIELDS } from '../src/contract';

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

describe.each(['phone', 'tablet'] as const)('partner journeys on %s', device => {
  beforeEach(() => setDevice(device));

  it('signs up a new boutique, fills the checklist and sends prices for approval', async () => {
    const view = await renderApp();
    await tap('Register your boutique');
    seen('Enter your mobile number');
    // A new number (the keypad starts with the demo one).
    for (let i = 0; i < 10; i++) await tap('Delete');
    for (const d of '9000000001') await tap(d);
    await tap('Continue');
    seen(/Demo OTP: 1234/);
    await tap('1');
    await tap('2');
    await tap('Verify'); // OTP only half typed → snackbar error
    seen('Enter the 4-digit OTP');
    await tap('3');
    await tap('4');
    await tap('Verify');

    // The sign-up form: the server checks the name is free.
    seen('Register your boutique');
    await tap('Continue');
    seen('Please enter the boutique name.');
    await fireEvent.changeText(screen.getByLabelText('Boutique name'), 'Sri Vani Boutique');
    await fireEvent.changeText(screen.getByLabelText('Owner name'), 'Navya Rao');
    await fireEvent.changeText(screen.getByLabelText('Shop address'), 'Plot 12, Madhapur Main Road');
    await fireEvent.changeText(screen.getByLabelText('Area'), 'Madhapur');
    await tap('Continue');
    seen(/“Sri Vani Boutique” is already on My Boutique/);
    await fireEvent.changeText(screen.getByLabelText('Boutique name'), 'Navya Designs');
    await tap('Continue');
    seen(/We’re checking Navya Designs/);
    expect(partnerOf('9000000001')?.boutique?.name).toBe('Navya Designs');

    seen('Set up your boutique');
    seen('Navya Designs · Navya Rao');
    await tap('Continue KYC');
    await tap('Save & Next');
    // A new boutique starts with no prices.
    await tap('Submit for Approval');
    seen('Turn on at least one service to continue');
    await tap('Toggle Blouse');
    await tap(/^Edit Blouse price/);
    await fireEvent.changeText(screen.getByLabelText('Blouse price'), '800');
    await tap('Submit for Approval');
    // Waiting for the admin: back on the checklist, prices kept on the server.
    seen('Prices saved · customers see them once you’re approved');
    seen('Set up your boutique');
    expect(partnerOf('9000000001')!.boutique!.rateCard.prices).toEqual({ blouse: 800 });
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

    // Customer pays in her app → the partner pulls to refresh → stitching can start
    customerStep('MB1024', { type: 'customerPay' }, { advancePayment: { paidAt: new Date().toISOString(), method: 'PhonePe UPI' } });
    await pullToRefresh();
    await tap('Update Stage');
    await tap(/^Ready for delivery, /);
    await tap('Mark Ready for Delivery');

    // Handover: the advance is paid; she picks how to pay the ₹900 balance in her app
    seen('40% advance ₹600 paid in app ✓');
    seen('₹900');
    seen('Priya picks this in her app at delivery.');
    await tap('Request Customer Confirmation');
    seen('Complete the packing checklist');
    await tap(/ironed/);
    await tap('Leftover fabric packed');
    await tap('Invoice printed');
    await tap('Request Customer Confirmation');
    seen('Priya pays ₹900 and confirms in her app');

    // She chooses cash at the door → the partner collects it
    customerPatch('MB1024', { balancePayment: { method: 'cash', paidAt: null } });
    await pullToRefresh();
    seen(/Waiting for Priya to confirm/);
    seen(/taken off what goes into your wallet/);

    customerStep('MB1024', { type: 'customerConfirmDelivery' }, { deliveredAt: new Date().toISOString(), balancePayment: { method: 'cash', paidAt: new Date().toISOString() } });
    await pullToRefresh();
    await settle();
    seen('Order delivered!');
    // A free booking (the first of 3): no commission, so ₹1,500 earning − ₹900 cash she already holds
    seen('Platform commission (0% · free booking)');
    seen('+₹600');
    seen('− ₹900');
    seen('Added to your wallet');
    await tap('Back to Home');
    seen('Today’s schedule');
    await view.unmount();
  });

  it('rejects a request', async () => {
    const view = await renderApp(stackState('IncomingOrder', { orderId: 'MB1035' }));
    await tap('Reject');
    seen('Why can’t you take it? Anitha sees this.');
    await tap('Fully booked on that day');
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
    seen('Withdrawal of ₹12,400 requested · reaches HDFC ··4417 in 1–2 working days.');
    seen('₹12,400 on its way to HDFC ··4417 · weekly limit used');
    seen('₹0');
    seen(/· WD1002 · Processing$/); // the history starts again from the top
    await tap('Withdraw');
    seen('There’s nothing in your wallet to withdraw yet.');
    await view.unmount();
  });
});
