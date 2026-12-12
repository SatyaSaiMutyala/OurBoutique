import { images } from '../assets/images';

/**
 * Booking steps (stepper on Book + Review pages). Booking is free → last step is "Confirm".
 * No measurements step: the tailor measures everyone at the home visit (partner app).
 */
export const BOOKING_STEPS = ['Choose boutique', 'Design', 'Schedule visit', 'Confirm'] as const;

/** Shown wherever the customer books — she never enters measurements herself. */
export const MEASURED_AT_VISIT_NOTE = 'Your tailor measures you at the home visit — free';

export type NeckStyle = { label: string; path: string };

/** Neck style picker — SVG path in a 34×30 viewBox, 1:1 from the design. */
export const NECK_STYLES: NeckStyle[] = [
  { label: 'Round', path: 'M5 6 C 10 22, 24 22, 29 6' },
  { label: 'Boat', path: 'M4 8 C 12 12, 22 12, 30 8' },
  { label: 'V neck', path: 'M6 6 L17 24 L28 6' },
  { label: 'Sweetheart', path: 'M5 6 C 6 18, 15 18, 17 13 C 19 18, 28 18, 29 6' },
];

/** Example reference photos offered on the Design step. */
export const REFERENCE_PHOTOS = [
  images.looks.festiveAnarkali,
  images.looks.goldMaggamBride,
  images.looks.maggamSareeBlouse,
  images.looks.pinkChikankari,
];

export type VisitDay = { weekday: string; date: string; /** "Wed, 3 Dec" */ label: string };

export const VISIT_DAYS: VisitDay[] = [
  { weekday: 'Mon', date: '1', label: 'Mon, 1 Dec' },
  { weekday: 'Tue', date: '2', label: 'Tue, 2 Dec' },
  { weekday: 'Wed', date: '3', label: 'Wed, 3 Dec' },
  { weekday: 'Thu', date: '4', label: 'Thu, 4 Dec' },
  { weekday: 'Fri', date: '5', label: 'Fri, 5 Dec' },
  { weekday: 'Sat', date: '6', label: 'Sat, 6 Dec' },
];

export const VISIT_SLOTS = ['10:00 AM', '12:00 PM', '2:00 PM', '4:00 PM', '6:00 PM', '7:30 PM'] as const;

/** Slots already booked (shown struck through). */
export const FULL_SLOTS: number[] = [1];

export type SpeedOption = { id: 'standard' | 'fastrack'; label: string; sub: string; price: string; tone: string };

export const SPEED_OPTIONS: SpeedOption[] = [
  { id: 'standard', label: 'Standard', sub: 'Ready in 3–4 days', price: 'Free', tone: '#22894D' },
  { id: 'fastrack', label: 'Fastrack', sub: '24 working hours', price: '+₹300', tone: '#5B45B0' },
];

/** Design defaults: Wed 3 Dec · 4:00 PM, Round neck, 2nd reference photo. */
export const DEFAULT_DAY = 2;
export const DEFAULT_SLOT = 3;
export const DEFAULT_NECK = 0;
export const DEFAULT_REFERENCE = 1;
export const DEFAULT_INSTRUCTIONS = 'Perfect fitting please. Add latkans at the back.';
export const DEFAULT_QUANTITIES: Record<string, number> = { blouse: 2 };
