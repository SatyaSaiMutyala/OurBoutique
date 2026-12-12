import { images } from '../assets/images';
import type { Address, User } from '../types/models';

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
