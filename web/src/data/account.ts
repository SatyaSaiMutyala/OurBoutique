import { ADVANCE_PCT, APP_CONTENT, faqsFor, phoneDigits } from '../contract';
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

export type Faq = { q: string; a: string };

/** The admin's Help questions for customers (App content), answers with today's settings filled in. Read at render. */
export const helpFaqs = (): Faq[] => faqsFor('customer').map(({ q, a }) => ({ q, a }));

const supportOf = () => {
  const s = APP_CONTENT.support;
  const whatsapp = phoneDigits(s.whatsapp).replace(/^\+/, '');
  return {
    phone: phoneDigits(s.phone),
    phoneLabel: s.phone,
    email: s.email,
    /** Opens a WhatsApp chat with support (new tab). */
    whatsapp: `https://wa.me/${whatsapp}?text=Hi%2C%20I%20need%20help%20with%20my%20order`,
  };
};

/** Help line, email and WhatsApp — the admin's (App content → Support). Updated in place. */
export const SUPPORT = supportOf();

/** Called when the admin's content arrives (services/config/liveConfig.ts). */
export function syncSupport() {
  Object.assign(SUPPORT, supportOf());
}

/** Reads the admin’s current advance %. */
export const paymentNote = () => `Nothing is paid at booking: ${ADVANCE_PCT}% after the tailor measures you, the rest at delivery.`;
