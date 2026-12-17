/** Reviews and About tabs on the boutique page (dummy content until the backend lands). */
import type { Boutique } from '../types/models';

export type BoutiqueReview = { id: string; name: string; rating: number; date: string; text: string; item: string };

const REVIEWS: Omit<BoutiqueReview, 'id'>[] = [
  { name: 'Sravani K', rating: 5, date: '2 days ago', item: 'Blouse × 2', text: 'Tailor came on time, measured both of us in 15 minutes. Perfect fit on the first try!' },
  { name: 'Meena R', rating: 5, date: '1 week ago', item: 'Lehenga Choli', text: 'Beautiful finishing and the maggam work matched my reference photo exactly.' },
  { name: 'Divya P', rating: 4, date: '2 weeks ago', item: 'Kurthi Set', text: 'Good stitching and neat piping. Delivery was a day late but they kept me updated.' },
  { name: 'Anitha S', rating: 5, date: '3 weeks ago', item: 'Gown', text: 'Loved the home visit — no running around. Free alteration was quick too.' },
];

export const boutiqueReviews = (boutique: Boutique): BoutiqueReview[] =>
  REVIEWS.map((r, i) => ({ ...r, id: `${boutique.id}-r${i}` }));

/** Share of 5★ … 1★ ratings (bars on the Reviews tab). */
export const ratingBreakdown = [0.78, 0.15, 0.04, 0.02, 0.01];

export type BoutiqueAbout = { label: string; value: string }[];

export const boutiqueAbout = (boutique: Boutique): BoutiqueAbout => [
  { label: 'Speciality', value: boutique.tagline },
  { label: 'Address', value: boutique.address },
  { label: 'Open', value: 'Mon – Sun · 10:00 AM – 8:00 PM' },
  { label: 'Home visits', value: `${boutique.visit} · free from ₹1,500` },
  { label: 'Delivery', value: `${boutique.deliveryDays}${boutique.fastrack ? ' · Fastrack in 24 hrs' : ''}` },
  { label: 'Stitching from', value: `₹${boutique.priceFrom}` },
  { label: 'Alterations', value: 'Free within 7 days of delivery' },
];
