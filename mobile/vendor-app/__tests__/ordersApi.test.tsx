/**
 * Tailoring orders through the API (Phase 4): the partner's steps go to the server, and its refusals
 * show in the snackbar as it words them. The fake API (helpers/fakeOrders.ts) applies the backend's
 * rules and messages.
 */
import { fireEvent, screen } from '@testing-library/react-native';
import { setDevice } from './helpers/device';
import { fakeApi, partnerOf } from './helpers/fakeApi';
import { fakeOrders } from './helpers/fakeOrders';
import { renderApp, settle, stackState, tabState } from './helpers/renderApp';

jest.useFakeTimers();

async function tap(matcher: string | RegExp) {
  const byLabel = screen.queryAllByLabelText(matcher);
  const nodes = byLabel.length ? byLabel : screen.getAllByText(matcher);
  await fireEvent.press(nodes[nodes.length - 1]);
  await settle();
}
const seen = (matcher: string | RegExp) => expect(screen.getAllByText(matcher).length).toBeGreaterThan(0);
const order = (id: string) => fakeOrders.list.find(o => o.id === id)!;

beforeEach(() => setDevice('phone'));

it('accepting a free booking takes no commission and uses one of the free bookings', async () => {
  const view = await renderApp(stackState('IncomingOrder', { orderId: 'MB1024' }));
  await tap('Accept order');
  expect(order('MB1024').status).toBe('accepted');
  expect(order('MB1024').earning).toMatchObject({ commissionPct: 0, freeBooking: true });
  expect(partnerOf('9876543210')!.boutique!.freeBookingsLeft).toBe(2);
  await view.unmount();
});

it('can’t take new orders while the security deposit is due (the server’s message)', async () => {
  Object.assign(partnerOf('9876543210')!.boutique!, { freeBookingsLeft: 0, deposit: { amount: 2000, status: 'due', paidOn: null, method: null, note: null } });
  const view = await renderApp(stackState('IncomingOrder', { orderId: 'MB1024' }));
  await tap('Accept order');
  seen('Pay your ₹2,000 security deposit to take new orders. Your current orders carry on as usual.');
  expect(order('MB1024').status).toBe('request');
  seen('NEW REQUEST'); // still on the request
  await view.unmount();
});

it('sends the reason the partner picked when rejecting', async () => {
  const view = await renderApp(stackState('IncomingOrder', { orderId: 'MB1035' }));
  await tap('Reject');
  await tap('Can’t visit that area');
  expect(order('MB1035')).toMatchObject({ status: 'rejected', cancelReason: 'Can’t visit that area', cancelledBy: 'partner' });
  await view.unmount();
});

it('a wrong visit code shows the server’s message and keeps the partner at the door', async () => {
  order('MB1024').status = 'accepted';
  const view = await renderApp(stackState('VerifyVisitCode', { orderId: 'MB1024' }));
  for (const d of ['5', '5', '5', '5']) await tap(d);
  seen('Code doesn’t match · ask the customer for the code shown in her app.');
  await tap('Verify & Collect Fabric');
  seen('Verify at doorstep');
  await view.unmount();
});

it('with delivery partners off (the default) the boutique delivers itself, nobody to choose', async () => {
  const view = await renderApp(stackState('DeliveryHandover', { orderId: 'MB1028' }));
  await settle();
  expect(screen.queryByText('Who delivers?')).toBeNull();
  expect(screen.queryByText('Ramesh')).toBeNull();
  await tap(/ironed/);
  await tap('Leftover fabric packed');
  await tap('Invoice printed');
  await tap('Request Customer Confirmation');
  expect(order('MB1028').status).toBe('outForDelivery');
  expect(order('MB1028').delivery).toMatchObject({ by: 'self', agent: null });
  await view.unmount();
});

it('hands a ready order to the delivery partner picked from the server’s list', async () => {
  (globalThis as unknown as { __testConfig: { settings: { deliveryPartners: boolean } } }).__testConfig.settings.deliveryPartners = true;
  const view = await renderApp(stackState('DeliveryHandover', { orderId: 'MB1028' }));
  await settle(); // the delivery partners load when the handover opens
  seen('Ramesh');
  seen('Suresh');
  await tap(/^Suresh, /);
  await tap(/ironed/);
  await tap('Leftover fabric packed');
  await tap('Invoice printed');
  await tap('Request Customer Confirmation');
  expect(order('MB1028').status).toBe('outForDelivery');
  expect(order('MB1028').delivery).toMatchObject({ by: 'agent', agent: { id: 'ag-suresh' } });
  seen(/Waiting for Kamala to pay/);
  await view.unmount();
});

describe('security deposit (paid in the app)', () => {
  const RazorpayCheckout = (jest.requireMock('react-native-razorpay') as { default: { open: jest.Mock } }).default;
  const dueNow = () =>
    Object.assign(partnerOf('9876543210')!.boutique!, { freeBookingsLeft: 0, deposit: { amount: 2000, status: 'due', paidOn: null, method: null, note: null } });

  it('pays the deposit from the request, then the order can be accepted', async () => {
    dueNow();
    const view = await renderApp(stackState('IncomingOrder', { orderId: 'MB1024' }));
    seen('Security deposit ₹2,000 due');
    await tap('Pay the ₹2,000 security deposit');
    seen('Security deposit ₹2,000 paid · you can take new orders again.');
    expect(partnerOf('9876543210')!.boutique!.deposit).toMatchObject({ status: 'paid', method: 'razorpay' });
    expect(screen.queryByText('Security deposit ₹2,000 due')).toBeNull();
    await tap('Accept order');
    expect(order('MB1024').status).toBe('accepted');
    await view.unmount();
  });

  it('Home shows the deposit; closing Razorpay charges nothing and it stays due', async () => {
    dueNow();
    fakeApi.gateway = 'razorpay';
    const view = await renderApp(tabState('Home'));
    seen('Security deposit ₹2,000 due');
    await tap('Pay the ₹2,000 security deposit');
    expect(RazorpayCheckout.open).toHaveBeenCalledWith(expect.objectContaining({ key: 'rzp_test_key', amount: 200000, order_id: 'order_test_deposit_sri-vani', description: 'Security deposit' }));
    seen('Payment cancelled · nothing was charged.');
    expect(partnerOf('9876543210')!.boutique!.deposit.status).toBe('due');
    seen('Security deposit ₹2,000 due');
    await view.unmount();
  });

  it('a Razorpay payment is checked by the server and clears the deposit', async () => {
    dueNow();
    fakeApi.gateway = 'razorpay';
    RazorpayCheckout.open.mockResolvedValueOnce({ razorpay_payment_id: 'pay_rzp1', razorpay_order_id: 'order_test_deposit_sri-vani', razorpay_signature: 'rzp-signature' });
    const view = await renderApp(tabState('Home'));
    await tap('Pay the ₹2,000 security deposit');
    seen('Security deposit ₹2,000 paid · you can take new orders again.');
    expect(screen.queryByText('Security deposit ₹2,000 due')).toBeNull();
    await view.unmount();
  });
});
