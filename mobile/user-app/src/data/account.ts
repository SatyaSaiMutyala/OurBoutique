import type { IconName } from '../components/common';
import { homeAddress } from './user';

/** "Saved measurements" strip under the orders list. */
export const savedMeasurementsSummary = {
  title: 'Saved measurements',
  subtitle: 'Priya, Amma · reused in 1 tap',
};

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
