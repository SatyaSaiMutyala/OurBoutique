import type { TailoringOrder } from '../../types/models';
import { inr } from '../../utils/format';
import { quoteOf } from '../../utils/orders';

/** One plain line about where the money of an order stands. */
export function paymentState(o: TailoringOrder): string {
  const q = quoteOf(o);
  switch (o.status) {
    case 'request':
    case 'accepted':
      return 'Nothing due yet (free booking)';
    case 'awaitingPayment':
      return `Advance ${inr(q.advance)} due`;
    case 'rejected':
    case 'cancelled':
      return o.refunded ? `Refunded ${inr(o.refunded)}` : 'Nothing paid';
    case 'delivered':
      return o.balance?.method === 'cash' ? `Fully paid · ${inr(q.balance)} in cash` : 'Fully paid online';
    case 'outForDelivery':
      if (o.balance?.paidOn) return o.balance.method === 'cash' ? `Balance ${inr(q.balance)} collected in cash` : `Balance ${inr(q.balance)} paid online`;
      return `Advance paid · balance ${inr(q.balance)} due now`;
    default:
      return `Advance paid · balance ${inr(q.balance)} at delivery`;
  }
}
