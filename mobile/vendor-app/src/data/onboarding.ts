import type { ImageSourcePropType } from 'react-native';
import { images } from '../assets/images';
import type { IconName } from '../components/common/Icon';
import { PLATFORM_SETTINGS, SERVICES, rateCardOf, type DesignKind, type RateCard } from '../contract';
import { formatINR } from '../utils/format';
import { partner } from './partner';
import { BOUTIQUE_ID } from './products';

/** Dummy onboarding content for the partner sign-up flow (designs 01–07). UI-only — no API yet. */

export type SplashStat = { id: string; value: string; label: string };

/** Value props on the splash sheet (read at render: the withdrawal limit is the admin's). */
export const splashStats = (): SplashStat[] => [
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

/** What the checklist knows about the boutique (from the API once signed in). */
export type SetupState = { business: boolean; priced: boolean; banked?: boolean };

/** "Set up your boutique" checklist (read at render: the profile comes from the API). KYC is a sample step until its phase. */
export const checklistSteps = ({ business, priced, banked = false }: SetupState = { business: true, priced: false }): ChecklistStep[] => [
  {
    id: 'business',
    title: 'Business details',
    subtitle: business ? `${partner.boutiqueName} · ${partner.ownerName}` : 'Boutique name & owner',
    icon: 'store',
    status: business ? 'done' : 'current',
  },
  { id: 'location', title: 'Shop location', subtitle: business ? partner.address : 'Shop address & area', icon: 'mapPin', status: business ? 'done' : 'pending' },
  { id: 'kyc', title: 'KYC documents', subtitle: 'Aadhaar, shop photos', icon: 'idCard', status: business ? 'current' : 'pending' },
  { id: 'services', title: 'Services & prices', subtitle: 'Prices & design charges', icon: 'rupee', status: priced ? 'done' : 'pending' },
  {
    id: 'bank',
    title: 'Bank account',
    subtitle: banked && partner.bank ? `${partner.bank.name} ··${partner.bank.last4}` : 'For your withdrawals',
    icon: 'bank',
    status: banked ? 'done' : 'pending',
  },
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

/** The sample boutique's prices (before login and in the tests); signed in, the API's rate card is passed. */
const sampleCard = () => rateCardOf(BOUTIQUE_ID);
/** The admin's current services (read at use time — they change when the admin edits them). */
const activeServices = () => SERVICES.filter(sv => sv.active);

/** Stitching prices (design "Pricing Details"): services and their types come from the admin, prices from the boutique. */
export const servicePrices = (rateCard: RateCard = sampleCard()): ServicePrice[] => activeServices().flatMap(sv =>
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

export const designCharges = (rateCard: RateCard = sampleCard()): DesignCharge[] => activeServices().flatMap(sv =>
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

/**
 * The admin's current services and design levels, with this boutique's saved prices kept:
 * a service the admin adds appears (not offered until priced), one the admin removes or hides
 * disappears, a renamed one shows its new name.
 */
export function withSavedPrices(saved: ServicePrice[], rateCard?: RateCard): ServicePrice[] {
  const byId = new Map(saved.map(s => [s.id, s]));
  return servicePrices(rateCard).map(item => {
    const mine = byId.get(item.id);
    return mine ? { ...item, price: mine.price, enabled: mine.enabled } : item;
  });
}
export function withSavedCharges(saved: DesignCharge[], rateCard?: RateCard): DesignCharge[] {
  const byId = new Map(saved.map(c => [c.id, c]));
  return designCharges(rateCard).map(level => {
    const mine = byId.get(level.id);
    return mine && level.kind === 'extra' ? { ...level, amount: mine.amount } : level;
  });
}

/** The prices on screen → the rate card the API keeps (items turned off and "included" levels are left out). */
export function rateCardFrom(services: ServicePrice[], charges: DesignCharge[]): RateCard {
  const prices: RateCard['prices'] = {};
  for (const s of services) if (s.enabled && s.price > 0) prices[s.id] = s.price;
  const offered = new Set(services.filter(s => s.enabled && s.price > 0).map(s => s.serviceId));
  const designCharges: RateCard['designCharges'] = {};
  for (const c of charges) {
    if (c.kind !== 'extra' || !offered.has(c.serviceId)) continue;
    (designCharges[c.serviceId] ??= {})[c.levelId] = c.amount;
  }
  return { prices, designCharges };
}

export type ExtraCharge = { id: string; label: string; amount: string; note: string };

/** "Additional services": the same for every boutique, set by the admin (read at render). */
export const extraCharges = (): ExtraCharge[] => [
  {
    id: 'home-visit',
    label: 'Home visit / measurement',
    amount: formatINR(PLATFORM_SETTINGS.homeVisitFee),
    note: `Free for the customer from ${formatINR(PLATFORM_SETTINGS.freeVisitFrom)} stitching`,
  },
  { id: 'fastrack', label: 'Express delivery (24 hrs)', amount: `${formatINR(PLATFORM_SETTINGS.fastrackFee)} extra`, note: 'Customer picks it while booking' },
  { id: 'design-changes', label: 'Design modification', amount: `${formatINR(PLATFORM_SETTINGS.designChangeFrom)} onwards`, note: 'You quote it at the visit' },
];

export type NextStepStatus = 'done' | 'current' | 'upcoming';

export type ApprovedNextStep = { id: string; title: string; subtitle: string; status: NextStepStatus };

/** Read at render: the withdrawal limit is the admin's. */
export const approvedNextSteps = (): ApprovedNextStep[] => [
  { id: 'bookable', title: 'Customers nearby can book you', subtitle: `Within 5 km of ${partner.area}`, status: 'done' },
  { id: 'respond', title: 'Accept requests within 30 mins', subtitle: 'Faster replies rank you higher', status: 'current' },
  { id: 'payout', title: 'Earnings go to your wallet', subtitle: partner.bank ? `Withdraw up to ${PLATFORM_SETTINGS.withdrawalsPerWeek}× a week to ${partner.bank.name} ··${partner.bank.last4}` : `Add your bank account to withdraw up to ${PLATFORM_SETTINGS.withdrawalsPerWeek}× a week`, status: 'upcoming' },
];

/** "Zero commission on your first 3 orders!" — the admin's free bookings (admin → Settings → New boutiques). */
export function freeBookingsText(): string | null {
  const { freeBookings, commissionOnFreeBookings } = PLATFORM_SETTINGS;
  if (freeBookings <= 0 || commissionOnFreeBookings) return null;
  return freeBookings === 1 ? 'Zero commission on your first order!' : `Zero commission on your first ${freeBookings} orders!`;
}

/** "₹2,000 security deposit after your first 3 orders" — null when the admin asks for no deposit. */
export function securityDepositText(): string | null {
  const { freeBookings, securityDeposit } = PLATFORM_SETTINGS;
  if (securityDeposit <= 0) return null;
  return freeBookings > 0
    ? `${formatINR(securityDeposit)} security deposit after your first ${freeBookings === 1 ? 'order' : `${freeBookings} orders`}`
    : `${formatINR(securityDeposit)} security deposit to start taking orders`;
}

export const approvedCopy = {
  title: 'You’re live on My Boutique!',
  /** Read at render (the profile comes from the API). */
  subtitle: () => `${partner.boutiqueName} approved · Partner ID ${partner.partnerId}`,
  /** Read at render (admin settings). */
  promo: () => [freeBookingsText(), securityDepositText()].filter(Boolean).join(' · '),
};
