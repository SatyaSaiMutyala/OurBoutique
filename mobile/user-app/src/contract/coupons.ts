/* GENERATED from shared/contract — do not edit here. Run `node scripts/sync-contract.mjs`. */
/**
 * COUPONS — the codes customers can type while booking. The admin adds, edits and switches them off
 * (Phase 9); GET /api/config sends the ones customers can use now, so every app shows the admin's
 * list (`COUPONS` is updated in place). The server checks a code with the same rules. The discount
 * comes off the stitching only and is paid by us, so it never reduces the boutique's earning.
 *
 * A friend's referral code (e.g. "PRIYA100") also works in the coupon box, on her first booking only:
 * the admin's referral reward comes off, and the friend gets the same into her rewards once that order
 * is delivered.
 */
export type Coupon = {
  code: string;
  title: string;
  description: string;
  /** Flat rupees off. */
  flat?: number;
  /** Percent off stitching, capped at `maxOff`. */
  percent?: number;
  maxOff?: number;
  /** Minimum stitching amount. */
  minOrder?: number;
  /** Only on the customer's first booking. */
  firstOrderOnly?: boolean;
  /** Last day it works, YYYY-MM-DD (India time). */
  validTill?: string;
};

/** A coupon as the admin panel lists it. */
export type CouponView = Coupon & {
  active: boolean;
  /** Bookings that used it (cancelled ones not counted). */
  uses: number;
  createdAt: string;
};

/** What the admin sends to add or change one (`flat` or `percent`, not both). */
export type CouponBody = {
  code: string;
  title: string;
  description?: string;
  flat?: number | null;
  percent?: number | null;
  maxOff?: number | null;
  minOrder?: number | null;
  firstOrderOnly?: boolean;
  validTill?: string | null;
  active?: boolean;
};

/** The admin panel and the API check the same rules. */
export const COUPON_LIMITS = {
  /** 4–15 capital letters or digits. */
  code: /^[A-Z0-9]{4,15}$/,
  titleMin: 3,
  titleMax: 40,
  descriptionMax: 120,
  flatMax: 5000,
  percentMax: 90,
  amountMax: 100000,
} as const;

export const FIRST_ORDER_COUPON = 'FIRST100';

/** Until GET /api/config answers (the seed puts the same ones in the database). */
export const DEFAULT_COUPONS: readonly Coupon[] = [
  { code: 'FIRST100', title: '₹100 off', description: 'Your first order with any boutique', flat: 100, firstOrderOnly: true },
  { code: 'FEST25', title: 'Flat 25% off', description: 'Festive Week · up to ₹1,000', percent: 25, maxOff: 1000 },
  { code: 'MAGGAM150', title: '₹150 off', description: 'Orders above ₹1,200', flat: 150, minOrder: 1200 },
  { code: 'BRIDE', title: 'Free home visit', description: 'Bridal trial fitting', flat: 100 },
];

/** The coupons customers can use now (the admin's list once the config has loaded). */
export const COUPONS: Coupon[] = DEFAULT_COUPONS.map(c => ({ ...c }));

/** Puts the admin's coupons in place (same array, so lists that point at COUPONS stay current). */
export function setCoupons(list: Coupon[]) {
  COUPONS.splice(0, COUPONS.length, ...list.map(c => ({ ...c })));
}

export const findCoupon = (code: string) => COUPONS.find(c => c.code === code.trim().toUpperCase());

/** Rupees a coupon takes off this stitching amount (0 when it doesn't apply). */
export function couponDiscount(coupon: Coupon | undefined, stitching: number): number {
  if (!coupon || stitching <= 0) return 0;
  if (coupon.minOrder && stitching < coupon.minOrder) return 0;
  const off = coupon.percent ? Math.min(Math.round((stitching * coupon.percent) / 100), coupon.maxOff ?? Infinity) : (coupon.flat ?? 0);
  return Math.min(off, stitching);
}

/** "Min ₹1,200 · Max ₹1,000 off · First order only · Till 31 Dec" — the rules in one line. */
export function couponRules(c: Coupon): string {
  const inr = (n: number) => `₹${n.toLocaleString('en-IN')}`;
  const till = c.validTill ? new Date(`${c.validTill}T00:00:00Z`) : null;
  const MONTHS = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
  return [
    c.minOrder ? `Min ${inr(c.minOrder)}` : '',
    c.percent && c.maxOff ? `Max ${inr(c.maxOff)} off` : '',
    c.firstOrderOnly ? 'First order only' : '',
    till ? `Till ${till.getUTCDate()} ${MONTHS[till.getUTCMonth()]}` : '',
  ]
    .filter(Boolean)
    .join(' · ');
}
