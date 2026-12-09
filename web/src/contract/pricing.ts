/* GENERATED from shared/contract — do not edit here. Run `node scripts/sync-contract.mjs`. */
/**
 * PRICING — shared by customer web, customer app and partner app (and the backend).
 * There is NO platform fee for the customer. Booking is free; the customer pays the full
 * bill once, after the tailor has taken measurements.
 *
 *   orderValue      = stitching + home visit (₹100) + fastrack (₹300)      ← partner's quote
 *   visitWaiver     = home visit fee when stitching ≥ ₹1,500 (platform-funded)
 *   customerTotal   = orderValue − visitWaiver − coupon                    ← paid in full after measurements
 *   commission      = 15% of orderValue                                    ← partner side only
 *   partnerEarning  = orderValue − commission
 *
 * Example (design): Blouse × 2 = ₹1,400 + visit ₹100 → customer pays ₹1,500, partner earns ₹1,275.
 * Waivers and coupons are funded by the platform, so they never reduce the partner's earning.
 */

export const HOME_VISIT_FEE = 100;
export const FREE_VISIT_FROM = 1500;
export const FASTRACK_FEE = 300;
export const COMMISSION_RATE = 0.15;

export type PriceLine = { label: string; amount: number };

export type OrderQuote = {
  stitching: number;
  homeVisit: number;
  fastrack: number;
  orderValue: number;
  visitWaiver: number;
  discount: number;
  customerTotal: number;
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
    customerTotal: orderValue - visitWaiver - discount,
    commission,
    partnerEarning: orderValue - commission,
    customerLines,
  };
}
