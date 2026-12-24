/** Reviews and About tabs on the boutique page (dummy content until the backend lands) — same as the website. */
import type { ImageSourcePropType } from 'react-native';
import { images } from '../assets/images';
import type { Boutique } from '../types/models';

export type BoutiqueReview = { id: string; name: string; avatar: ImageSourcePropType; rating: number; text: string };

export const boutiqueReviews: BoutiqueReview[] = [
  { id: 'rv1', name: 'Priya S.', avatar: images.people.priya, rating: 5, text: 'Perfect fitting for both me and Amma. Loved the latkans!' },
  { id: 'rv2', name: 'Sneha R.', avatar: images.people.customerYoung, rating: 5, text: 'Fastrack blouse delivered next day — neat maggam work.' },
];

type Info = { owner: string; ownerAvatar: ImageSourcePropType; since: number; ordersDone: number; onTimePct: number };

const { tailorLakshmi, customerYoung, customerElder } = images.people;

const INFO: Record<string, Info> = {
  'sri-vani': { owner: 'Lakshmi Devi', ownerAvatar: tailorLakshmi, since: 2014, ordersDone: 1240, onTimePct: 98 },
  'ritu-designer-studio': { owner: 'Ritu Sharma', ownerAvatar: customerYoung, since: 2016, ordersDone: 860, onTimePct: 96 },
  'manju-fashion-hub': { owner: 'Manju Rani', ownerAvatar: customerElder, since: 2012, ordersDone: 1020, onTimePct: 95 },
  'trendy-stitches': { owner: 'Sunitha', ownerAvatar: customerYoung, since: 2018, ordersDone: 640, onTimePct: 94 },
  'elegant-trends': { owner: 'Swapna', ownerAvatar: customerElder, since: 2015, ordersDone: 520, onTimePct: 93 },
  'lakshmi-tailors': { owner: 'Lakshmi Devi', ownerAvatar: tailorLakshmi, since: 2010, ordersDone: 1460, onTimePct: 97 },
};

export const boutiqueInfo = (boutiqueId: string): Info => INFO[boutiqueId] ?? INFO['sri-vani'];

export const boutiqueAbout = (boutique: Boutique) => {
  const info = boutiqueInfo(boutique.id);
  return [
    { label: 'Address', value: boutique.address },
    { label: 'Since', value: String(info.since) },
    { label: 'Orders done', value: info.ordersDone.toLocaleString('en-IN') },
    { label: 'On time', value: `${info.onTimePct}%` },
    { label: 'Delivery', value: boutique.deliveryDays },
  ];
};
