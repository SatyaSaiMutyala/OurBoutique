import { ADVANCE_PCT, PLATFORM_SETTINGS } from '../contract';
import type { IconName } from '../components/common/iconPaths';
import type { AccountSection } from '../constants/routes';
import type { Address } from '../types/models';

export type AccountMenuItem = { section: AccountSection; label: string; icon: IconName };

/** Sidebar menu (design order). "Logout" is rendered separately as a button. */
export const ACCOUNT_MENU: AccountMenuItem[] = [
  { section: 'orders', label: 'My orders', icon: 'clipboard' },
  { section: 'measurements', label: 'My measurements', icon: 'ruler' },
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
    a: `No — booking is completely free. The tailor visits, takes your measurements and collects the fabric. Once the final bill is ready you pay ${ADVANCE_PCT}% of it in the app, and stitching starts. The rest is paid at delivery — online in the app${PLATFORM_SETTINGS.cashOnDelivery ? ', or in cash to the delivery partner' : ''}.`,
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
    a: 'Yes. The tailor measures everyone in the same home visit — no need to enter anything. Their measurements then appear under My measurements.',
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
  /** Opens a WhatsApp chat with support (new tab). */
  whatsapp: 'https://wa.me/914045678900?text=Hi%2C%20I%20need%20help%20with%20my%20order',
} as const;

export const PAYMENT_NOTE = `Nothing is paid at booking: ${ADVANCE_PCT}% after the tailor measures you, the rest at delivery.`;
