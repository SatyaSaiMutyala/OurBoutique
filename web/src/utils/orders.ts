import { ADVANCE_PCT, canPayBalance, isWorkStatus, splitPayment, toCustomerStage, WORK_PROGRESS, type CustomerStage } from '../contract';
import type { Order } from '../types/models';
import { formatINR } from './format';
import { billTotal } from './pricing';

/** What the customer sees for an order (derived from the contract status). */
export const customerStage = (o: Order): CustomerStage => toCustomerStage(o.status);

/** Customer total (= the contract quote's `customerTotal`). */
export const orderTotal = (o: Order) => billTotal(o.bill, (o.discount?.amount ?? 0) + (o.rewards ?? 0));

/** The advance (paid after measurements) and the balance (paid at delivery) of the order. */
export const orderSplit = (o: Order) => splitPayment(orderTotal(o));

export type PaymentDue = { kind: 'advance' | 'balance'; amount: number; label: string };

/**
 * What the customer can pay now: the advance once the bill is ready, or the balance while the
 * order is out for delivery (unless already paid online or cash was chosen). Null = nothing.
 */
export function paymentDue(o: Order): PaymentDue | null {
  const { advance, balance } = orderSplit(o);
  if (o.status === 'awaitingPayment') return { kind: 'advance', amount: advance, label: `${ADVANCE_PCT}% advance` };
  if (canPayBalance(o.status) && !o.balance) return { kind: 'balance', amount: balance, label: 'Balance' };
  return null;
}

/** "Pay 40% (₹600) after measurements · ₹900 at delivery" */
export function payPlanText(total: number) {
  const { advance, balance } = splitPayment(total);
  return `Pay ${ADVANCE_PCT}% (${formatINR(advance)}) after measurements · ${formatINR(balance)} at delivery`;
}

export const isOrderActive = (o: Order) => {
  const stage = customerStage(o);
  return stage !== 'delivered' && stage !== 'cancelled';
};

/** Happy-path order of customer stages (cancelled is off the path → index -1). */
export const STAGE_ORDER: CustomerStage[] = ['requested', 'visitScheduled', 'paymentDue', 'stitching', 'outForDelivery', 'delivered'];

export const stageIndex = (stage: CustomerStage) => STAGE_ORDER.indexOf(stage);

/** Partner work progress while stitching ("Cutting · 30%"), or null outside the work stages. */
export function workProgress(o: Order): { label: string; progress: number } | null {
  return isWorkStatus(o.status) ? WORK_PROGRESS[o.status] : null;
}

/** "Cutting · 30%" */
export const workProgressLabel = (p: { label: string; progress: number }) => `${p.label} · ${p.progress}%`;

/** Short status for pills/lists, e.g. "Out for delivery", "Visit Tue, 9 Dec". */
export function orderStatusLabel(o: Order): string {
  switch (customerStage(o)) {
    case 'requested':
      return 'Awaiting boutique';
    case 'visitScheduled':
      return `Visit ${o.visit.date}`;
    case 'paymentDue':
      return 'Advance due';
    case 'stitching':
      return `Stitching · ready ${o.readyBy ?? 'soon'}`;
    case 'outForDelivery':
      return o.balance ? 'Out for delivery' : 'Out for delivery · balance due';
    case 'delivered':
      return `Delivered ${o.deliveredOn ?? ''}`.trim();
    case 'cancelled':
      return 'Cancelled';
  }
}

/** Status pill colours used in the account order list. */
export function orderStatusTone(stage: CustomerStage): { bg: string; fg: string } {
  switch (stage) {
    case 'requested':
      return { bg: '#FFF3CF', fg: '#B07C00' };
    case 'outForDelivery':
      return { bg: '#FDEBD6', fg: '#C2610C' };
    case 'paymentDue':
      return { bg: '#FCD9EA', fg: '#A0156E' };
    case 'visitScheduled':
      return { bg: '#DDEBFB', fg: '#2563A8' };
    case 'stitching':
      return { bg: '#F1E4F7', fg: '#5B45B0' };
    case 'delivered':
      return { bg: '#E4F4EA', fg: '#22894D' };
    case 'cancelled':
      return { bg: '#F6F0F3', fg: '#6E5A72' };
  }
}
