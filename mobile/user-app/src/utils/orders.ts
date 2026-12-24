import { ADVANCE_PCT, canPayBalance, isWorkStatus, splitPayment, toCustomerStage, WORK_PROGRESS, type CustomerStage } from '../contract';
import type { Order } from '../types/models';

/** Steps shown in the Track order header. */
export const ORDER_STEPS = ['Booked', 'Measured', 'Stitching', 'Out', 'Delivered'] as const;

/** What the customer sees for an order (contract `toCustomerStage`). */
export const orderStage = (order: Order): CustomerStage => toCustomerStage(order.status);

const STAGE_INDEX: Record<CustomerStage, number> = {
  requested: 0,
  visitScheduled: 0,
  paymentDue: 1,
  stitching: 2,
  outForDelivery: 3,
  delivered: 4,
  cancelled: 0,
};

/** Position in `ORDER_STEPS`. */
export const stageIndex = (stage: CustomerStage) => STAGE_INDEX[stage];

/** Partner work stage while stitching ("Cutting · 30%"), else undefined. */
export const workProgress = (order: Order) => (isWorkStatus(order.status) ? WORK_PROGRESS[order.status] : undefined);

export const orderTotal = (order: Order) => order.bill.reduce((sum, line) => sum + line.amount, 0);

/** 40% advance (after measurements) and the balance (at delivery) of the final bill. */
export const orderSplit = (order: Order) => splitPayment(orderTotal(order));

export type PaymentDue = { kind: 'advance' | 'balance'; amount: number; label: string };

/**
 * What the customer can pay now: the advance once the bill is ready, or the balance while the
 * order is out for delivery (unless already paid online or cash was chosen). Null = nothing.
 */
export function paymentDue(order: Order): PaymentDue | null {
  const { advance, balance } = orderSplit(order);
  if (order.status === 'awaitingPayment') return { kind: 'advance', amount: advance, label: `${ADVANCE_PCT}% advance` };
  if (canPayBalance(order.status) && !order.balance) return { kind: 'balance', amount: balance, label: 'Balance' };
  return null;
}

/** "Pay 40% (₹600) after measurements · ₹900 at delivery" */
export function payPlanText(total: number, formatAmount: (n: number) => string) {
  const { advance, balance } = splitPayment(total);
  return `Pay ${ADVANCE_PCT}% (${formatAmount(advance)}) after measurements · ${formatAmount(balance)} at delivery`;
}

/** The visit can still be moved (before the tailor has come). */
export const canReschedule = (order: Order) => order.status === 'request' || order.status === 'accepted';

export const isOrderActive = (order: Order) => {
  const stage = orderStage(order);
  return stage !== 'delivered' && stage !== 'cancelled';
};

/** Short status used on pills: "Home visit · Tue 9 Dec", "Measured · Pay ₹1,500", "Delivered · 18 Nov". */
export function orderStatusLabel(order: Order, formatAmount: (n: number) => string): string {
  switch (orderStage(order)) {
    case 'requested':
      return 'Awaiting boutique';
    case 'visitScheduled':
      return `Home visit · ${order.visit.date}`;
    case 'paymentDue':
      return `Measured · Pay ${formatAmount(orderSplit(order).advance)} advance`;
    case 'stitching':
      return `${workProgress(order)?.label ?? 'Stitching'} · Ready ${order.readyBy ?? 'soon'}`;
    case 'outForDelivery':
      return order.balance ? 'Out for delivery' : `Out for delivery · ${formatAmount(orderSplit(order).balance)} due`;
    case 'delivered':
      return `Delivered · ${order.deliveredOn ?? ''}`.trim();
    case 'cancelled':
      return 'Cancelled';
  }
}

/** Which order deserves the Home banner: payment due → out for delivery → requested → visit → stitching. */
const PRIORITY: CustomerStage[] = ['paymentDue', 'outForDelivery', 'requested', 'visitScheduled', 'stitching'];

export function pickSpotlightOrder(orders: Order[]): Order | undefined {
  for (const stage of PRIORITY) {
    const match = orders.find(o => orderStage(o) === stage);
    if (match) return match;
  }
  return undefined;
}
