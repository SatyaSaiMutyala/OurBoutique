import { formatINR } from '../utils/format';
import { ADVANCE_PCT } from '../contract';
import { orderSplit, orderTotal } from '../utils/orders';
import type { BillLine } from '../components/orders';
import type { Order } from '../types/models';

/** Final bill (after measurements): items, the total, then how it is paid — 40% advance + balance at delivery. */
export function billLines(order: Order): BillLine[] {
  const { advance, balance } = orderSplit(order);
  const advancePaid = Boolean(order.paidOn);
  const balancePaid = Boolean(order.balance?.paidOn);
  return [
    ...order.bill.map(line => ({ label: line.label, amount: line.amount })),
    { label: 'Total bill', amount: orderTotal(order), emphasis: 'total' as const, dividerBefore: true },
    { label: advancePaid ? `Advance paid (${ADVANCE_PCT}%)` : `Advance now (${ADVANCE_PCT}%)`, amount: advance },
    {
      label: balancePaid ? 'Balance paid' : order.balance?.method === 'cash' ? 'Balance · cash at delivery' : 'Balance at delivery',
      amount: balance,
    },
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

/** Same methods as the website. */
export const paymentMethods: PaymentMethod[] = [
  { id: 'phonepe', label: 'PhonePe UPI', shortName: 'PhonePe', subtitle: 'priya@ybl', glyph: 'Pe', tint: '#EFE6FA', glyphColor: '#5F259F' },
  { id: 'gpay', label: 'Google Pay', shortName: 'Google Pay', subtitle: 'priya@okhdfc', glyph: 'G', tint: '#E8F0FE', glyphColor: '#1A73E8' },
  { id: 'card', label: 'Credit / Debit card', shortName: 'Card', subtitle: 'Visa ending 4417', glyph: '▭', tint: '#FCD9EA', glyphColor: '#6E0A5E' },
  { id: 'netbanking', label: 'Net banking', shortName: 'Net banking', subtitle: 'All major banks', glyph: '₹', tint: '#E4F4EA', glyphColor: '#22894D' },
];

/** UPI ID added on Account → Payment methods. */
export const upiMethod = (upiId: string): PaymentMethod => ({
  id: `upi-${upiId}`,
  label: 'UPI ID',
  shortName: 'UPI',
  subtitle: upiId,
  glyph: 'UPI',
  tint: '#FCD9EA',
  glyphColor: '#6E0A5E',
});

/** Rows on Booking confirmed — no payment is taken at booking (estimate from the contract's `quoteOrder`). */
export function bookingSummaryRows(order: Order) {
  return [
    { label: 'Order ID', value: `#${order.id}` },
    { label: 'Services', value: order.item },
    { label: 'Home visit', value: `${order.visit.date} · ${order.visit.time}` },
    { label: 'Visit address', value: order.visit.address },
    ...(order.design ? [{ label: 'Design', value: order.design }] : []),
    { label: 'Estimated amount', value: formatINR(orderTotal(order)) },
    { label: 'Payment', value: `${ADVANCE_PCT}% after measurements · rest at delivery` },
  ];
}

/** Confirm delivery. */
export const deliveryChecklist = ['All items received', 'Fit checked at home', 'Fabric leftovers returned'];
export const deliveryChecklistDefault = [true, true, false];

/** Delivered & rate. */
export const ratingLabels = ['Tap to rate', 'Poor', 'Okay', 'Good', 'Loved it!', 'Excellent!'];
export const ratingTags = ['Perfect fit', 'Neat finishing', 'On time', 'Polite tailor', 'Good fabric care'];
export const ratingDefaults = { rating: 4, tags: [0, 1] };
