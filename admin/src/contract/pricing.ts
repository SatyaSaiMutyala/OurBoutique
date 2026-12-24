/* GENERATED from shared/contract — do not edit here. Run `node scripts/sync-contract.mjs`. */
/**
 * PRICING — shared by customer web, customer app, partner app and admin panel (and the backend).
 * There is NO platform fee for the customer. Booking is free; the customer pays in two parts:
 * an advance after the tailor's measurements, and the rest at delivery (online, or cash when the
 * admin allows it). Every number below is an admin setting (`PLATFORM_SETTINGS`).
 *
 *   stitching       = Σ pieces × (item price + design charge)            ← boutique's prices (services.ts)
 *   orderValue      = stitching + home visit (₹100) + fastrack (₹300)      ← partner's quote
 *   visitWaiver     = home visit fee when stitching ≥ ₹1,500 (platform-funded)
 *   customerTotal   = orderValue − visitWaiver − coupon
 *   advance         = 40% of customerTotal                                 ← paid after measurements
 *   balance         = customerTotal − advance                              ← paid at delivery
 *   commission      = 15% of orderValue                                    ← partner side only
 *   partnerEarning  = orderValue − commission                              ← added to the partner's wallet
 *
 * Example: Blouse × 2 = ₹1,400 + visit ₹100 → customer pays ₹600 after measurements and ₹900 at
 * delivery; the partner earns ₹1,275. Waivers and coupons are platform-funded, so they never reduce
 * the partner's earning. When the balance is paid in cash, the partner keeps that cash, so their wallet
 * gets only the rest of the earning (`walletCredit`).
 */
import { PLATFORM_SETTINGS } from './settings';

export const HOME_VISIT_FEE = PLATFORM_SETTINGS.homeVisitFee;
export const FREE_VISIT_FROM = PLATFORM_SETTINGS.freeVisitFrom;
export const FASTRACK_FEE = PLATFORM_SETTINGS.fastrackFee;
export const COMMISSION_RATE = PLATFORM_SETTINGS.commissionPct / 100;
export const ADVANCE_RATE = PLATFORM_SETTINGS.advancePct / 100;
export const ADVANCE_PCT = PLATFORM_SETTINGS.advancePct;

export type PriceLine = { label: string; amount: number };

export type OrderQuote = {
  stitching: number;
  homeVisit: number;
  fastrack: number;
  orderValue: number;
  visitWaiver: number;
  discount: number;
  customerTotal: number;
  /** Paid after measurements. */
  advance: number;
  /** Paid at delivery. */
  balance: number;
  commission: number;
  partnerEarning: number;
  /** Bill lines the customer sees (waived visit shows as ₹0 → "Free"). */
  customerLines: PriceLine[];
};

export type QuoteInput = {
  /** Sum of item prices. */
  stitching: number;
  fastrack?: boolean;
  /** Coupon amount already worked out (capped at stitching). */
  couponDiscount?: number;
  /** Label of the stitching line, e.g. "Blouse × 2". */
  itemsLabel?: string;
};

export function quoteOrder({ stitching, fastrack = false, couponDiscount = 0, itemsLabel = 'Stitching' }: QuoteInput): OrderQuote {
  const hasItems = stitching > 0;
  const homeVisit = hasItems ? HOME_VISIT_FEE : 0;
  const fastrackFee = hasItems && fastrack ? FASTRACK_FEE : 0;
  const orderValue = stitching + homeVisit + fastrackFee;
  const visitWaiver = stitching >= FREE_VISIT_FROM ? homeVisit : 0;
  const discount = Math.max(0, Math.min(couponDiscount, stitching));
  const commission = Math.round(orderValue * COMMISSION_RATE);
  const customerTotal = orderValue - visitWaiver - discount;
  const { advance, balance } = splitPayment(customerTotal);

  const customerLines: PriceLine[] = [
    { label: itemsLabel, amount: stitching },
    { label: 'Home visit', amount: homeVisit - visitWaiver },
  ];
  if (fastrackFee) customerLines.push({ label: 'Fastrack (24 hrs)', amount: fastrackFee });

  return {
    stitching,
    homeVisit,
    fastrack: fastrackFee,
    orderValue,
    visitWaiver,
    discount,
    customerTotal,
    advance,
    balance,
    commission,
    partnerEarning: orderValue - commission,
    customerLines,
  };
}

/** Advance (after measurements) and balance (at delivery) of a customer total. */
export function splitPayment(customerTotal: number): { advance: number; balance: number } {
  const advance = Math.round(customerTotal * ADVANCE_RATE);
  return { advance, balance: customerTotal - advance };
}

/** How the customer pays the balance at delivery. */
export type BalanceMethod = 'online' | 'cash';

/**
 * What goes into the partner's wallet when the order is delivered. With a cash balance the
 * partner already holds that cash, so it is taken off the earning.
 */
export const walletCredit = (q: Pick<OrderQuote, 'partnerEarning' | 'balance'>, balanceMethod: BalanceMethod) =>
  balanceMethod === 'cash' ? q.partnerEarning - q.balance : q.partnerEarning;

/** "40% now · ₹600" helpers for copy. */
export const advanceLabel = `${ADVANCE_PCT}%`;
