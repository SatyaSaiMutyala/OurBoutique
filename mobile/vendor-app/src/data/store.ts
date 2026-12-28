import type { ImageSourcePropType } from 'react-native';
import type { IconName } from '../components/common';
import { images } from '../assets/images';
import { APP_CONTENT, phoneDigits } from '../contract';
import { partner } from './partner';

/** Store profile stats strip (design 18 · "My store"). */
export type StoreStat = { value: string; label: string };

/** Read at render: the rating comes from the API. */
export const storeStats = (): StoreStat[] => [
  { value: `${partner.rating}★`, label: partner.reviewsLabel },
  { value: '1,240', label: 'Orders' },
  { value: '98%', label: 'On time' },
  { value: '12 min', label: 'Avg reply' },
];

export type StoreMenuKey = 'prices' | 'products' | 'hours' | 'area' | 'gallery' | 'kyc' | 'support' | 'logout';

export type StoreMenuItem = {
  key: StoreMenuKey;
  title: string;
  subtitle?: string;
  icon: IconName;
  danger?: boolean;
  /** Green "✓" pill instead of the chevron. */
  verified?: boolean;
  /** Info snackbar shown for rows that have no screen yet. */
  info?: string;
};

/** A shop photo customers see on the boutique page. */
export type GalleryPhoto = { id: string; source: ImageSourcePropType; caption: string };

/** Sample shop photos; the ones the partner adds go in front (PartnerProvider). */
export const galleryPhotos: GalleryPhoto[] = [
  { id: 'g1', source: images.shop.front, caption: 'Shop front' },
  { id: 'g2', source: images.shop.inside, caption: 'Work area' },
  { id: 'g3', source: images.progress.blouse1, caption: 'Bridal blouse' },
  { id: 'g4', source: images.progress.blouse2, caption: 'Aari work blouse' },
  { id: 'g5', source: images.designs.reference1, caption: 'Designer blouse' },
  { id: 'g6', source: images.fabrics.pink, caption: 'Silk fabrics' },
  { id: 'g7', source: images.fabrics.blue, caption: 'Cotton fabrics' },
  { id: 'g8', source: images.brand.partnerHero, caption: 'Our tailors' },
  { id: 'g9', source: images.progress.blouse1, caption: 'Maggam work' },
  { id: 'g10', source: images.designs.reference1, caption: 'Boat neck blouse' },
  { id: 'g11', source: images.progress.blouse2, caption: 'Finishing' },
  { id: 'g12', source: images.shop.inside, caption: 'Trial room' },
];

/** Menu groups, in design order (each group is a white block with 8px gap between). */
/** Read at render: the area comes from the API. */
export const storeMenuGroups = (): StoreMenuItem[][] => [
  [
    { key: 'prices', title: 'Services & prices', subtitle: '5 styles · 3 extras', icon: 'rupee' },
    { key: 'products', title: 'My products', icon: 'hanger' },
    {
      key: 'hours',
      title: 'Working hours',
      subtitle: 'Mon–Sat · 10 AM – 8 PM',
      icon: 'clock',
      info: 'Open Mon–Sat, 10 AM – 8 PM · editing hours is coming soon',
    },
    {
      key: 'area',
      title: 'Service area',
      subtitle: `5 km around ${partner.area}`,
      icon: 'mapPin',
      info: `You get orders within 5 km of ${partner.area}`,
    },
    { key: 'gallery', title: 'Shop gallery', icon: 'image' },
  ],
  [
    { key: 'kyc', title: 'KYC & documents', subtitle: 'All verified', icon: 'idCard', verified: true },
    { key: 'support', title: 'Partner support', subtitle: '24×7', icon: 'helpCircle' },
    { key: 'logout', title: 'Logout', icon: 'logout', danger: true },
  ],
];

/** Partner support helpline — the admin's (App content → Support). Read at use. */
export const partnerSupportPhone = () => APP_CONTENT.support.partnerPhone;
/** The number to dial ("1800 123 4567" → "18001234567"). */
export const partnerSupportDial = () => phoneDigits(APP_CONTENT.support.partnerPhone);
