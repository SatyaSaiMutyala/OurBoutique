/**
 * Dummy data for the booking flow:
 * Boutiques → Boutique & services → Choose design → Schedule visit → Review & confirm.
 * No measurements here: the tailor takes them at the home visit.
 */
import type { ImageSourcePropType } from 'react-native';
import { images } from '../assets/images';
import { FASTRACK_FEE } from '../contract';
import type { ColorToken } from '../theme';
import { formatINR } from '../utils/format';

/* ─── Boutiques list ─────────────────────────────────────────── */

export type BoutiqueFilterId = 'sort' | 'fastrack' | 'rating' | 'visitToday' | 'offers';

export type BoutiqueFilter = { id: BoutiqueFilterId; label: string };

export const boutiqueFilters: BoutiqueFilter[] = [
  { id: 'sort', label: 'Sort ▾' },
  { id: 'fastrack', label: 'Fastrack' },
  { id: 'rating', label: 'Rating 4.5+' },
  { id: 'visitToday', label: 'Home visit today' },
  { id: 'offers', label: 'Offers' },
];

/** Filters active when the list opens (design: "Sort" pre-selected). */
export const defaultBoutiqueFilters: BoutiqueFilterId[] = ['sort'];

export const boutiquesOpenNow = 32;

/* ─── Boutique detail ────────────────────────────────────────── */

/** Tabs on the boutique page (order lives in BoutiqueDetailScreen: Photos first). */
export type BoutiqueTab = 'Photos' | 'Services' | 'Reviews' | 'About';

export const firstOrderPromo = 'FIRST100: ₹100 off on your first order';

export type BookingService = {
  id: string;
  name: string;
  price: number;
  note: string;
  image: ImageSourcePropType;
};

export const boutiqueServices: BookingService[] = [
  { id: 'blouse', name: 'Blouse', price: 700, note: '₹800 with handwork', image: images.categories.blouse },
  { id: 'kurthi-set', name: 'Kurthi Set', price: 1000, note: '₹1,200 with embroidery', image: images.categories.kurti },
  { id: 'saree-blouse', name: 'Saree Blouse', price: 700, note: '₹800 with maggam', image: images.categories.sareeBlouse },
  { id: 'lehenga-choli', name: 'Lehenga Choli', price: 2000, note: '₹2,500 with work', image: images.categories.lehenga },
  { id: 'gown', name: 'Gown', price: 1800, note: '₹2,200 with design work', image: images.categories.gown },
];

/** Quantities in the cart when the page opens (design: 2 × Blouse). */
export const defaultServiceQuantities: Record<string, number> = { blouse: 2 };

/* ─── Measurements ───────────────────────────────────────────── */

/** Customers never enter measurements — the tailor takes them at the home visit (contract `measurements.ts`). */
export const measuredAtVisitNote = 'Your tailor takes measurements at the home visit';

/** Booking steps after the boutique page (step progress on Choose design / Schedule visit / Review). */
export const BOOKING_STEPS = { design: 1, visit: 2, review: 3, total: 3 } as const;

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
