import { quoteOrder, type OrderQuote } from '../contract';
import type { BillLine, BoutiqueService, Coupon, Speed } from '../types/models';

/** Pricing rules live in the cross-app contract (docs/ORDER_FLOW.md). The contract quote: `customerLines`, `discount` and `customerTotal` are what the customer sees. */
export type Quote = OrderQuote;

export type CartLine = { service: BoutiqueService; qty: number };

/** "Blouse × 2" · "Blouse × 2, Gown" */
export const cartLabel = (lines: CartLine[]) =>
  lines
    .filter(l => l.qty > 0)
    .map(l => (l.qty > 1 ? `${l.service.name} × ${l.qty}` : l.service.name))
    .join(', ');

export function couponDiscount(coupon: Coupon | undefined, stitching: number): number {
  if (!coupon || stitching <= 0) return 0;
  if (coupon.minOrder && stitching < coupon.minOrder) return 0;
  if (coupon.flat) return Math.min(coupon.flat, stitching);
  if (coupon.percent) return Math.min(Math.round((stitching * coupon.percent) / 100), coupon.maxOff ?? Infinity);
  return 0;
}

/**
 * Estimate shown while booking (Blouse × 2 → ₹1,400 + ₹100 home visit = ₹1,500).
 * Nothing is charged at booking — the tailor confirms the final bill at the home visit
 * and the customer pays it in full then.
 */
export function quote(lines: CartLine[], speed: Speed, coupon?: Coupon): Quote {
  const stitching = lines.reduce((sum, l) => sum + l.qty * l.service.price, 0);
  return quoteOrder({
    stitching,
    fastrack: speed === 'fastrack',
    couponDiscount: couponDiscount(coupon, stitching),
    itemsLabel: cartLabel(lines) || 'Stitching',
  });
}

/** Sum of stored customer bill lines minus the coupon — equals the quote's `customerTotal`. */
export const billTotal = (bill: BillLine[], discount = 0) => bill.reduce((s, l) => s + l.amount, 0) - discount;
