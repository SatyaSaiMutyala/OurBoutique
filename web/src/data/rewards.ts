/**
 * Rewards (Phase 9): scratch cards and referral rewards collect as a balance that comes off her next
 * booking by itself. The numbers come from GET /me/rewards; these are the words around them.
 */
import { REWARD_SETTINGS, type RewardEntryView } from '../contract';
import { formatINR } from '../utils/format';

const SHORT_DATE = new Intl.DateTimeFormat('en-IN', { day: 'numeric', month: 'short', timeZone: 'Asia/Kolkata' });

/** "18 Nov" */
export const rewardDate = (iso: string) => SHORT_DATE.format(new Date(iso));

/** One line of her reward history. */
export function rewardTitle(e: RewardEntryView): string {
  const order = e.orderId ? ` · Order #${e.orderId}` : '';
  switch (e.kind) {
    case 'scratch':
      return `Scratch card${order}`;
    case 'referral':
      return `Referral · a friend’s first order was delivered`;
    case 'used':
      return `Used on your booking${order}`;
    case 'returned':
      return `Given back · booking cancelled${order}`;
    default:
      return e.note || 'From our team';
  }
}

/** The snackbar after scratching (the server says the same). */
export const wonMessage = (amount: number) => `You won ${formatINR(amount)} · it comes off your next booking.`;

/** The admin's numbers, read at render. */
export const scratchUpTo = () => formatINR(REWARD_SETTINGS.scratchMax);
export const referralAmount = () => formatINR(REWARD_SETTINGS.referralReward);
export const referralShareText = (code: string) => `Get ${referralAmount()} off your first stitching order on My Style Boutique with my code ${code}.`;
