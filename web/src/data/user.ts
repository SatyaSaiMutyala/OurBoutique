import { images } from '../assets/images';
import type { Address, PersonMeasurements, User } from '../types/models';

export const currentUser: User = {
  id: 'u-priya',
  name: 'Priya',
  fullName: 'Priya Sharma',
  phone: '9876543210',
  area: 'Jubilee Hills',
  city: 'Hyderabad',
  avatar: images.people.priyaSharma,
  referralCode: 'PRIYA100',
  rewardsBalance: 125,
};

export const addresses: Address[] = [
  {
    id: 'home',
    label: 'Home',
    line1: 'Flat 302, Pearl Plaza, Road No. 36',
    area: 'Jubilee Hills',
    city: 'Hyderabad',
    pincode: '500033',
    isDefault: true,
  },
  {
    id: 'work',
    label: 'Work',
    line1: '4th Floor, Cyber Towers, HITEC City',
    area: 'Madhapur',
    city: 'Hyderabad',
    pincode: '500081',
  },
];

export const visitAddress = `${addresses[0].line1}, ${addresses[0].area}`;

/** Order of values in every measurement profile. */
export const MEASUREMENT_FIELDS = [
  'Bust / Chest',
  'Waist',
  'Hip',
  'Shoulder',
  'Sleeve length',
  'Armhole',
  'Blouse length',
  'Neck depth front',
] as const;

export type SizePreset = 'S' | 'M' | 'L' | 'XL';
export const SIZE_PRESETS: SizePreset[] = ['S', 'M', 'L', 'XL'];

/** Standard values (inches) per ready size, in MEASUREMENT_FIELDS order. */
export const SIZE_PRESET_VALUES: Record<SizePreset, number[]> = {
  S: [32, 26, 34, 13, 9, 14, 13, 5.5],
  M: [34, 28, 36, 14, 10, 15, 14, 6],
  L: [38, 32, 40, 15, 11, 17, 15, 7],
  XL: [40, 34, 42, 16, 11.5, 18, 15.5, 7.5],
};

/** Saved people (design: Priya (Me) + Amma). */
export const savedPeople: PersonMeasurements[] = [
  {
    id: 'me',
    name: 'Priya (Me)',
    sub: 'Main person · Blouse',
    avatar: images.people.priyaSharma,
    values: [36, 30, 38, 14, 10, 16, 14, 6],
  },
  {
    id: 'amma',
    name: 'Amma',
    sub: 'Added · Blouse',
    avatar: images.people.customerElder,
    values: [38, 32, 40, 15, 11, 17, 15, 7],
  },
];

export type SavedPaymentMethod = { id: string; label: string; sub: string; short: string; tint: string; tone: string };

export const savedPaymentMethods: SavedPaymentMethod[] = [
  { id: 'phonepe', label: 'PhonePe UPI', sub: 'priya@ybl', short: 'Pe', tint: '#EFE6FA', tone: '#5F259F' },
  { id: 'gpay', label: 'Google Pay', sub: 'priya@okhdfc', short: 'G', tint: '#E8F0FE', tone: '#1A73E8' },
  { id: 'card', label: 'Credit / Debit card', sub: 'Visa ending 4417', short: '▭', tint: '#FBE3EE', tone: '#8E1655' },
];

export type RewardEntry = { id: string; title: string; date: string; amount: number };

export const rewardHistory: RewardEntry[] = [
  { id: 'r1', title: 'Scratch card · Order #MB0987', date: '18 Nov', amount: 25 },
  { id: 'r2', title: 'Referral · Sneha joined with PRIYA100', date: '9 Nov', amount: 100 },
];
