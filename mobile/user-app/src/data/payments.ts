import { formatINR } from '../utils/format';
import { orderTotal } from '../utils/orders';
import type { BillLine } from '../components/orders';
import type { Order } from '../types/models';

/** Final bill shown on the Payment screen (after measurements). */
export function billLines(order: Order): BillLine[] {
  return [
    ...order.bill.map(line => ({ label: line.label, amount: line.amount })),
    { label: 'Total to pay', amount: orderTotal(order), emphasis: 'total' as const, dividerBefore: true },
  ];
}

export type PaymentMethod = {
  id: string;
  label: string;
  /** Name used in the pay button: "Pay ₹1,500 with PhonePe". */
  shortName: string;
  subtitle: string;
  /** Glyph shown in the logo tile. */
  glyph: string;
  /** Brand tint of the logo tile and glyph colour (brand data, not theme). */
  tint: string;
  glyphColor: string;
};

export const paymentMethods: PaymentMethod[] = [
  { id: 'phonepe', label: 'PhonePe', shortName: 'PhonePe', subtitle: 'UPI · ••43210@ybl', glyph: 'Pe', tint: '#EFE6FA', glyphColor: '#5F259F' },
  { id: 'gpay', label: 'Google Pay', shortName: 'Google Pay', subtitle: 'UPI · priya@okhdfc', glyph: 'G', tint: '#E8F0FE', glyphColor: '#1A73E8' },
  { id: 'paytm', label: 'Paytm UPI', shortName: 'Paytm', subtitle: 'Link your account', glyph: 'P', tint: '#E5F6FD', glyphColor: '#00BAF2' },
  { id: 'card', label: 'Credit / Debit card', shortName: 'Card', subtitle: 'Visa ending 4417', glyph: '▭', tint: '#FBE3EE', glyphColor: '#8E1655' },
];

/** Rows on Booking confirmed — no payment is taken at booking (estimate from the contract's `quoteOrder`). */
export function bookingSummaryRows(order: Order) {
  return [
    { label: 'Order ID', value: `#${order.id}` },
    { label: 'Services', value: order.item },
    ...(order.design ? [{ label: 'Design', value: order.design }] : []),
    { label: 'Home visit', value: `${order.visit.date} · ${order.visit.time}` },
    ...(order.coupon ? [{ label: 'Coupon', value: order.coupon }] : []),
    { label: 'Estimated amount', value: formatINR(orderTotal(order)) },
    { label: 'Payment', value: 'After measurements' },
  ];
}

/** Confirm delivery. */
export const deliveryChecklist = ['All items received', 'Fit checked at home', 'Fabric leftovers returned'];
export const deliveryChecklistDefault = [true, true, false];

/** Delivered & rate. */
export const ratingLabels = ['Tap to rate', 'Poor', 'Okay', 'Good', 'Loved it!', 'Excellent!'];
export const ratingTags = ['Perfect fit', 'Neat finishing', 'On time', 'Polite tailor', 'Good fabric care'];
export const ratingDefaults = { rating: 4, tags: [0, 1] };
