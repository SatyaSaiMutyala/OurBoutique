import type { ImageSourcePropType } from 'react-native';
import { images } from '../assets/images';
import type { IconName } from '../components/common/Icon';
import { PLATFORM_SETTINGS, SERVICES, rateCardOf, type DesignKind } from '../contract';
import { formatINR } from '../utils/format';
import { partner } from './partner';
import { BOUTIQUE_ID } from './products';

/** Dummy onboarding content for the partner sign-up flow (designs 01–07). UI-only — no API yet. */

export type SplashStat = { id: string; value: string; label: string };

/** Value props on the splash sheet. */
export const splashStats: SplashStat[] = [
  { id: 'tailors', value: '1,200+', label: 'Partner tailors' },
  { id: 'earnings', value: '₹38k', label: 'Avg. monthly' },
  { id: 'payouts', value: `${PLATFORM_SETTINGS.withdrawalsPerWeek}×/week`, label: 'Withdrawals' },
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
  { id: 'services', title: 'Services & prices', subtitle: 'Prices & design charges', icon: 'rupee', status: 'pending' },
  { id: 'bank', title: 'Bank account', subtitle: 'For your withdrawals', icon: 'bank', status: 'pending' },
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

/** One thing customers can book, with this boutique's starting price (a sub-service such as Anarkali, or a whole service such as Blouse). */
export type ServicePrice = {
  id: string;
  name: string;
  /** The admin's service it belongs to ("Kurthi"); same as `id` when the service has no types. */
  serviceId: string;
  serviceName: string;
  /** "Starting from" price (₹). */
  price: number;
  enabled: boolean;
};

const rateCard = rateCardOf(BOUTIQUE_ID);
const activeServices = SERVICES.filter(sv => sv.active);

/** Stitching prices (design "Pricing Details"): services and their types come from the admin, prices from the boutique. */
export const servicePrices: ServicePrice[] = activeServices.flatMap(sv =>
  (sv.subServices.length ? sv.subServices : [{ id: sv.id, name: sv.name }]).map(item => ({
    id: item.id,
    name: item.name,
    serviceId: sv.id,
    serviceName: sv.name,
    price: rateCard.prices[item.id] ?? 0,
    enabled: (rateCard.prices[item.id] ?? 0) > 0,
  })),
);

/** One design level of a service and this boutique's extra charge for it ("Design-Based Additional Charges"). */
export type DesignCharge = {
  /** `${serviceId}:${levelId}` */
  id: string;
  serviceId: string;
  serviceName: string;
  levelId: string;
  levelName: string;
  description: string;
  /** included = no extra · extra = the boutique's charge below · quote = priced at the home visit */
  kind: DesignKind;
  amount: number;
};

export const designCharges: DesignCharge[] = activeServices.flatMap(sv =>
  sv.designLevels.map(level => ({
    id: `${sv.id}:${level.id}`,
    serviceId: sv.id,
    serviceName: sv.name,
    levelId: level.id,
    levelName: level.name,
    description: level.description,
    kind: level.kind,
    amount: level.kind === 'extra' ? (rateCard.designCharges[sv.id]?.[level.id] ?? 0) : 0,
  })),
);

export type ExtraCharge = { id: string; label: string; amount: string; note: string };

/** "Additional services": the same for every boutique, set by the admin. */
export const extraCharges: ExtraCharge[] = [
  {
    id: 'home-visit',
    label: 'Home visit / measurement',
    amount: formatINR(PLATFORM_SETTINGS.homeVisitFee),
    note: `Free for the customer from ${formatINR(PLATFORM_SETTINGS.freeVisitFrom)} stitching`,
  },
  { id: 'fastrack', label: 'Express delivery (24 hrs)', amount: `${formatINR(PLATFORM_SETTINGS.fastrackFee)} extra`, note: 'Customer picks it while booking' },
  { id: 'design-changes', label: 'Design modification', amount: `${formatINR(PLATFORM_SETTINGS.designChangeFrom)} onwards`, note: 'You quote it at the visit' },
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
  { id: 'payout', title: 'Earnings go to your wallet', subtitle: `Withdraw up to ${PLATFORM_SETTINGS.withdrawalsPerWeek}× a week to ${partner.bank.name} ··${partner.bank.last4}`, status: 'upcoming' },
];

export const approvedCopy = {
  title: 'You’re live on My Boutique!',
  subtitle: `${partner.boutiqueName} approved · Partner ID ${partner.partnerId}`,
  promo: 'Zero commission on your first 5 orders!',
};
