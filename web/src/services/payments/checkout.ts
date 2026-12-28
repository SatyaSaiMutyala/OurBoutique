import { checkoutMethodFor, testCheckoutResult, type CheckoutResult, type CheckoutView } from '../../contract';
import { colors } from '../../theme/tokens';

/** Razorpay Standard Checkout (loaded only when she pays, once per visit). */
const SCRIPT = 'https://checkout.razorpay.com/v1/checkout.js';

type RazorpayResponse = { razorpay_payment_id: string; razorpay_order_id: string; razorpay_signature: string };
type RazorpayOptions = {
  key: string;
  amount: number;
  currency: string;
  name: string;
  description: string;
  order_id: string;
  prefill: { name?: string; contact?: string; email?: string; method?: string };
  theme: { color: string };
  handler: (r: RazorpayResponse) => void;
  modal: { ondismiss: () => void; confirm_close?: boolean };
};
type RazorpayInstance = { open(): void; on(event: 'payment.failed', cb: () => void): void };
declare global {
  interface Window {
    Razorpay?: new (options: RazorpayOptions) => RazorpayInstance;
  }
}

let loading: Promise<void> | null = null;
function loadScript(): Promise<void> {
  if (window.Razorpay) return Promise.resolve();
  loading ??= new Promise<void>((resolve, reject) => {
    const s = document.createElement('script');
    s.src = SCRIPT;
    s.async = true;
    s.onload = () => resolve();
    s.onerror = () => {
      loading = null;
      s.remove();
      reject(new Error('checkout_unavailable'));
    };
    document.head.appendChild(s);
  });
  return loading;
}

export class CheckoutUnavailable extends Error {}

/**
 * Opens the payment for a checkout the server made. Resolves what Razorpay returns (the server checks
 * its signature), or null when she closes the checkout without paying. In test mode (the server's
 * PAYMENTS_DRIVER=test) nothing opens: a test payment is sent at once and no money moves.
 * `choice` ("PhonePe", "Card"…) opens the checkout on that way of paying.
 */
export async function openCheckout(checkout: CheckoutView, choice?: string): Promise<CheckoutResult | null> {
  if (checkout.gateway === 'test') return testCheckoutResult(checkout, choice);
  try {
    await loadScript();
  } catch {
    throw new CheckoutUnavailable('We couldn’t open the secure checkout. Check your internet connection and try again.');
  }
  const Razorpay = window.Razorpay;
  if (!Razorpay || !checkout.keyId) throw new CheckoutUnavailable('We couldn’t open the secure checkout. Please try again.');
  const method = checkoutMethodFor(choice);
  return new Promise(resolve => {
    const rzp = new Razorpay({
      key: checkout.keyId!,
      amount: checkout.amountPaise,
      currency: checkout.currency,
      name: checkout.name,
      description: checkout.description,
      order_id: checkout.gatewayOrderId,
      prefill: { ...checkout.prefill, ...(method ? { method } : {}) },
      theme: { color: colors.primary },
      handler: r => resolve({ gatewayOrderId: r.razorpay_order_id, gatewayPaymentId: r.razorpay_payment_id, signature: r.razorpay_signature, ...(choice ? { via: choice } : {}) }),
      // A failed try stays in the checkout so she can try another way; closing it means "not now".
      modal: { ondismiss: () => resolve(null) },
    });
    rzp.open();
  });
}
