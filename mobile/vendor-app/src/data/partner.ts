import { images } from '../assets/images';
import type { Partner } from '../types/models';

/** Dummy partner profile (UI-only phase — replaced by the API later). */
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

/** "Today" in the sample data (matches the design). */
export const today = { label: 'Wed, 3 Dec', time: '9:41 AM' };
