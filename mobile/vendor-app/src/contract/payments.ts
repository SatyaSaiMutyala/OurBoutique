/* GENERATED from shared/contract — do not edit here. Run `node scripts/sync-contract.mjs`. */
/**
 * PAYMENTS (Phase 5): the 40% advance after measurements and the balance at delivery go through
 * Razorpay checkout. The server makes a Razorpay order (`CheckoutView`), the app opens the checkout,
 * and sends back what Razorpay returns (`CheckoutResult`); the server checks its signature. The
 * Razorpay webhook has the final word if the app closes halfway.
 *
 * With PAYMENTS_DRIVER=test on the server (`gateway: 'test'`) no checkout opens: the app sends
 * `testCheckoutResult(checkout)` straight away. No money moves.
 */

/** advance / balance of a tailoring order · deposit = a boutique's security deposit (partner app) · dress = a dress order, paid up front */
export type PaymentPart = 'advance' | 'balance' | 'deposit' | 'dress';
/** razorpay · test (local test mode) · cash (collected at the door) · manual (recorded by an admin) */
export type PaymentGateway = 'razorpay' | 'test' | 'cash' | 'manual';
export type PaymentStatus = 'created' | 'paid' | 'failed';
export type RefundStatus = 'pending' | 'processed' | 'failed';

export type RefundView = {
  id: string;
  amount: number;
  status: RefundStatus;
  reason: string;
  failureReason: string | null;
  createdAt: string;
  processedAt: string | null;
};

export type PaymentView = {
  id: string;
  /** The tailoring order; null for a security deposit (then `boutique` says whose) or a dress order. */
  orderId: string | null;
  /** The dress order ("SO2043") of a `dress` payment. */
  dressOrderId: string | null;
  part: PaymentPart;
  amount: number;
  gateway: PaymentGateway;
  status: PaymentStatus;
  /** "UPI", "Card", "Netbanking", "Wallet", "Cash" */
  method: string | null;
  /** Razorpay "pay_…" */
  gatewayPaymentId: string | null;
  failureReason: string | null;
  /** Rupees given back (pending + processed refunds). */
  refunded: number;
  createdAt: string;
  paidAt: string | null;
  refunds: RefundView[];
  /** In the admin's Payments list. */
  customer?: { id: string; name: string };
  boutique?: { id: string; name: string };
};

/** What the app opens Razorpay checkout with (POST /me/orders/:id/checkout, POST /partner/deposit/checkout). */
export type CheckoutView = {
  paymentId: string;
  gateway: 'razorpay' | 'test';
  /** Razorpay's public key (null in test mode). */
  keyId: string | null;
  /** Razorpay "order_…" */
  gatewayOrderId: string;
  /** Rupees */
  amount: number;
  amountPaise: number;
  currency: 'INR';
  /** Shown at the top of the checkout. */
  name: string;
  description: string;
  prefill: { name?: string; contact?: string; email?: string };
};

/** What the checkout gives back (POST …/checkout/verify). */
export type CheckoutResult = {
  gatewayOrderId: string;
  gatewayPaymentId: string;
  signature: string;
  /** The app's choice ("PhonePe", "Card"…) — only used in test mode, Razorpay tells the server the real one. */
  via?: string;
};

/** Test mode: a made-up successful payment for this checkout (no money moves). */
export function testCheckoutResult(checkout: Pick<CheckoutView, 'gatewayOrderId'>, via?: string): CheckoutResult {
  const id = `pay_test_${Math.random().toString(36).slice(2, 12).padEnd(10, '0')}`;
  return { gatewayOrderId: checkout.gatewayOrderId, gatewayPaymentId: id, signature: 'test', ...(via ? { via } : {}) };
}

/** Razorpay's method ("upi") as people read it ("UPI"). */
export function paymentMethodLabel(method: string | null | undefined): string {
  switch ((method ?? '').toLowerCase()) {
    case 'upi':
      return 'UPI';
    case 'card':
      return 'Card';
    case 'netbanking':
      return 'Netbanking';
    case 'wallet':
      return 'Wallet';
    case 'emi':
      return 'EMI';
    case 'cash':
      return 'Cash';
    case '':
      return 'Online';
    default:
      return method!.charAt(0).toUpperCase() + method!.slice(1);
  }
}

/** Razorpay checkout's `method` for the app's choice, so the checkout opens on it (UPI apps → upi). */
export function checkoutMethodFor(choice: string | null | undefined): 'upi' | 'card' | 'netbanking' | 'wallet' | undefined {
  const c = (choice ?? '').toLowerCase();
  if (/upi|phonepe|gpay|google|paytm|bhim/.test(c)) return 'upi';
  if (/card|debit|credit/.test(c)) return 'card';
  if (/net ?bank/.test(c)) return 'netbanking';
  if (/wallet/.test(c)) return 'wallet';
  return undefined;
}

/** Money still with us for a payment (what a refund can give back). */
export const refundable = (p: Pick<PaymentView, 'status' | 'amount' | 'refunded' | 'gateway'>) => (p.status === 'paid' ? Math.max(0, p.amount - p.refunded) : 0);
