/**
 * Rewards (Phase 9): scratch cards and referral rewards collect as a balance that comes off her next
 * booking by itself. The numbers come from GET /me/rewards; these are the words around them.
 */
import type { IconName } from '../components/common';
import { REWARD_SETTINGS } from '../contract';
import { formatINR } from '../utils/format';

/** Caption on a scratched card. */
export const CARD_LABEL = 'Off next booking';

/** The snackbar after scratching (the server says the same). */
export const wonMessage = (amount: number) => `You won ${formatINR(amount)} · it comes off your next booking.`;

/** The admin's numbers, read at render. */
export const scratchUpTo = () => formatINR(REWARD_SETTINGS.scratchMax);
export const referralAmount = (reward = REWARD_SETTINGS.referralReward) => formatINR(reward);
export const referralShareText = (code: string, reward?: number) =>
  `Get ${referralAmount(reward)} off your first stitching order on My Style Boutique with my code ${code}.`;

export const referralOffer = (reward?: number): { icon: IconName; title: string; subtitle: string; actionLabel: string } => ({
  icon: 'send',
  title: `Refer a friend, get ${referralAmount(reward)}`,
  subtitle: `They get ${referralAmount(reward)} off too`,
  actionLabel: 'Share',
});
