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
import { PLATFORM_SETTINGS, type PlatformSettings } from './settings';

/*
 * The admin's current numbers. They start as the defaults and are replaced when an app loads the
 * settings from the API (`applyAppConfig` in config.ts). They are `let` on purpose: every import
 * sees the new value, so code must read them when it runs, not copy them into a constant at load.
 */
export let HOME_VISIT_FEE = PLATFORM_SETTINGS.homeVisitFee;
export let FREE_VISIT_FROM = PLATFORM_SETTINGS.freeVisitFrom;
export let FASTRACK_FEE = PLATFORM_SETTINGS.fastrackFee;
export let COMMISSION_RATE = PLATFORM_SETTINGS.commissionPct / 100;
export let ADVANCE_RATE = PLATFORM_SETTINGS.advancePct / 100;
export let ADVANCE_PCT = PLATFORM_SETTINGS.advancePct;
/** "40%" */
export let advanceLabel = `${ADVANCE_PCT}%`;

/** Used by `applyAppConfig` only. */
export function setPricingSettings(s: PlatformSettings) {
  HOME_VISIT_FEE = s.homeVisitFee;
  FREE_VISIT_FROM = s.freeVisitFrom;
  FASTRACK_FEE = s.fastrackFee;
  COMMISSION_RATE = s.commissionPct / 100;
  ADVANCE_RATE = s.advancePct / 100;
  ADVANCE_PCT = s.advancePct;
  advanceLabel = `${ADVANCE_PCT}%`;
}

export type PriceLine = { label: string; amount: number };

export type OrderQuote = {
  stitching: number;
  homeVisit: number;
  fastrack: number;
  orderValue: number;
  visitWaiver: number;
  discount: number;
  /** Her rewards (scratch cards, referral) used on this booking — after the coupon, at most the stitching left. */
  rewards: number;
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
  /** Her rewards balance to use (the quote takes what fits: stitching − coupon). Paid by us, like coupons. */
  rewards?: number;
  /** Label of the stitching line, e.g. "Blouse × 2". */
  itemsLabel?: string;
};

/**
 * The numbers a quote uses. The apps leave it out (the admin's current values); the server passes the
 * settings it read, and an order's own commission % once the boutique has accepted it (free bookings: 0).
 */
export type QuoteRates = Pick<PlatformSettings, 'homeVisitFee' | 'freeVisitFrom' | 'fastrackFee' | 'commissionPct' | 'advancePct'>;

export function quoteOrder({ stitching, fastrack = false, couponDiscount = 0, rewards: rewardsBalance = 0, itemsLabel = 'Stitching' }: QuoteInput, rates?: QuoteRates): OrderQuote {
  const visitFee = rates ? rates.homeVisitFee : HOME_VISIT_FEE;
  const freeFrom = rates ? rates.freeVisitFrom : FREE_VISIT_FROM;
  const fastrackPrice = rates ? rates.fastrackFee : FASTRACK_FEE;
  const commissionRate = rates ? rates.commissionPct / 100 : COMMISSION_RATE;
  const hasItems = stitching > 0;
  const homeVisit = hasItems ? visitFee : 0;
  const fastrackFee = hasItems && fastrack ? fastrackPrice : 0;
  const orderValue = stitching + homeVisit + fastrackFee;
  const visitWaiver = stitching >= freeFrom ? homeVisit : 0;
  const discount = Math.max(0, Math.min(couponDiscount, stitching));
  const rewards = Math.max(0, Math.min(Math.floor(rewardsBalance), stitching - discount));
  const commission = Math.round(orderValue * commissionRate);
  const customerTotal = orderValue - visitWaiver - discount - rewards;
  const { advance, balance } = splitPayment(customerTotal, rates?.advancePct);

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
    rewards,
    customerTotal,
    advance,
    balance,
    commission,
    partnerEarning: orderValue - commission,
    customerLines,
  };
}

/** Advance (after measurements) and balance (at delivery) of a customer total. */
export function splitPayment(customerTotal: number, advancePct?: number): { advance: number; balance: number } {
  const advance = Math.round(customerTotal * (advancePct === undefined ? ADVANCE_RATE : advancePct / 100));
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
