import type { IconName } from '../../../../components/common';
import { paths } from '../../../../constants/routes';
import { addresses, savedPaymentMethods } from '../../../../data/user';

/*
 * Copy of the customer app's account / rewards screen data (mobile/user-app/src/data/account.ts,
 * data/rewards.ts), derived from the website's data where the website has it.
 */

const homeAddress = addresses.find(a => a.isDefault) ?? addresses[0];

export type AccountShortcut = { key: string; label: string; icon: IconName; to: string };

/** Orders · Sizes · Saved · Rewards tile row. */
export const accountShortcuts: AccountShortcut[] = [
  { key: 'orders', label: 'Orders', icon: 'clipboard', to: paths.account('orders') },
  { key: 'sizes', label: 'Sizes', icon: 'ruler', to: paths.account('measurements') },
  { key: 'saved', label: 'Saved', icon: 'heart', to: paths.saved },
  { key: 'rewards', label: 'Rewards', icon: 'gift', to: paths.account('rewards') },
];

export type AccountMenuKey =
  | 'orders'
  | 'bag'
  | 'measurements'
  | 'addresses'
  | 'payments'
  | 'notifications'
  | 'language'
  | 'help'
  | 'privacy';

export type AccountMenuItem = {
  key: AccountMenuKey;
  title: string;
  subtitle?: string;
  icon: IconName;
  /** Router path the row opens (rows without one are "Coming soon"). */
  to?: string;
};

export type AccountMenuGroup = { title: string; items: AccountMenuItem[] };

const card = savedPaymentMethods.find(m => m.id === 'card');

/** Menu rows, grouped under serif section titles. Logout is a separate pill under the groups. */
export const accountMenuGroups: AccountMenuGroup[] = [
  {
    title: 'Orders & shopping',
    items: [
      { key: 'orders', title: 'My Orders', subtitle: 'Tailoring & dress orders', icon: 'clipboard', to: paths.account('orders') },
      { key: 'bag', title: 'My Bag', icon: 'bag', to: paths.cart },
      {
        key: 'measurements',
        title: 'My measurements',
        subtitle: 'Taken by your tailor at the home visit',
        icon: 'ruler',
        to: paths.account('measurements'),
      },
    ],
  },
  {
    title: 'Account settings',
    items: [
      {
        key: 'addresses',
        title: 'Saved addresses',
        subtitle: homeAddress ? `${homeAddress.label} · ${homeAddress.area}` : undefined,
        icon: 'mapPin',
        to: paths.account('addresses'),
      },
      {
        key: 'payments',
        title: 'Payment methods',
        subtitle: `${savedPaymentMethods[0]?.label ?? 'UPI'}${card ? `, Visa ${card.sub.slice(-4)}` : ''}`,
        icon: 'creditCard',
        to: paths.account('payments'),
      },
      { key: 'notifications', title: 'Notifications', subtitle: 'WhatsApp & app updates on', icon: 'bell' },
      { key: 'language', title: 'Language', subtitle: 'English', icon: 'tag' },
    ],
  },
  {
    title: 'Support',
    items: [
      { key: 'help', title: 'Help & support', subtitle: '24×7 chat', icon: 'helpCircle', to: paths.account('help') },
      { key: 'privacy', title: 'Privacy & security', icon: 'shieldCheck' },
    ],
  },
];

export type ScratchCardReward = {
  id: string;
  /** Big value shown once revealed: "₹100", "FREE". */
  value: string;
  /** Caption under the value: "Off next order". */
  label: string;
  /** Rupee amount counted in "Total won" (0 for non-cash rewards). */
  amount: number;
  /** Order the card was earned on — shown on unscratched cards. */
  orderId: string;
  revealed: boolean;
};

/** Scratch cards in the order the design shows them (the 2nd one is still unscratched). */
export const scratchCards: ScratchCardReward[] = [
  { id: 'sc1', value: '₹100', label: 'Off next order', amount: 100, orderId: 'MB0987', revealed: true },
  { id: 'sc2', value: '₹50', label: 'Cashback', amount: 50, orderId: 'MB1024', revealed: false },
  { id: 'sc3', value: '₹25', label: 'Cashback', amount: 25, orderId: 'MB0921', revealed: true },
  { id: 'sc4', value: 'FREE', label: 'Home visit', amount: 0, orderId: 'MB0921', revealed: true },
];

export const referralOffer: { icon: IconName; title: string; subtitle: string; actionLabel: string } = {
  icon: 'send',
  title: 'Refer a friend, get ₹100',
  subtitle: 'They get ₹100 off too',
  actionLabel: 'Share',
};
