/**
 * Dummy data for the booking flow:
 * Boutiques → Boutique & services → Measurements → Choose design → Schedule visit.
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

export type BoutiqueTab = 'Services' | 'Reviews' | 'Photos' | 'About';

export const boutiqueTabs: BoutiqueTab[] = ['Services', 'Reviews', 'Photos', 'About'];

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

export const measurementFields: string[] = [
  'Bust / Chest',
  'Waist',
  'Hip',
  'Shoulder',
  'Sleeve Length',
  'Armhole',
  'Blouse Length',
  'Neck Depth Front',
];

export type SizePreset = 'Custom' | 'S' | 'M' | 'L';

export const sizePresets: SizePreset[] = ['Custom', 'S', 'M', 'L'];

/** Standard values (inches) per ready size, in `measurementFields` order. */
export const sizePresetValues: Record<Exclude<SizePreset, 'Custom'>, number[]> = {
  S: [32, 26, 34, 13, 9, 14, 13, 5.5],
  M: [34, 28, 36, 14, 10, 15, 14, 6],
  L: [38, 32, 40, 15, 11, 17, 15, 7],
};

export type MeasurementProfile = {
  id: string;
  name: string;
  /** Short name used in the "<name> · in inches" title. */
  shortName: string;
  subtitle: string;
  image: ImageSourcePropType;
  values: number[];
};

export const measurementProfiles: MeasurementProfile[] = [
  {
    id: 'me',
    name: 'Priya (Me)',
    shortName: 'Priya',
    subtitle: 'Blouse · Main',
    image: images.people.priya,
    values: [36, 30, 38, 14, 10, 16, 14, 6],
  },
  {
    id: 'amma',
    name: 'Amma',
    shortName: 'Amma',
    subtitle: 'Blouse · Added',
    image: images.categories.sareeBlouse,
    values: [38, 32, 40, 15, 11, 17, 15, 7],
  },
];

export const measurementStep = 0.5;

export const remeasureTip = 'Not sure? Tailor will re-measure at the home visit for free.';

/* ─── Choose design ──────────────────────────────────────────── */

/** Glyph paths are drawn in a 34 × 30 viewBox. */
export type StyleOption = { id: string; label: string; path: string };

export const neckStyles: StyleOption[] = [
  { id: 'round', label: 'Round', path: 'M5 6 C 10 22, 24 22, 29 6' },
  { id: 'boat', label: 'Boat', path: 'M4 8 C 12 12, 22 12, 30 8' },
  { id: 'v-neck', label: 'V Neck', path: 'M6 6 L17 24 L28 6' },
  { id: 'sweetheart', label: 'Sweetheart', path: 'M5 6 C 6 18, 15 18, 17 13 C 19 18, 28 18, 29 6' },
];

export const sleeveStyles: StyleOption[] = [
  { id: 'sleeveless', label: 'Sleeveless', path: 'M10 4 L10 26 M24 4 L24 26' },
  { id: 'elbow', label: 'Elbow', path: 'M6 4 L2 18 L10 20 L12 8' },
  { id: 'short', label: 'Short', path: 'M6 4 L3 12 L11 13 L12 6' },
  { id: 'puff', label: 'Puff', path: 'M6 6 C -2 8, 2 18, 10 14 L12 6' },
];

export const defaultNeckStyle = 'round';
export const defaultSleeveStyle = 'elbow';

export type ReferencePhoto = { id: string; image: ImageSourcePropType };

export const referencePhotos: ReferencePhoto[] = [
  { id: 'ref-1', image: images.designs.reference1 },
  { id: 'ref-2', image: images.designs.reference2 },
  { id: 'ref-3', image: images.designs.reference3 },
];

export const defaultReferencePhoto = 'ref-1';

export const defaultTailorInstructions = 'Perfect fitting please. Add latkans at the back.';

export const instructionChips: string[] = ['Add lining', 'Hooks at front', 'Padded', 'Piping'];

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
