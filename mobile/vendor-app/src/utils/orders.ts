import { WORK_PROGRESS, WORK_STATUSES, isWorkStatus, quoteOrder, walletCredit, type OrderQuote } from '../contract';
import type { ChargeLine, OrderStage, VendorOrder, WorkStage } from '../types/models';

/* ─── Pricing (cross-app contract: src/contract/pricing.ts) ─────────── */

/** Sum of the item prices (the stitching part of the quote). */
export const stitchingOf = (o: VendorOrder) => o.items.reduce((sum, i) => sum + i.price, 0);

/**
 * The order's quote: the server's bill and earning when it sent them, otherwise worked out exactly
 * as the customer apps and the backend do (e.g. while the tailor types a custom-design price).
 */
export const quoteOf = (o: VendorOrder): OrderQuote => o.quote ?? quoteOrder({ stitching: stitchingOf(o), fastrack: o.speed === 'fastrack' });

/** Order value the partner quotes: items + home visit + fastrack. */
export const orderValue = (o: VendorOrder) => quoteOf(o).orderValue;

export const commissionOf = (o: VendorOrder) => quoteOf(o).commission;

/** What the partner earns after the platform commission. */
export const earningOf = (o: VendorOrder) => quoteOf(o).partnerEarning;

/**
 * The customer's whole bill (no platform fee; a home visit waived by the platform and coupons
 * are not deducted from the partner's earning). Paid as an advance + a balance.
 */
export const customerPaysOf = (o: VendorOrder) => quoteOf(o).customerTotal;

/** Paid in the app after measurements (the admin's advance %); stitching starts after it. */
export const advanceOf = (o: VendorOrder) => quoteOf(o).advance;

/** Paid at delivery: online in the app, or in cash to the partner. */
export const balanceOf = (o: VendorOrder) => quoteOf(o).balance;

/** Added to the wallet on delivery: the earning, minus a cash balance the partner already holds. */
export const walletCreditOf = (o: VendorOrder) => walletCredit(quoteOf(o), o.balance?.method ?? 'online');

/** Items still waiting for the tailor's custom-design price (quoted at the visit). */
export const needsQuote = (item: VendorOrder['items'][number]) => item.awaitingQuote ?? (item.design?.kind === 'quote' && !item.design.charge);

/** Charges on top of the items (home visit, fastrack), derived from the quote. */
export function orderExtras(o: VendorOrder): ChargeLine[] {
  const quote = quoteOf(o);
  const extras: ChargeLine[] = [];
  if (quote.homeVisit > 0) extras.push({ label: 'Home visit', amount: quote.homeVisit });
  if (quote.fastrack > 0) extras.push({ label: 'Fastrack (24 hrs)', amount: quote.fastrack });
  return extras;
}

/* ─── Work stages ──────────────────────────────────────────────────── */

/** Partner copy for each work stage on "Update stage" (design 14). */
const WORK_STAGE_COPY: Record<WorkStage, { label: string; sub: string }> = {
  fabricCollected: { label: 'Fabric collected', sub: 'Measurements taken · advance received' },
  cutting: { label: 'Cutting', sub: 'Pattern & cutting' },
  stitching: { label: 'Stitching', sub: 'Main stitching work' },
  qualityCheck: { label: 'Quality check & finishing', sub: 'Trial fit, hooks, ironing' },
  ready: { label: 'Ready for delivery', sub: 'Customer gets notified' },
};

/** Work stages shown on "Update stage", in contract order with the contract's progress values. */
export const WORK_STAGES: { key: WorkStage; label: string; sub: string; progress: number }[] = WORK_STATUSES.map(key => ({
  key,
  ...WORK_STAGE_COPY[key],
  progress: WORK_PROGRESS[key].progress,
}));

export const isWorkStage = isWorkStatus;

export const workStageIndex = (stage: OrderStage) => (WORK_STATUSES as readonly OrderStage[]).indexOf(stage);

/* ─── Stage helpers ────────────────────────────────────────────────── */

/** Steps of the order-details stepper (design 10). */
export const ORDER_STEPS = ['Accepted', 'Visit', 'Stitching', 'Ready', 'Delivered'] as const;

/** Index into ORDER_STEPS (−1 for a request not accepted yet, or one that was rejected / cancelled). */
export function orderStepIndex(stage: OrderStage): number {
  switch (stage) {
    case 'request':
    case 'rejected':
    case 'cancelled':
      return -1;
    case 'accepted':
      return 0;
    case 'awaitingPayment':
      return 1;
    case 'fabricCollected':
    case 'cutting':
    case 'stitching':
    case 'qualityCheck':
      return 2;
    case 'ready':
    case 'outForDelivery':
      return 3;
    case 'delivered':
      return 4;
  }
}

/** Short human label for a stage. */
export const STAGE_LABELS: Record<OrderStage, string> = {
  request: 'New request',
  accepted: 'Visit scheduled',
  awaitingPayment: 'Awaiting payment',
  fabricCollected: 'Fabric collected',
  cutting: 'Cutting',
  stitching: 'Stitching',
  qualityCheck: 'Quality check',
  ready: 'Ready',
  outForDelivery: 'Out for delivery',
  delivered: 'Delivered',
  rejected: 'Rejected',
  cancelled: 'Cancelled by customer',
};

/** Work-board columns (design 13). */
export type BoardColumn = 'awaitingPayment' | 'stitching' | 'qualityCheck' | 'ready';

export function boardColumnOf(stage: OrderStage): BoardColumn | undefined {
  switch (stage) {
    case 'awaitingPayment':
      return 'awaitingPayment';
    case 'fabricCollected':
    case 'cutting':
    case 'stitching':
      return 'stitching';
    case 'qualityCheck':
      return 'qualityCheck';
    case 'ready':
    case 'outForDelivery':
      return 'ready';
    case 'request':
    case 'accepted':
    case 'delivered':
    case 'rejected':
    case 'cancelled':
      return undefined;
  }
}

/** Finished orders: delivered, rejected by the partner or cancelled by the customer. */
export const isClosedOrder = (o: VendorOrder) =>
  o.stage === 'delivered' || o.stage === 'rejected' || o.stage === 'cancelled';

/** Accepted and not yet finished — i.e. on the partner's plate. */
export const isActiveOrder = (o: VendorOrder) => o.stage !== 'request' && !isClosedOrder(o);
