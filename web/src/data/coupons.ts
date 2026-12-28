import { REWARD_SETTINGS } from '../contract';
import type { Coupon } from '../types/models';

/** The codes customers can type while booking — the admin's list (live), which the server checks too. */
export { COUPONS as coupons, findCoupon } from '../contract';

/**
 * A code the server accepted that isn't one of the admin's coupons is a friend's referral code
 * (first booking only): the admin's referral reward comes off.
 */
export const referralCoupon = (code: string): Coupon => ({
  code,
  title: 'Referral',
  description: 'A friend’s referral code',
  flat: REWARD_SETTINGS.referralReward,
});
