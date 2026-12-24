/**
 * Dummy data for the booking flow:
 * Boutiques → Boutique & services → Choose design → Schedule visit → Review & confirm.
 * No measurements here: the tailor takes them at the home visit.
 */
import type { ImageSourcePropType } from 'react-native';
import { images } from '../assets/images';
import { ADVANCE_PCT, FASTRACK_FEE, SERVICES, SERVICE_ITEMS, rateCardOf, type RateCard } from '../contract';
import type { ColorToken } from '../theme';
import { formatINR } from '../utils/format';

/* ─── Boutique detail ────────────────────────────────────────── */

/** Tabs on the boutique page (order lives in BoutiqueDetailScreen: Photos first). */
export type BoutiqueTab = 'Photos' | 'Services' | 'Shop' | 'Reviews' | 'About';

/** Coupon offered on the boutique page (saved for the review step). */
export const FIRST_ORDER_COUPON = 'FIRST100';

/** Something a customer can book: an admin service ("Blouse") or one of its types ("Anarkali Kurthi"). */
export type BookingService = {
  /** This app's id (kept for categories and deep links). */
  id: string;
  /** The contract's item id (`SERVICE_ITEMS`) — prices and design levels use it. */
  itemId: string;
  /** The admin's service it belongs to; design levels are per service. */
  serviceId: string;
  name: string;
  /** Starting price at the boutique (Basic design). */
  price: number;
  /** "Medium +₹200 · Heavy +₹400" */
  note: string;
  image: ImageSourcePropType;
};

/** This app's ids for contract items that existed before sub-services (categories link to them). */
const APP_ID: Record<string, string> = { 'kurti-set': 'kurthi-set', lehenga: 'lehenga-choli' };
const ITEM_IMAGE: Record<string, ImageSourcePropType> = {
  blouse: images.categories.blouse,
  anarkali: images.categories.anarkali,
  'saree-blouse': images.categories.sareeBlouse,
  lehenga: images.categories.lehenga,
  gown: images.categories.gown,
};

/** "Medium +₹200 · Heavy +₹400" — the boutique's design charges for a service. */
function designNote(card: RateCard, serviceId: string): string {
  const levels = SERVICES.find(sv => sv.id === serviceId)?.designLevels ?? [];
  const extras = levels
    .filter(l => l.kind === 'extra')
    .map(l => `${l.name.replace(/ Design$/, '')} +${formatINR(card.designCharges[serviceId]?.[l.id] ?? 0)}`);
  return extras.length ? extras.join(' · ') : 'Design discussed at the visit';
}

/**
 * The boutique's menu (design "Pricing Details"): every service the admin offers (types such
 * as Anarkali replace their service) at the boutique's starting prices.
 */
export const servicesFor = (boutiqueId: string): BookingService[] => {
  const card = rateCardOf(boutiqueId);
  return SERVICE_ITEMS.filter(item => (card.prices[item.id] ?? 0) > 0).map(item => ({
    id: APP_ID[item.id] ?? item.id,
    itemId: item.id,
    serviceId: item.serviceId,
    name: item.name,
    price: card.prices[item.id],
    note: designNote(card, item.serviceId),
    image: ITEM_IMAGE[item.id] ?? (item.serviceId === 'kurthi' ? images.categories.kurti : images.categories.blouse),
  }));
};

/** Sri Vani's menu (the design's default boutique). */
export const boutiqueServices: BookingService[] = servicesFor('sri-vani');

/** Quantities in the cart when the page opens (design: 2 × Blouse). */
export const defaultServiceQuantities: Record<string, number> = { blouse: 2 };

/* ─── Measurements ───────────────────────────────────────────── */

/** Customers never enter measurements — the tailor takes them at the home visit (contract `measurements.ts`). */
export const measuredAtVisitNote = 'Your tailor takes measurements at the home visit';

/** Shown on Book Appointment and Review Booking. */
export const BOOKING_IS_FREE_NOTE =
  `Booking is free. Your tailor measures you at the home visit and shares the final bill — pay ${ADVANCE_PCT}% then, the rest at delivery.`;

/* ─── Choose design ──────────────────────────────────────────── */

export type ReferencePhoto = { id: string; image: ImageSourcePropType };

export const referencePhotos: ReferencePhoto[] = [
  { id: 'ref-1', image: images.designs.reference1 },
  { id: 'ref-2', image: images.designs.reference2 },
  { id: 'ref-3', image: images.designs.reference3 },
];

