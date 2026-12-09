import type { Coupon } from '../types/models';

export const coupons: Coupon[] = [
  { code: 'FIRST100', title: '₹100 off', description: 'Your first order with any boutique', flat: 100 },
  { code: 'FEST25', title: 'Flat 25% off', description: 'Lehenga choli stitching · Festive Week', percent: 25, maxOff: 1000 },
  { code: 'MAGGAM150', title: '₹150 off', description: 'Maggam blouses above ₹1,200', flat: 150, minOrder: 1200 },
  { code: 'BRIDE', title: 'Free home visit', description: 'Bridal trial fitting', flat: 100 },
  { code: 'PRIYA100', title: '₹100 off', description: 'Referral reward for you and your friend', flat: 100 },
];

export const findCoupon = (code: string) => coupons.find(c => c.code === code.trim().toUpperCase());
