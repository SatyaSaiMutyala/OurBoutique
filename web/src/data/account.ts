import type { IconName } from '../components/common/iconPaths';
import type { AccountSection } from '../constants/routes';
import type { Address } from '../types/models';

export type AccountMenuItem = { section: AccountSection; label: string; icon: IconName };

/** Sidebar menu (design order). "Logout" is rendered separately as a button. */
export const ACCOUNT_MENU: AccountMenuItem[] = [
  { section: 'orders', label: 'My orders', icon: 'clipboard' },
  { section: 'measurements', label: 'Saved measurements', icon: 'ruler' },
  { section: 'addresses', label: 'Addresses', icon: 'mapPin' },
  { section: 'rewards', label: 'Rewards & referrals', icon: 'gift' },
  { section: 'payments', label: 'Payment methods', icon: 'creditCard' },
  { section: 'help', label: 'Help', icon: 'helpCircle' },
];

export const isAccountSection = (value: string | undefined): value is AccountSection =>
  ACCOUNT_MENU.some(m => m.section === value);

/** Orders shown on the account overview (the rest live under /account/orders). */
export const OVERVIEW_ORDER_COUNT = 4;

export type OrderFilter = 'all' | 'active' | 'delivered';
export const ORDER_FILTERS: { id: OrderFilter; label: string }[] = [
  { id: 'all', label: 'All' },
  { id: 'active', label: 'Active' },
  { id: 'delivered', label: 'Delivered' },
];

/** Measurement inputs accept 0–80 inches in half-inch steps. */
export const MEASUREMENT_MIN = 0;
export const MEASUREMENT_MAX = 80;
export const MEASUREMENT_STEP = 0.5;

export const ADDRESS_LABELS: Address['label'][] = ['Home', 'Work', 'Other'];
export const PINCODE_PATTERN = /^\d{6}$/;
export const UPI_PATTERN = /^[\w.-]+@[\w]+$/;

/** Scratch card in the design: unlocked by rating this order. */
export const SCRATCH_CARD = {
  orderId: 'MB1024',
  maxReward: 150,
  /** Already-scratched tiles shown next to the hidden one. */
  revealedTiles: [100, 25],
  /** What the hidden tile turns into once the order is rated. */
  wonAmount: 100,
} as const;

export type Faq = { q: string; a: string };

export const HELP_FAQS: Faq[] = [
  {
    q: 'Do I pay anything when I book?',
    a: 'No — booking is completely free. The tailor visits, takes your measurements and collects the fabric. Once the final bill is ready you pay it in full in the app. Nothing is paid in advance and nothing is collected on delivery.',
  },
  {
    q: 'What is the visit code and why does it matter?',
    a: 'Every home visit gets a unique visit code. Share it with the tailor only after you have checked their photo and name in the app — this confirms the right person is collecting your fabric.',
  },
  {
    q: 'What if the outfit doesn’t fit perfectly?',
    a: 'Free alterations are included within 7 days of delivery. Raise a request from the order page and the boutique will pick it up from your home.',
  },
  {
    q: 'Can I book for more than one person?',
    a: 'Yes. Add family members under Saved measurements and pick them while booking — the tailor measures everyone in the same visit.',
  },
  {
    q: 'How does Fastrack work?',
    a: 'Choose Fastrack while booking and your outfit is stitched within 24 working hours of measurement for an extra ₹300.',
  },
];

export const SUPPORT = {
  phone: '+914045678900',
  phoneLabel: '+91 40 4567 8900',
  email: 'help@mystyleboutique.in',
} as const;

export const PAYMENT_NOTE = 'You pay only after the tailor measures you — never in advance.';
