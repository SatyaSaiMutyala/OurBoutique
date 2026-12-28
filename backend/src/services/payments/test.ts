import { createHmac, randomBytes } from 'node:crypto';
import type { PaymentGatewayDriver } from './types.js';

/** The signature the apps send in test mode (no checkout opens). */
export const TEST_SIGNATURE = 'test';
/** Test webhooks are signed with this secret (tests only). */
export const TEST_WEBHOOK_SECRET = 'test-webhook-secret';

/**
 * PAYMENTS_DRIVER=test: works without Razorpay keys. Orders are "order_test_…"; the apps skip the
 * checkout and send a "pay_test_…" id with the signature "test". Refunds are processed at once.
 * Never in production.
 */
export function testGateway(): PaymentGatewayDriver {
  return {
    name: 'test',
    keyId: null,
    async createOrder({ amountPaise }) {
      return { id: `order_test_${randomBytes(7).toString('hex')}`, amountPaise, currency: 'INR' };
    },
    verifyCheckout({ orderId, paymentId, signature }) {
      return orderId.startsWith('order_test_') && /^pay_test_[A-Za-z0-9]{4,40}$/.test(paymentId) && signature === TEST_SIGNATURE;
    },
    async fetchPayment(paymentId) {
      return { id: paymentId, orderId: null, status: 'captured', method: null, amountPaise: 0, error: null };
    },
    async capture() {},
    async refund() {
      return { id: `rfnd_test_${randomBytes(7).toString('hex')}`, status: 'processed' };
    },
    verifyWebhook(rawBody, signature) {
      return !!signature && createHmac('sha256', TEST_WEBHOOK_SECRET).update(rawBody).digest('hex') === signature;
    },
  };
}
