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
