import type { RootState } from '../store';
import { cashCollected, commissionEarned, dressCommissionOf, dressOrderTotal } from './orders';

/** The money picture the dashboard and Money page show (all ₹). */
export function moneySummary(s: RootState) {
  const payments = s.money.payments;
  const online = payments.filter(p => !p.cash && p.kind !== 'refund').reduce((t, p) => t + p.amount, 0);
  const refunds = -payments.filter(p => p.kind === 'refund').reduce((t, p) => t + p.amount, 0);
  const cash = s.orders.reduce((t, o) => t + cashCollected(o), 0);
  const tailoringCommission = s.orders.reduce((t, o) => t + commissionEarned(o), 0);
  const dressCommission = s.dresses.orders.filter(o => o.status === 'delivered').reduce((t, o) => t + dressCommissionOf(o), 0);
  const wallets = s.boutiques.reduce((t, b) => t + b.wallet, 0);
  const toPay = s.money.withdrawals.filter(w => w.status === 'requested');
  const paidOut = s.money.withdrawals.filter(w => w.status === 'paid').reduce((t, w) => t + w.amount, 0);
  const dressSales = s.dresses.orders.filter(o => o.status !== 'cancelled').reduce((t, o) => t + dressOrderTotal(o), 0);
  return {
    /** Paid to us online by customers (advances, online balances, dress orders). */
    online,
    refunds,
    /** Balances customers paid in cash to the boutique / delivery partner. */
    cash,
    tailoringCommission,
    dressCommission,
    commission: tailoringCommission + dressCommission,
    /** Owed to boutiques right now. */
    wallets,
    withdrawalsToPay: toPay.reduce((t, w) => t + w.amount, 0),
    withdrawalsToPayCount: toPay.length,
    paidOut,
    dressSales,
  };
}
