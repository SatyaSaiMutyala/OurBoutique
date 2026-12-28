/* GENERATED from shared/contract — do not edit here. Run `node scripts/sync-contract.mjs`. */
/**
 * REWARDS (Phase 9) — the customer's rewards balance comes off the stitching of her next booking by
 * itself (a "Rewards −₹X" line; paid by us, never the boutique). It fills from:
 *  • scratch cards: one for each delivered order she rates (₹scratchMin–₹scratchMax, set by the admin),
 *    added when she scratches it;
 *  • referrals: a friend books with her referral code → once that order is delivered she gets the
 *    admin's referral reward.
 * A cancelled booking gives back the rewards it used.
 *
 *   GET  /api/me/rewards                       → RewardsView
 *   POST /api/me/rewards/cards/:id/scratch     → RewardsView ("You won ₹75 · it comes off your next booking.")
 */
export type ScratchCardView = {
  id: string;
  /** The order it was earned on. */
  orderId: string;
  /** Hidden (0) until she scratches it. */
  amount: number;
  scratched: boolean;
  createdAt: string;
};

export type RewardEntryKind = 'scratch' | 'referral' | 'used' | 'returned' | 'adjustment';

export type RewardEntryView = { id: string; kind: RewardEntryKind; amount: number; orderId: string | null; note: string | null; createdAt: string };

export type RewardsView = {
  /** Comes off her next booking. */
  balance: number;
  /** Everything she has won (scratched cards + referral rewards). */
  totalWon: number;
  cards: ScratchCardView[];
  /** Her code ("PRIYA100") and what a friend gets with it (and she gets after the friend's delivery). */
  referralCode: string | null;
  referralReward: number;
  /** Friends whose first order got delivered. */
  referrals: number;
  /** Her latest 20 moves (won, used, given back), newest first. */
  entries: RewardEntryView[];
};
