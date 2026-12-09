import type { IconName } from '../components/common';
import { partner } from './partner';

/** Store profile stats strip (design 18 · "My store"). */
export type StoreStat = { value: string; label: string };

export const storeStats: StoreStat[] = [
  { value: `${partner.rating}★`, label: partner.reviewsLabel },
  { value: '1,240', label: 'Orders' },
  { value: '98%', label: 'On time' },
  { value: '12 min', label: 'Avg reply' },
];

export type StoreMenuKey = 'prices' | 'hours' | 'area' | 'gallery' | 'kyc' | 'support' | 'logout';

export type StoreMenuItem = {
  key: StoreMenuKey;
  title: string;
  subtitle?: string;
  icon: IconName;
  danger?: boolean;
  /** Green "✓" pill instead of the chevron. */
  verified?: boolean;
  /** Info snackbar shown for rows that have no screen yet. */
  info?: string;
};

/** Menu groups, in design order (each group is a white block with 8px gap between). */
export const storeMenuGroups: StoreMenuItem[][] = [
  [
    { key: 'prices', title: 'Services & prices', subtitle: '5 styles · 3 extras', icon: 'rupee' },
    {
      key: 'hours',
      title: 'Working hours',
      subtitle: 'Mon–Sat · 10 AM – 8 PM',
      icon: 'clock',
      info: 'Open Mon–Sat, 10 AM – 8 PM · editing hours is coming soon',
    },
    {
      key: 'area',
      title: 'Service area',
      subtitle: `5 km around ${partner.area}`,
      icon: 'mapPin',
      info: `You get orders within 5 km of ${partner.area}`,
    },
    { key: 'gallery', title: 'Shop gallery', subtitle: '12 photos', icon: 'image', info: 'Shop gallery · 12 photos visible to customers' },
  ],
  [
    { key: 'kyc', title: 'KYC & documents', subtitle: 'All verified', icon: 'idCard', verified: true },
    { key: 'support', title: 'Partner support', subtitle: '24×7', icon: 'helpCircle' },
    { key: 'logout', title: 'Logout', icon: 'logout', danger: true },
  ],
];

/** Partner support helpline (dummy). */
export const PARTNER_SUPPORT_PHONE = '18001234567';
