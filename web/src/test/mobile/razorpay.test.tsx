import { screen, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { afterEach, beforeEach, describe, expect, it } from 'vitest';
import { fakeOrders } from '../fakeOrders';
import { renderApp, setViewport, VIEWPORTS } from '../renderApp';

/**
 * With Razorpay keys on the server (`gateway: "razorpay"`), paying opens Razorpay Standard Checkout.
 * The checkout is stubbed here: it records the options and either pays or is closed.
 */
type Options = { key: string; amount: number; order_id: string; prefill: { method?: string; contact?: string }; handler: (r: object) => void; modal: { ondismiss: () => void } };
let opened: Options[] = [];
let behaviour: 'pay' | 'close' = 'pay';

class FakeRazorpay {
  private o: Options;
  constructor(o: Options) {
    this.o = o;
  }
  on() {}
  open() {
    opened.push(this.o);
    queueMicrotask(() =>
      behaviour === 'pay'
        ? this.o.handler({ razorpay_order_id: this.o.order_id, razorpay_payment_id: 'pay_RZP123456', razorpay_signature: 'rzp-signature' })
        : this.o.modal.ondismiss(),
    );
  }
}

const location = () => screen.getByTestId('location').getAttribute('data-location');

describe('phone UI · paying through Razorpay checkout', () => {
  beforeEach(() => {
    setViewport(VIEWPORTS.phone);
    fakeOrders.gateway = 'razorpay';
    opened = [];
    behaviour = 'pay';
    (window as unknown as { Razorpay: unknown }).Razorpay = FakeRazorpay;
  });
  afterEach(() => {
    delete (window as unknown as { Razorpay?: unknown }).Razorpay;
  });

  it('opens the checkout on her UPI choice and moves the order on once the server checks it', async () => {
    const user = userEvent.setup();
    renderApp('/orders/MB1039/pay');
    expect(await screen.findByRole('heading', { level: 1, name: 'Pay advance' })).toBeInTheDocument();
    await user.click(screen.getByRole('radio', { name: /Google Pay/ }));
    await user.click(screen.getByRole('button', { name: /Pay ₹600 with Google Pay/ }));

    await waitFor(() => expect(location()).toBe('/orders/MB1039'));
    expect(opened).toHaveLength(1);
    expect(opened[0]).toMatchObject({ key: 'rzp_test_key', amount: 60000, order_id: 'order_test_MB1039_advance', prefill: { method: 'upi', contact: '+919876543210' } });
    expect(await screen.findByText('Stitching in progress')).toBeInTheDocument();
  });

  it('closing the checkout charges nothing and keeps her on the payment', async () => {
    behaviour = 'close';
    const user = userEvent.setup();
    renderApp('/orders/MB1039/pay');
    await screen.findByRole('heading', { level: 1, name: 'Pay advance' });
    await user.click(screen.getByRole('button', { name: /Pay ₹600 with/ }));
    expect(await screen.findByText('Payment cancelled · nothing was charged.')).toBeInTheDocument();
    expect(location()).toBe('/orders/MB1039/pay');
    expect(fakeOrders.byCustomer.get('cus-priya')!.find(o => o.id === 'MB1039')!.status).toBe('awaitingPayment');
  });
});
