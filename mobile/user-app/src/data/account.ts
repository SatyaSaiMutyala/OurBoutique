import type { IconName } from '../components/common';
import type { profileMeasurements } from '../contract';
import { homeAddress } from './user';

/** One person on Account → My measurements (latest measurements the tailors took; contract `profileMeasurements`). */
export type ProfileMeasurement = ReturnType<typeof profileMeasurements>[number];

/** Empty state — customers never enter measurements themselves. */
export const noMeasurementsMessage = 'No measurements yet — your tailor takes them at the home visit.';

/** "Taken by Lakshmi Devi at your home visit on Wed, 3 Dec · 4:30 PM" */
export const takenAtVisitLabel = (m: Pick<ProfileMeasurement, 'takenBy' | 'takenOn'>) =>
  `Taken by ${m.takenBy} at your home visit on ${m.takenOn}`;

/** "My measurements" strip under the orders list — read-only, from the tailors' visits. */
export function savedMeasurementsSummary(profile: ProfileMeasurement[]) {
  return {
    title: 'My measurements',
    subtitle: profile.length
      ? `${profile.map(p => p.person).join(', ')} · taken by your tailor`
      : 'Your tailor takes them at the home visit',
  };
}

export type AccountShortcutKey = 'orders' | 'sizes' | 'saved' | 'rewards';

export const accountShortcuts: { key: AccountShortcutKey; label: string; icon: IconName }[] = [
  { key: 'orders', label: 'Orders', icon: 'clipboard' },
  { key: 'sizes', label: 'Sizes', icon: 'ruler' },
  { key: 'saved', label: 'Saved', icon: 'heart' },
  { key: 'rewards', label: 'Rewards', icon: 'gift' },
];

export type AccountMenuKey = 'addresses' | 'payments' | 'notifications' | 'language' | 'help' | 'privacy' | 'logout';

export type AccountMenuItem = {
  key: AccountMenuKey;
  title: string;
  subtitle?: string;
  icon: IconName;
  danger?: boolean;
};

/** Menu rows, grouped into the white blocks of the design. */
export const accountMenuGroups: AccountMenuItem[][] = [
  [
    { key: 'addresses', title: 'Saved addresses', subtitle: `${homeAddress.label} · ${homeAddress.area}`, icon: 'mapPin' },
    { key: 'payments', title: 'Payment methods', subtitle: 'PhonePe UPI, Visa 4417', icon: 'creditCard' },
    { key: 'notifications', title: 'Notifications', subtitle: 'WhatsApp & app updates on', icon: 'bell' },
    { key: 'language', title: 'Language', subtitle: 'English', icon: 'tag' },
  ],
  [
    { key: 'help', title: 'Help & support', subtitle: '24×7 chat', icon: 'helpCircle' },
    { key: 'privacy', title: 'Privacy & security', icon: 'shieldCheck' },
    { key: 'logout', title: 'Logout', icon: 'logout', danger: true },
  ],
];

/* ─── Help & support (same answers as the customer web) ──────── */

export type Faq = { q: string; a: string };

export const helpFaqs: Faq[] = [
  {
    q: 'Do I pay anything when I book?',
    a: 'No — booking is completely free. The tailor visits, takes your measurements and collects the fabric. Once the final bill is ready you pay it in full in the app. Nothing is paid in advance and nothing is collected on delivery.',
  },
  {
    q: 'What is the visit code and why does it matter?',
    a: 'Every home visit gets a unique visit code. Share it with the tailor only after you have checked their photo and name in the app — this confirms the right person is collecting your fabric.',
  },
  {
    q: 'Do I need to choose neck or sleeve styles?',
    a: 'No. Share a reference photo and any notes while booking — your tailor discusses the design with you at the home visit.',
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
