/** A Razorpay order (what the checkout opens with). Amounts are in paise. */
export type GatewayOrder = { id: string; amountPaise: number; currency: 'INR' };

export type GatewayPayment = {
  id: string;
  orderId: string | null;
  /** Razorpay: created → authorized → captured (or failed); refunded once fully refunded. */
  status: 'created' | 'authorized' | 'captured' | 'refunded' | 'failed';
  /** "upi", "card", "netbanking", "wallet", "emi", … */
  method: string | null;
  amountPaise: number;
  error: string | null;
};

export type GatewayRefund = { id: string; status: 'pending' | 'processed' | 'failed' };

/**
 * Takes payments. "razorpay" talks to Razorpay (test or live keys); "test" is a local stand-in so the
 * whole flow works without keys: the apps skip the checkout and send a test payment id.
 */
export interface PaymentGatewayDriver {
  readonly name: 'razorpay' | 'test';
  /** Razorpay's public key for the checkout (null in test mode). */
  readonly keyId: string | null;
  createOrder(input: { amountPaise: number; receipt: string; notes: Record<string, string> }): Promise<GatewayOrder>;
  /** The checkout's signature: proof the payment belongs to this order. */
  verifyCheckout(input: { orderId: string; paymentId: string; signature: string }): boolean;
  fetchPayment(paymentId: string): Promise<GatewayPayment>;
  /** Captures an authorized payment (Razorpay accounts set to manual capture). */
  capture(paymentId: string, amountPaise: number): Promise<void>;
  refund(paymentId: string, amountPaise: number, notes: Record<string, string>): Promise<GatewayRefund>;
  /** The webhook's X-Razorpay-Signature over the raw body. */
  verifyWebhook(rawBody: Buffer, signature: string | undefined): boolean;
}