export const defaultReferencePhoto = 'ref-1';

export const defaultTailorInstructions = 'Perfect fitting please. Add latkans at the back.';

export const instructionChips: string[] = ['Add lining', 'Hooks at front', 'Padded', 'Piping'];

/** Design summary on review / confirmed / track / orders (no neck or sleeve questions — the tailor discusses the design at the visit). */
export const DESIGN_FROM_PHOTO = 'As per reference photo';
export const DESIGN_AT_VISIT = 'Design discussed at home visit';

/* ─── Coupons (same codes as the customer web) ───────────────── */

export type Coupon = {
  code: string;
  title: string;
  description: string;
  /** Flat rupees off. */
  flat?: number;
  /** Percent off stitching, capped at `maxOff`. */
  percent?: number;
  maxOff?: number;
  /** Minimum stitching amount. */
  minOrder?: number;
};

export const coupons: Coupon[] = [
  { code: 'FIRST100', title: '₹100 off', description: 'Your first order with any boutique', flat: 100 },
  { code: 'FEST25', title: 'Flat 25% off', description: 'Festive Week · up to ₹1,000', percent: 25, maxOff: 1000 },
  { code: 'MAGGAM150', title: '₹150 off', description: 'Orders above ₹1,200', flat: 150, minOrder: 1200 },
  { code: 'PRIYA100', title: '₹100 off', description: 'Referral reward for you and your friend', flat: 100 },
];

export const findCoupon = (code: string) => coupons.find(c => c.code === code.trim().toUpperCase());

/** Rupees a coupon takes off this stitching amount (0 when it doesn't apply). */
export function couponDiscount(coupon: Coupon | undefined, stitching: number): number {
  if (!coupon || stitching <= 0) return 0;
  if (coupon.minOrder && stitching < coupon.minOrder) return 0;
  const off = coupon.percent ? Math.min(Math.round((stitching * coupon.percent) / 100), coupon.maxOff ?? Infinity) : coupon.flat ?? 0;
  return Math.min(off, stitching);
}

/* ─── Schedule visit ─────────────────────────────────────────── */

export type VisitDate = {
  id: string;
  weekday: string;
  day: number;
  /** Caption under the day number ("Today" / "Dec"). */
  caption: string;
  /** Footer label, e.g. "Wed, 3 Dec". */
  label: string;
};

const WEEKDAYS = ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'];

/** Two weeks of December starting Monday 1st. Phones show the first 6. */
export const visitDates: VisitDate[] = Array.from({ length: 14 }, (_, i) => {
  const day = i + 1;
  const weekday = WEEKDAYS[i % 7];
  return {
    id: `dec-${day}`,
    weekday,
    day,
    caption: i === 0 ? 'Today' : 'Dec',
    label: `${weekday}, ${day} Dec`,
  };
});

export const visitMonth = 'December';
export const defaultVisitDate = 'dec-3';

export type TimeSlot = { id: string; label: string; booked?: boolean };

export const timeSlots: TimeSlot[] = [
  { id: '10am', label: '10:00 AM' },
  { id: '12pm', label: '12:00 PM', booked: true },
  { id: '2pm', label: '2:00 PM' },
  { id: '4pm', label: '4:00 PM' },
  { id: '6pm', label: '6:00 PM' },
  { id: '730pm', label: '7:30 PM' },
];

export const defaultTimeSlot = '4pm';

export type DeliverySpeed = {
  id: 'standard' | 'fastrack';
  label: string;
  subtitle: string;
  price: string;
  priceColor: ColorToken;
  emoji: string;
  tint: ColorToken;
};

export const deliverySpeeds: DeliverySpeed[] = [
  {
    id: 'standard',
    label: 'Standard',
    subtitle: 'Ready in 3–4 days',
    price: 'Free',
    priceColor: 'success',
    emoji: '🧵',
    tint: 'tintPink',
  },
  {
    id: 'fastrack',
    label: 'Fastrack',
    subtitle: 'Stitched in 24 working hours',
    price: `+${formatINR(FASTRACK_FEE)}`,
    priceColor: 'violet',
    emoji: '⚡',
    tint: 'tintLavender',
  },
];

export const defaultDeliverySpeed: DeliverySpeed['id'] = 'standard';
