export type ScratchReward = {
  /** "₹25" */
  headline: string;
  /** "cashback" */
  caption: string;
  /** Shown in the success snackbar. */
  message: string;
};

const REWARDS: ScratchReward[] = [
  { headline: '₹25', caption: 'cashback', message: '₹25 cashback added to your rewards' },
  { headline: '₹50', caption: 'cashback', message: '₹50 cashback added to your rewards' },
  { headline: '₹100', caption: 'cashback', message: '₹100 cashback added to your rewards' },
  { headline: '10%', caption: 'off your next order', message: '10% off your next order — saved to your coupons' },
  { headline: '₹150', caption: 'cashback', message: '₹150 cashback added to your rewards' },
];

/** Same order → same reward (stable across reloads until the backend decides it). */
export function scratchRewardFor(orderId: string): ScratchReward {
  const hash = [...orderId].reduce((h, ch) => (h * 31 + ch.charCodeAt(0)) >>> 0, 7);
  return REWARDS[hash % REWARDS.length];
}
