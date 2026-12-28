import { createHmac, timingSafeEqual } from 'node:crypto';
import { ApiError } from '../../lib/ApiError.js';
import { HttpStatus } from '../../lib/httpStatus.js';
import { Messages } from '../../lib/messages.js';
import type { GatewayPayment, PaymentGatewayDriver } from './types.js';

const API = 'https://api.razorpay.com/v1';
const TIMEOUT_MS = 15_000;

const hmac = (secret: string, data: string | Buffer) => createHmac('sha256', secret).update(data).digest('hex');
const sameHex = (a: string, b: string) => a.length === b.length && timingSafeEqual(Buffer.from(a), Buffer.from(b));

type RazorpayPayment = { id: string; order_id: string | null; status: GatewayPayment['status']; method: string | null; amount: number; error_description: string | null };

/** Razorpay over its REST API (no SDK needed). Test keys (rzp_test_…) move no real money. */
export function razorpayGateway(keyId: string, keySecret: string, webhookSecret: string | undefined): PaymentGatewayDriver {
  const auth = `Basic ${Buffer.from(`${keyId}:${keySecret}`).toString('base64')}`;

  async function call<T>(method: 'GET' | 'POST', path: string, body?: unknown): Promise<T> {
    let res: Response;
    try {
      const init: RequestInit = { method, headers: { authorization: auth, 'content-type': 'application/json' }, signal: AbortSignal.timeout(TIMEOUT_MS) };
      if (method === 'POST') init.body = JSON.stringify(body ?? {});
      res = await fetch(`${API}${path}`, init);
    } catch {
      throw new ApiError(HttpStatus.SERVICE_UNAVAILABLE, Messages.paymentsUnavailable, 'gateway_unreachable');
    }
    const data = (await res.json().catch(() => ({}))) as { error?: { description?: string } } & T;
    if (!res.ok) {
      // Razorpay's own sentence (e.g. "The refund amount is greater than the amount captured") helps the admin.
      const reason = data.error?.description;
      console.error(`[razorpay] ${method} ${path} → ${res.status} ${reason ?? ''}`);
      throw new ApiError(res.status >= 500 ? HttpStatus.SERVICE_UNAVAILABLE : HttpStatus.BAD_REQUEST, reason ? Messages.gatewaySaid(reason) : Messages.paymentsUnavailable, 'gateway_error');
    }
    return data;
  }

  return {
    name: 'razorpay',
    keyId,
    async createOrder({ amountPaise, receipt, notes }) {
      const o = await call<{ id: string; amount: number }>('POST', '/orders', { amount: amountPaise, currency: 'INR', receipt: receipt.slice(0, 40), notes });
      return { id: o.id, amountPaise: o.amount, currency: 'INR' };
    },
    verifyCheckout({ orderId, paymentId, signature }) {
      return sameHex(hmac(keySecret, `${orderId}|${paymentId}`), signature);
    },
    async fetchPayment(paymentId) {
      const p = await call<RazorpayPayment>('GET', `/payments/${encodeURIComponent(paymentId)}`);
      return { id: p.id, orderId: p.order_id, status: p.status, method: p.method, amountPaise: p.amount, error: p.error_description };
    },
    async capture(paymentId, amountPaise) {
      await call('POST', `/payments/${encodeURIComponent(paymentId)}/capture`, { amount: amountPaise, currency: 'INR' });
    },
    async refund(paymentId, amountPaise, notes) {
      const r = await call<{ id: string; status: 'pending' | 'processed' | 'failed' }>('POST', `/payments/${encodeURIComponent(paymentId)}/refund`, { amount: amountPaise, speed: 'normal', notes });
      return { id: r.id, status: r.status };
    },
    verifyWebhook(rawBody, signature) {
      if (!webhookSecret || !signature) return false;
      return sameHex(hmac(webhookSecret, rawBody), signature);
    },
  };
}
