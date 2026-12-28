import { useAccess } from '../../access/access';
import { refundable, type PaymentGateway, type PaymentView } from '../../contract';

export const PART_LABEL = { advance: 'Advance', balance: 'Balance', deposit: 'Security deposit', dress: 'Dress order' } as const;
export const GATEWAY_LABEL: Record<PaymentGateway, string> = { razorpay: 'Razorpay', test: 'Test payment', cash: 'Cash at the door', manual: 'Recorded by admin' };

/** Only admins with Money: Edit refund. */
export function useCanRefund() {
  return useAccess().can('money', 'edit');
}

/** Rupees of this order still with us (what a cancellation gives back). */
export const refundableOfOrder = (payments: PaymentView[] | undefined) => (payments ?? []).reduce((t, p) => t + refundable(p), 0);
