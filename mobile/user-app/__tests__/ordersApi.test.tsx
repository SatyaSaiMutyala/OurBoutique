/**
 * Tailoring orders through the API (Phase 4): what the app sends when she books, and the server's
 * refusals shown in the snackbar as it words them. The fake API (helpers/fakeOrders.ts) applies the
 * backend's rules and messages.
 */
import { launchImageLibrary } from 'react-native-image-picker';
import { fakeApi } from './helpers/fakeApi';
import { fakeOrders, partnerStep } from './helpers/fakeOrders';
import { setDevice } from './helpers/device';
import { renderApp, stackState } from './helpers/renderApp';
import { seen, tap } from './helpers/ui';

jest.useFakeTimers();

const newOrder = () => fakeOrders.byCustomer.get('cus-priya')!.find(o => o.id === 'MB1045');

beforeEach(() => setDevice('phone'));

it('books the default cart: one item per piece for Priya, the visit day, her address and the example photo', async () => {
  const view = await renderApp(stackState('ReviewBooking'));
  await tap('Confirm booking');
  seen('Booking request sent');
  const order = newOrder()!;
  expect(order.items.map(i => [i.itemId, i.person, i.designLevelId])).toEqual([
    ['blouse', 'Priya', 'basic'],
    ['blouse', 'Priya', 'basic'],
  ]);
  expect(order.visit).toMatchObject({ date: '2025-12-03', time: '4:00 PM' });
  expect(order.visit.address).toMatch(/Pearl Plaza/);
  expect(order.referencePhoto).toBe('asset:gallery/ref1');
  expect(order.notes).toBe('Perfect fitting please. Add latkans at the back.');
  expect(fakeApi.calls).toContain('POST /me/orders');
  await view.unmount();
});

it('says why when the boutique isn’t taking bookings, and stays on the review', async () => {
  fakeApi.boutiques.find(b => b.id === 'sri-vani')!.online = false;
  const view = await renderApp(stackState('ReviewBooking'));
  await tap('Confirm booking');
  seen('Sri Vani Boutique isn’t taking new bookings right now. Please pick another boutique.');
  seen('Review Booking');
  expect(newOrder()).toBeUndefined();
  await view.unmount();
});

it('uploads her own photo first and books with it', async () => {
  (launchImageLibrary as jest.Mock).mockResolvedValueOnce({ assets: [{ uri: 'file:///my-design.png' }] });
  const view = await renderApp(stackState('ChooseDesign'));
  await tap('Upload a reference photo');
  await tap('Next: Book Appointment');
  await tap('Review Booking');
  await tap('Confirm booking');
  seen('Booking request sent');
  expect(fakeApi.calls).toEqual(expect.arrayContaining(['POST /uploads', 'POST /me/orders']));
  expect(newOrder()?.referencePhoto).toMatch(/^https:\/\/cdn\.test\/uploads\/up-\d+\.jpg$/);
  await view.unmount();
});

it('shows the server’s reason when the tailor has measured before she cancels', async () => {
  const view = await renderApp(stackState('ReviewBooking'));
  await tap('Confirm booking');
  await tap('Track Order');
  // Meanwhile the boutique accepts and measures in the partner app (her screen hasn't refreshed).
  partnerStep('MB1045', { type: 'partnerAccept' });
  partnerStep('MB1045', { type: 'partnerSubmitMeasurements' });
  await tap('Cancel booking');
  await tap('Yes, cancel');
  seen('This order can’t be cancelled now — the tailor has already measured. Please contact support.');
  expect(newOrder()?.status).toBe('awaitingPayment');
  await view.unmount();
});

describe('paying through Razorpay (Phase 5)', () => {
  const RazorpayCheckout = jest.requireMock('react-native-razorpay').default as { open: jest.Mock };
  const order = (id: string) => fakeOrders.byCustomer.get('cus-priya')!.find(o => o.id === id)!;
  beforeEach(() => RazorpayCheckout.open.mockClear());

  it('test mode: no checkout opens, the server confirms a test payment', async () => {
    const view = await renderApp(stackState('Payment', { orderId: 'MB1039' }));
    await tap(/^Pay ₹600 with /);
    seen(/Stitching in progress|Advance of ₹600 paid/);
    expect(RazorpayCheckout.open).not.toHaveBeenCalled();
    expect(order('MB1039').status).toBe('fabricCollected');
    expect(fakeApi.calls).toEqual(expect.arrayContaining(['POST /me/orders/MB1039/checkout', 'POST /me/orders/MB1039/checkout/verify']));
    await view.unmount();
  });

  it('opens the native checkout with the server’s Razorpay order and sends back its signature', async () => {
    fakeOrders.gateway = 'razorpay';
    RazorpayCheckout.open.mockResolvedValueOnce({ razorpay_order_id: 'order_test_MB1039_advance', razorpay_payment_id: 'pay_RZP123456', razorpay_signature: 'rzp-signature' });
    const view = await renderApp(stackState('Payment', { orderId: 'MB1039' }));
    await tap(/^Pay ₹600 with /);
    expect(RazorpayCheckout.open).toHaveBeenCalledWith(
      expect.objectContaining({ key: 'rzp_test_key', amount: 60000, currency: 'INR', order_id: 'order_test_MB1039_advance', prefill: expect.objectContaining({ contact: '+919876543210', method: 'upi' }) }),
    );
    expect(order('MB1039').status).toBe('fabricCollected');
    await view.unmount();
  });

  it('closing the checkout charges nothing; a failed payment says so — both stay on Pay advance', async () => {
    fakeOrders.gateway = 'razorpay';
    const view = await renderApp(stackState('Payment', { orderId: 'MB1039' }));
    await tap(/^Pay ₹600 with /); // the mock closes it by default
    seen('Payment cancelled · nothing was charged.');
    RazorpayCheckout.open.mockRejectedValueOnce({ code: 2, description: 'Payment failed. Your bank declined it.' });
    await tap(/^Pay ₹600 with /);
    seen('The payment didn’t go through · nothing was charged. Please try again or pick another way to pay.');
    seen('Pay advance');
    expect(order('MB1039').status).toBe('awaitingPayment');
    await view.unmount();
  });
});
