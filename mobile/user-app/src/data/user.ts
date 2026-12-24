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

export const userEmail = 'priya.sharma@gmail.com';

export const workAddress: Address = {
  id: 'a2',
  label: 'Work',
  area: 'Madhapur',
  line1: 'Cyber Towers, Hitech City',
  city: 'Hyderabad',
  pincode: '500081',
  flat: '5th Floor, Wing B',
};

/** Account → Saved addresses (the first one is where tailors visit by default). */
export const savedAddresses: Address[] = [homeAddress, workAddress];

/** "Flat 402, Pearl Plaza, Road No. 36, Jubilee Hills" — where the tailor visits (design drops the building number). */
export const visitAddressOf = (a: Address) => [a.flat, a.line1.replace(/^\d+,\s*/, ''), a.area].filter(Boolean).join(', ');

/** "Flat 402, Pearl Plaza, …, Jubilee Hills, Hyderabad 500033" — delivery address of a dress order. */
export const addressLine = (a: Address) => `${visitAddressOf(a)}, ${a.city} ${a.pincode}`;

export const homeVisitAddress = visitAddressOf(homeAddress);
