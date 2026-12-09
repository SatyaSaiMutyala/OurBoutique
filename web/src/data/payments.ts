import type { PaymentMethodId } from '../types/models';

/** How the selected method is completed on the Payment page. */
export type PaymentMethodKind = 'upi' | 'card' | 'netbanking';

export type PaymentMethod = {
  id: Exclude<PaymentMethodId, 'cash'>;
  kind: PaymentMethodKind;
  /** "PhonePe UPI" — also stored on the order as `paidWith`. */
  label: string;
  /** Saved VPA / card, or a hint. */
  sub: string;
  /** Logo glyph in the 46px tile. */
  glyph: string;
  tint: string;
  tone: string;
  /** Used in the CTA: "Pay ₹1,500 with PhonePe". */
  shortName: string;
};

/**
 * Payment methods (design 06-checkout). Booking is free and nothing is paid on delivery,
 * so the design's "Pay balance on delivery" option is intentionally not offered.
 */
export const PAYMENT_METHODS: PaymentMethod[] = [
  { id: 'phonepe', kind: 'upi', label: 'PhonePe UPI', sub: 'priya@ybl', glyph: 'Pe', tint: '#EFE6FA', tone: '#5F259F', shortName: 'PhonePe' },
  { id: 'gpay', kind: 'upi', label: 'Google Pay', sub: 'priya@okhdfc', glyph: 'G', tint: '#E8F0FE', tone: '#1A73E8', shortName: 'Google Pay' },
  { id: 'card', kind: 'card', label: 'Credit / Debit card', sub: 'Visa ending 4417', glyph: '▭', tint: '#FBE3EE', tone: '#8E1655', shortName: 'Card' },
  { id: 'netbanking', kind: 'netbanking', label: 'Net banking', sub: 'All major banks', glyph: '₹', tint: '#E4F4EA', tone: '#22894D', shortName: 'Net banking' },
];

export const NET_BANKS = [
  'State Bank of India',
  'HDFC Bank',
  'ICICI Bank',
  'Axis Bank',
  'Kotak Mahindra Bank',
  'Bank of Baroda',
] as const;

/** name@bank — letters, digits, dot, underscore, hyphen before the @. */
export const UPI_ID_PATTERN = /^[\w.-]+@[\w]+$/;
