/**
 * Dummy data for the booking flow:
 * Boutiques → Boutique & services → Choose design → Schedule visit → Review & confirm.
 * No measurements here: the tailor takes them at the home visit.
 */
import type { ImageSourcePropType } from 'react-native';
import { images } from '../assets/images';
import { ADVANCE_PCT, FASTRACK_FEE, PLATFORM_SETTINGS, SERVICES, SERVICE_ITEMS, rateCardOf, type RateCard } from '../contract';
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
    // The admin's photo (the type's, else its service's), else the app's own picture.
    image: item.image ? { uri: item.image } : (ITEM_IMAGE[item.id] ?? (item.serviceId === 'kurthi' ? images.categories.kurti : images.categories.blouse)),
  }));
};

/** Quantities in the cart when the page opens (design: 2 × Blouse). */
export const defaultServiceQuantities: Record<string, number> = { blouse: 2 };

/* ─── Measurements ───────────────────────────────────────────── */

/** Customers never enter measurements — the tailor takes them at the home visit (contract `measurements.ts`). */
export const measuredAtVisitNote = 'Your tailor takes measurements at the home visit';

/** Shown on Book Appointment and Review Booking. */
/** Read at render: the admin's current advance %. */
export const bookingIsFreeNote = () =>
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

/* ─── Coupons (the shared contract's codes; the server checks them again at booking) ─── */

export { couponDiscount, findCoupon, COUPONS as coupons, type Coupon } from '../contract';

/* ─── Schedule visit ─────────────────────────────────────────── */

export type VisitDate = {
  /** The day in India, "2026-12-03" (what the API takes). */
  id: string;
  weekday: string;
  day: number;
  /** Caption under the day number ("Dec"). */
  caption: string;
  /** Footer label, e.g. "Wed, 3 Dec". */
  label: string;
};

const WEEKDAYS = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];
const MONTHS = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
const MONTH_NAMES = ['January', 'February', 'March', 'April', 'May', 'June', 'July', 'August', 'September', 'October', 'November', 'December'];
/** India is UTC+5:30 all year (no daylight saving), so no time-zone library is needed. */
const IST_OFFSET_MS = 330 * 60 * 1000;

/** Today's date in India ("2026-12-03"), whatever the phone's time zone. */
export const todayInIndia = () => new Date(Date.now() + IST_OFFSET_MS).toISOString().slice(0, 10);

/** "2026-12-03" → "Wed, 3 Dec" */
export function visitDayLabel(iso: string): string {
  const d = new Date(`${iso}T00:00:00Z`);
  return `${WEEKDAYS[d.getUTCDay()]}, ${d.getUTCDate()} ${MONTHS[d.getUTCMonth()]}`;
}

/** An API time → "Wed, 3 Dec" in India. */
export const dayLabelOf = (isoTime: string) => visitDayLabel(new Date(Date.parse(isoTime) + IST_OFFSET_MS).toISOString().slice(0, 10));

/** An API time → "Wed, 3 Dec · 4:40 PM" in India. */
export function dateTimeLabelOf(isoTime: string): string {
  const d = new Date(Date.parse(isoTime) + IST_OFFSET_MS);
  const h = d.getUTCHours();
  const time = `${h % 12 || 12}:${String(d.getUTCMinutes()).padStart(2, '0')} ${h < 12 ? 'AM' : 'PM'}`;
  return `${dayLabelOf(isoTime)} · ${time}`;
}

/**
 * The next two weeks from tomorrow (India): today's slots may already be past. Worked out when a
 * booking or reschedule starts, so an app left open overnight still offers the right days. Phones show the first 6.
 */
export function visitDates(): VisitDate[] {
  const start = new Date(`${todayInIndia()}T00:00:00Z`);
  return Array.from({ length: 14 }, (_, i) => {
    const d = new Date(start);
    d.setUTCDate(d.getUTCDate() + i + 1);
    const id = d.toISOString().slice(0, 10);
    return { id, weekday: WEEKDAYS[d.getUTCDay()]!, day: d.getUTCDate(), caption: MONTHS[d.getUTCMonth()]!, label: visitDayLabel(id) };
  });
}

/** "December": the month of the first day offered. */
export const visitMonth = () => MONTH_NAMES[new Date(`${visitDates()[0]!.id}T00:00:00Z`).getUTCMonth()]!;
/** Three days out, like the design (a weekday that leaves time to plan). */
export const defaultVisitDate = () => visitDates()[2]!.id;

export type TimeSlot = { id: string; label: string; booked?: boolean };

/** "7:30 PM" → "730pm", "10:00 AM" → "10am". */
const slotId = (label: string) => label.toLowerCase().replace(':00', '').replace(/[:\s]/g, '');

/** Demo: slots another customer already took (struck through). Real availability comes with bookings. */
const DEMO_BOOKED = new Set(['12pm']);

/** The home-visit slots the admin set (admin → Settings), read at render. */
export const timeSlots = (): TimeSlot[] =>
  PLATFORM_SETTINGS.visitSlots.map(label => ({ id: slotId(label), label, ...(DEMO_BOOKED.has(slotId(label)) ? { booked: true } : {}) }));

/** 4 PM when the admin offers it, otherwise the first free slot. */
export const defaultTimeSlot = () => {
  const free = timeSlots().filter(t => !t.booked);
  return (free.find(t => t.id === '4pm') ?? free[0] ?? timeSlots()[0])?.id ?? '4pm';
};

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
    get price() {
      return `+${formatINR(FASTRACK_FEE)}`; // the admin's current fee
    },
    priceColor: 'violet',
    emoji: '⚡',
    tint: 'tintLavender',
  },
];

export const defaultDeliverySpeed: DeliverySpeed['id'] = 'standard';
