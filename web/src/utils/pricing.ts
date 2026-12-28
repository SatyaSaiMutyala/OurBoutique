import { quoteOrder, type DesignLevel, type OrderQuote, type PiecePrice } from '../contract';
import type { BillLine, BoutiqueService, Coupon, Speed } from '../types/models';

/** Pricing rules live in the cross-app contract (docs/ORDER_FLOW.md). The contract quote: `customerLines`, `discount` and `customerTotal` are what the customer sees. */
export type Quote = OrderQuote;

/** One booked item: how many pieces, the design level picked, and the price of one piece. */
export type CartLine = { service: BoutiqueService; qty: number; design?: DesignLevel; unit: PiecePrice };

/** "Blouse × 2" · "Blouse × 2, Gown" (the design level is shown separately). */
export const cartLabel = (lines: CartLine[]) =>
  lines
    .filter(l => l.qty > 0)
    .map(l => (l.qty > 1 ? `${l.service.name} × ${l.qty}` : l.service.name))
    .join(', ');

/** "Medium Design" · "Basic Design, Custom / Bridal Design" */
export const designsLabel = (lines: CartLine[]) => [...new Set(lines.filter(l => l.qty > 0 && l.design).map(l => l.design!.name))].join(', ');

/** Some design is priced by the tailor at the home visit (custom / bridal). */
export const hasQuoteAtVisit = (lines: CartLine[]) => lines.some(l => l.qty > 0 && l.unit.quoteAtVisit);

export function couponDiscount(coupon: Coupon | undefined, stitching: number): number {
  if (!coupon || stitching <= 0) return 0;
  if (coupon.minOrder && stitching < coupon.minOrder) return 0;
  if (coupon.flat) return Math.min(coupon.flat, stitching);
  if (coupon.percent) return Math.min(Math.round((stitching * coupon.percent) / 100), coupon.maxOff ?? Infinity);
  return 0;
}

/**
 * Estimate shown while booking (Blouse × 2 → ₹1,400 + ₹100 home visit = ₹1,500), design
 * charges included. Nothing is charged at booking — the tailor confirms the final bill at the
 * home visit (and prices a custom design); then the customer pays the advance, the rest at delivery.
 * Her rewards balance comes off the stitching left after the coupon (a "Rewards" line).
 */
export function quote(lines: CartLine[], speed: Speed, coupon?: Coupon, rewardsBalance = 0): Quote {
  const stitching = lines.reduce((sum, l) => sum + l.qty * l.unit.total, 0);
  return quoteOrder({
    stitching,
    fastrack: speed === 'fastrack',
    couponDiscount: couponDiscount(coupon, stitching),
    // Her rewards come off by themselves (what fits after the coupon), like the server does.
    rewards: rewardsBalance,
    itemsLabel: cartLabel(lines) || 'Stitching',
  });
}

/** Sum of stored customer bill lines minus the coupon — equals the quote's `customerTotal`. */
export const billTotal = (bill: BillLine[], discount = 0) => bill.reduce((s, l) => s + l.amount, 0) - discount;
