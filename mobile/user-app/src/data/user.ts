import { images } from '../assets/images';
import type { Address, User } from '../types/models';

export const currentUser: User = {
  id: 'u1',
  name: 'Priya Sharma',
  phone: '+91 98765 43210',
  avatar: images.people.priya,
  referralCode: 'PRIYA100',
};

export const homeAddress: Address = {
  id: 'a1',
  label: 'Home',
  area: 'Jubilee Hills',
  line1: '123, Pearl Plaza, Road No. 36',
  city: 'Hyderabad',
  pincode: '500033',
  flat: 'Flat 402',
};

/** "Flat 402, Pearl Plaza, Road No. 36, Jubilee Hills" — where the tailor visits (design drops the building number). */
export const homeVisitAddress = [homeAddress.flat, homeAddress.line1.replace(/^\d+,\s*/, ''), homeAddress.area].join(', ');
