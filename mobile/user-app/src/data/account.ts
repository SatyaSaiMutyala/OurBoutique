import { ADVANCE_PCT, APP_CONTENT, faqsFor, phoneDigits } from '../contract';
import type { IconName } from '../components/common';
import type { profileMeasurements } from '../contract';

/** One person on Account → My measurements (latest measurements the tailors took; contract `profileMeasurements`). */
export type ProfileMeasurement = ReturnType<typeof profileMeasurements>[number];

/** "Taken by Lakshmi Devi at your home visit on Wed, 3 Dec · 4:30 PM" */
export const takenAtVisitLabel = (m: Pick<ProfileMeasurement, 'takenBy' | 'takenOn'>) =>
  `Taken by ${m.takenBy} at your home visit on ${m.takenOn}`;

/** "My measurements" strip under the orders list — read-only, from the tailors' visits. */
export const savedMeasurementsSummary = (profile: ProfileMeasurement[]) =>
  profile.length ? `${profile.map(p => p.person).join(', ')} · taken by your tailor` : 'Taken by your tailor at the home visit';

export type AccountShortcutKey = 'orders' | 'sizes' | 'saved' | 'rewards';

export const accountShortcuts: { key: AccountShortcutKey; label: string; icon: IconName }[] = [
  { key: 'orders', label: 'Orders', icon: 'clipboard' },
  { key: 'sizes', label: 'Sizes', icon: 'ruler' },
  { key: 'saved', label: 'Saved', icon: 'heart' },
  { key: 'rewards', label: 'Rewards', icon: 'gift' },
];

export type AccountMenuKey = 'orders' | 'bag' | 'measurements' | 'addresses' | 'payments' | 'notifications' | 'language' | 'help' | 'privacy';

export type AccountMenuItem = { key: AccountMenuKey; title: string; subtitle?: string; icon: IconName };

/** Menu rows, grouped under serif section titles. Logout is a separate pill under the groups. */
export const accountMenuGroups: { title: string; items: AccountMenuItem[] }[] = [
  {
    title: 'Orders & shopping',
    items: [
      { key: 'orders', title: 'My Orders', subtitle: 'Tailoring & dress orders', icon: 'clipboard' },
      { key: 'bag', title: 'My Bag', icon: 'bag' },
      { key: 'measurements', title: 'My measurements', subtitle: 'Taken by your tailor at the home visit', icon: 'ruler' },
    ],
  },
  {
    title: 'Account settings',
    items: [
      { key: 'addresses', title: 'Saved addresses', icon: 'mapPin' },
      { key: 'payments', title: 'Payment methods', icon: 'creditCard' },
      { key: 'notifications', title: 'Notifications', icon: 'bell' },
      { key: 'language', title: 'Language', subtitle: 'English', icon: 'tag' },
    ],
  },
  {
    title: 'Support',
    items: [
      { key: 'help', title: 'Help & support', subtitle: '24×7 chat', icon: 'helpCircle' },
      { key: 'privacy', title: 'Privacy & security', icon: 'shieldCheck' },
    ],
  },
];

/* ─── Payment methods ────────────────────────────────────────── */

export const UPI_PATTERN = /^[\w.-]+@[\w]+$/;
/** Read at render: the admin's current advance %. */
export const paymentNote = () => `Nothing is paid at booking: ${ADVANCE_PCT}% after the tailor measures you, the rest at delivery.`;

/* ─── Help & support (same answers as the customer web) ──────── */

export type Faq = { q: string; a: string };

/** The admin's Help questions for customers (App content → FAQs), answers with today's settings filled in. Read at render. */
export const helpFaqs = (): Faq[] => faqsFor('customer').map(({ q, a }) => ({ q, a }));

/** Help line, email and WhatsApp — the admin's (App content → Support). Read at render. */
export const support = () => {
  const s = APP_CONTENT.support;
  const whatsapp = phoneDigits(s.whatsapp).replace(/^\+/, '');
  return {
    phone: phoneDigits(s.phone),
    phoneLabel: s.phone,
    email: s.email,
    whatsapp: `https://wa.me/${whatsapp}?text=Hi%2C%20I%20need%20help%20with%20my%20order`,
  };
};
