/** About tab on the boutique page — same as the website. (Reviews come from GET /boutiques/:id/reviews.) */
import type { ImageSourcePropType } from 'react-native';
import { images } from '../assets/images';
import type { Boutique } from '../types/models';
import { liveBoutiqueInfo } from './boutiques';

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

/** The sample About details (the tests serve them as the API). */
export const sampleBoutiqueInfo = (boutiqueId: string): Info | undefined => INFO[boutiqueId];

/** From the API for live boutiques; the sample for the rest. */
export const boutiqueInfo = (boutiqueId: string): Info => {
  const live = liveBoutiqueInfo(boutiqueId);
  if (live) return { ...live, ownerAvatar: live.ownerAvatar ?? INFO[boutiqueId]?.ownerAvatar ?? customerYoung };
  return INFO[boutiqueId] ?? INFO['sri-vani']!;
};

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
