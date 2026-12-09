import type { ImageSourcePropType } from 'react-native';
import { images } from '../assets/images';
import type { IconName } from '../components/common/Icon';
import { partner } from './partner';

/** Dummy onboarding content for the partner sign-up flow (designs 01–07). UI-only — no API yet. */

export type SplashStat = { id: string; value: string; label: string };

/** Value props on the splash sheet. */
export const splashStats: SplashStat[] = [
  { id: 'tailors', value: '1,200+', label: 'Partner tailors' },
  { id: 'earnings', value: '₹38k', label: 'Avg. monthly' },
  { id: 'payouts', value: 'Weekly', label: 'Payouts' },
];

export type ChecklistStatus = 'done' | 'current' | 'pending';

export type ChecklistStep = {
  id: 'business' | 'location' | 'kyc' | 'services' | 'bank';
  title: string;
  subtitle: string;
  icon: IconName;
  status: ChecklistStatus;
};

/** "Set up your boutique" checklist. */
export const checklistSteps: ChecklistStep[] = [
  { id: 'business', title: 'Business details', subtitle: `${partner.boutiqueName} · ${partner.ownerName}`, icon: 'store', status: 'done' },
  { id: 'location', title: 'Shop location', subtitle: partner.address, icon: 'mapPin', status: 'done' },
  { id: 'kyc', title: 'KYC documents', subtitle: 'Aadhaar, shop photos', icon: 'idCard', status: 'current' },
  { id: 'services', title: 'Services & prices', subtitle: 'Blouse, kurti, lehenga…', icon: 'rupee', status: 'pending' },
  { id: 'bank', title: 'Bank account', subtitle: 'For weekly payouts', icon: 'bank', status: 'pending' },
];

export const onboardingCopy = {
  setupTime: 'Takes about 5 minutes',
  privacyNote: 'Your documents are encrypted and only used for verification.',
  photoTips: 'Tips: good light, all 4 corners visible, no glare. Blurry photos delay approval.',
};

export type KycDocStatus = 'verified' | 'uploading' | 'missing';

export type KycDocument = {
  id: string;
  title: string;
  subtitle: string;
  /** 'idCard' draws the Aadhaar card illustration; otherwise a photo or a dashed camera tile. */
  thumbnail: 'idCard' | 'photo' | 'empty';
  image?: ImageSourcePropType;
  status: KycDocStatus;
  /** Upload progress (0–100) when status is 'uploading'. */
  progress?: number;
};

export const kycDocuments: KycDocument[] = [
  { id: 'aadhaar-front', title: 'Aadhaar card (front)', subtitle: 'Name must match owner', thumbnail: 'idCard', status: 'verified' },
  { id: 'aadhaar-back', title: 'Aadhaar card (back)', subtitle: 'Address side', thumbnail: 'idCard', status: 'verified' },
  { id: 'shop-front', title: 'Shop front photo', subtitle: 'Board with boutique name visible', thumbnail: 'photo', image: images.shop.front, status: 'uploading', progress: 68 },
  { id: 'shop-inside', title: 'Inside shop photo', subtitle: 'Show machines & work area', thumbnail: 'photo', image: images.shop.inside, status: 'verified' },
  { id: 'gst', title: 'GST certificate', subtitle: 'Optional · for invoices', thumbnail: 'empty', status: 'missing' },
];

export type ServicePrice = { id: string; name: string; price: number; enabled: boolean };

/** Stitching services the partner offers (design script data). */
export const servicePrices: ServicePrice[] = [
  { id: 'blouse', name: 'Blouse', price: 700, enabled: true },
  { id: 'kurthi-set', name: 'Kurthi Set', price: 1000, enabled: true },
  { id: 'saree-blouse', name: 'Saree Blouse', price: 700, enabled: true },
  { id: 'lehenga-choli', name: 'Lehenga Choli', price: 2000, enabled: true },
  { id: 'gown', name: 'Gown', price: 1800, enabled: true },
];

export type ExtraCharge = { id: string; label: string; amount: number };

export const extraCharges: ExtraCharge[] = [
  { id: 'home-visit', label: 'Home visit', amount: 100 },
  { id: 'design-changes', label: 'Design changes', amount: 200 },
  { id: 'fastrack', label: 'Fastrack (24 hrs)', amount: 300 },
];

export const linkedBank = {
  name: partner.bank.name,
  detail: `Account ending ${partner.bank.last4} · IFSC verified`,
};

export type NextStepStatus = 'done' | 'current' | 'upcoming';

export type ApprovedNextStep = { id: string; title: string; subtitle: string; status: NextStepStatus };

export const approvedNextSteps: ApprovedNextStep[] = [
  { id: 'bookable', title: 'Customers nearby can book you', subtitle: `Within 5 km of ${partner.area}`, status: 'done' },
  { id: 'respond', title: 'Accept requests within 30 mins', subtitle: 'Faster replies rank you higher', status: 'current' },
  { id: 'payout', title: 'Get paid every Monday', subtitle: `To ${partner.bank.name} ··${partner.bank.last4}`, status: 'upcoming' },
];

export const approvedCopy = {
  title: 'You’re live on My Boutique!',
  subtitle: `${partner.boutiqueName} approved · Partner ID ${partner.partnerId}`,
  promo: 'Zero commission on your first 5 orders!',
};
