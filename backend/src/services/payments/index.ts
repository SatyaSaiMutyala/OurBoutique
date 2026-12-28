import { env } from '../../config/env.js';
import { razorpayGateway } from './razorpay.js';
import { testGateway } from './test.js';
import type { PaymentGatewayDriver } from './types.js';

export type { GatewayOrder, GatewayPayment, GatewayRefund, PaymentGatewayDriver } from './types.js';
export { TEST_SIGNATURE, TEST_WEBHOOK_SECRET } from './test.js';

/** Picked by PAYMENTS_DRIVER in .env. */
export const gateway: PaymentGatewayDriver =
  env.PAYMENTS_DRIVER === 'razorpay' ? razorpayGateway(env.RAZORPAY_KEY_ID!, env.RAZORPAY_KEY_SECRET!, env.RAZORPAY_WEBHOOK_SECRET) : testGateway();
