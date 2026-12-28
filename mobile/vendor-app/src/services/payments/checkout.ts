import RazorpayCheckout from 'react-native-razorpay';
import { checkoutMethodFor, testCheckoutResult, type CheckoutResult, type CheckoutView } from '../../contract';
import { colors } from '../../theme/colors';

/** What the native checkout sends back on success. */
type RazorpaySuccess = { razorpay_payment_id: string; razorpay_order_id: string; razorpay_signature: string };
/** On error: `description` is a sentence or Razorpay's JSON ({ error: { reason: "payment_cancelled" } }). */
type RazorpayError = { code?: number; description?: string; error?: { reason?: string; description?: string } };

export class CheckoutFailed extends Error {}

/** Closed by her (back button / ✕) rather than a failed payment. */
function wasCancelled(e: RazorpayError): boolean {
  const text = `${e.description ?? ''} ${e.error?.reason ?? ''} ${e.error?.description ?? ''}`;
  return /cancel/i.test(text);
}

/**
 * Opens Razorpay's native checkout (iOS and Android) for a checkout the server made. Resolves what
 * Razorpay returns — the server checks its signature — or null when she closes it without paying.
 * In test mode (the server's PAYMENTS_DRIVER=test) nothing opens: a test payment is sent at once.
 * `choice` ("PhonePe", "Card"…) opens the checkout on that way of paying.
 */
export async function openCheckout(checkout: CheckoutView, choice?: string): Promise<CheckoutResult | null> {
  if (checkout.gateway === 'test') return testCheckoutResult(checkout, choice);
  if (!checkout.keyId) throw new CheckoutFailed('We couldn’t open the secure checkout. Please try again.');
  const method = checkoutMethodFor(choice);
  try {
    const r = (await RazorpayCheckout.open({
      key: checkout.keyId,
      amount: checkout.amountPaise,
      currency: checkout.currency,
      name: checkout.name,
      description: checkout.description,
      order_id: checkout.gatewayOrderId,
      prefill: { ...checkout.prefill, ...(method ? { method } : {}) },
      theme: { color: colors.primary },
    })) as RazorpaySuccess;
    return { gatewayOrderId: r.razorpay_order_id, gatewayPaymentId: r.razorpay_payment_id, signature: r.razorpay_signature, ...(choice ? { via: choice } : {}) };
  } catch (err) {
    const e = (err ?? {}) as RazorpayError;
    if (wasCancelled(e)) return null;
    throw new CheckoutFailed('The payment didn’t go through · nothing was charged. Please try again or pick another way to pay.');
  }
}
