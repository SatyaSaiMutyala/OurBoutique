import type { OrderView } from '../../contract';
import { inr } from '../../utils/format';

/** One plain line about where the money of an order stands. */
export function paymentState(o: OrderView): string {
  const { advance, balance } = o.bill;
  const bal = o.balancePayment;
  switch (o.status) {
    case 'request':
    case 'accepted':
      return 'Nothing due yet (free booking)';
    case 'awaitingPayment':
      return `Advance ${inr(advance)} due`;
    case 'rejected':
    case 'cancelled':
      return o.refunded ? `Refunded ${inr(o.refunded)}` : 'Nothing paid';
    case 'delivered':
      return bal?.method === 'cash' ? `Fully paid · ${inr(balance)} in cash` : 'Fully paid online';
    case 'outForDelivery':
      if (bal?.paidAt) return bal.method === 'cash' ? `Balance ${inr(balance)} collected in cash` : `Balance ${inr(balance)} paid online`;
      if (bal?.method === 'cash') return `Advance paid · ${inr(balance)} in cash at the door`;
      return `Advance paid · balance ${inr(balance)} due now`;
    default:
      return `Advance paid · balance ${inr(balance)} at delivery`;
  }
}

/** What a delivered order added to the boutique's wallet (a cash balance is already with them). */
export function walletCreditOfView(o: OrderView): number {
  if (o.status !== 'delivered' || !o.earning) return 0;
  return o.balancePayment?.method === 'cash' ? o.earning.partnerEarning - o.bill.balance : o.earning.partnerEarning;
}
