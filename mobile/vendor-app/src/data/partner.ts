import { images } from '../assets/images';
import { reviewsLabel, type BankAccount } from '../contract';
import type { MyBoutique } from '../services/api/api';
import type { Partner } from '../types/models';
import { photoSource } from './photos';

/**
 * The partner's profile. Filled from the API after login (applyMyBoutique; the screens re-render);
 * the sample values below show before that and in the tests.
 */
export const partner: Partner = {
  boutiqueName: 'Sri Vani Boutique',
  ownerName: 'Lakshmi Devi',
  partnerId: 'TLR2456',
  since: 2014,
  phone: '9876543210',
  avatar: images.people.lakshmiDevi,
  area: 'Jubilee Hills',
  address: 'Road No. 10, Jubilee Hills',
  rating: 4.8,
  reviewsLabel: '3.2k reviews',
  bank: { name: 'HDFC Bank', last4: '4417' },
};

/** The boutique from the API → the profile every screen shows. */
export function applyMyBoutique(b: MyBoutique) {
  Object.assign(partner, {
    boutiqueName: b.name,
    ownerName: b.ownerName,
    partnerId: b.code,
    since: b.since ?? new Date().getFullYear(),
    phone: b.phone,
    avatar: photoSource(b.ownerAvatar) ?? images.people.lakshmiDevi,
    area: b.area,
    address: b.address,
    rating: b.rating,
    reviewsLabel: `${reviewsLabel(b.reviewsCount)} reviews`,
    bank: b.bank ? { name: b.bank.name, last4: b.bank.account.slice(-4) } : null,
  } satisfies Partner);
}

/** The sample bank account (before login and in the UI tests). */
export const SAMPLE_BANK: BankAccount = { holder: 'Lakshmi Devi', name: 'HDFC Bank', account: '50100234564417', ifsc: 'HDFC0001234' };

/** "Today" in the sample data (matches the design). */
export const today = { label: 'Wed, 3 Dec', time: '9:41 AM' };
