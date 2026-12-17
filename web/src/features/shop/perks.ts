import type { IconName } from '../../components/common';
import { SHOP_DELIVERY_NOTE } from '../../data/shop';

/** Shop reassurance points (free delivery, returns, no platform fee, verified boutiques). */
export const SHOP_PERKS: { icon: IconName; title: string; text: string }[] = [
  { icon: 'truck', title: 'Free Delivery', text: SHOP_DELIVERY_NOTE },
  { icon: 'shieldCheck', title: 'Easy Returns', text: '7-day returns & exchange' },
  { icon: 'wallet', title: 'No Platform Fee', text: 'Pay securely online' },
  { icon: 'store', title: 'Verified Boutiques', text: 'Hand-finished by our partners' },
];
