import { ADVANCE_PCT, PLATFORM_SETTINGS } from '../contract';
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
export const PAYMENT_NOTE = `Nothing is paid at booking: ${ADVANCE_PCT}% after the tailor measures you, the rest at delivery.`;

/* ─── Help & support (same answers as the customer web) ──────── */

export type Faq = { q: string; a: string };

export const helpFaqs: Faq[] = [
  {
    q: 'Do I pay anything when I book?',
    a: `No — booking is completely free. The tailor visits, takes your measurements and collects the fabric. Once the final bill is ready you pay ${ADVANCE_PCT}% of it in the app, and stitching starts. The rest is paid at delivery — online in the app${PLATFORM_SETTINGS.cashOnDelivery ? ', or in cash to the delivery partner' : ''}.`,
  },
  {
    q: 'What is the visit code and why does it matter?',
    a: 'Every home visit gets a unique visit code. Share it with the tailor only after you have checked their photo and name in the app — this confirms the right person is collecting your fabric.',
  },
  {
    q: 'Do I need to choose neck or sleeve styles?',
    a: 'No. Pick a design level (Basic is included; Medium and Heavy add the boutique’s design charge; Custom / Bridal is quoted by the tailor), share a reference photo and any notes — your tailor finalises the design with you at the home visit.',
  },
  {
    q: 'What if the outfit doesn’t fit perfectly?',
    a: 'Free alterations are included within 7 days of delivery. Reach out from the order page and the boutique will pick it up from your home.',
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

export const support = {
  phone: '+914045678900',
  phoneLabel: '+91 40 4567 8900',
  email: 'help@mystyleboutique.in',
  whatsapp: 'https://wa.me/914045678900?text=Hi%2C%20I%20need%20help%20with%20my%20order',
} as const;
