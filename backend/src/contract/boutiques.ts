/* GENERATED from shared/contract — do not edit here. Run `node scripts/sync-contract.mjs`. */
/**
 * BOUTIQUES — what the API sends about a boutique, the same in every app.
 *
 * Photos: an uploaded photo is a full URL. Sample boutiques use pictures bundled in the apps,
 * written "asset:<key>" (e.g. "asset:cover/sri-vani"); each app maps the key to its own file.
 */
import type { RateCard } from './services';

/** pending = signed up, waiting for the admin · approved = live · rejected · blocked */
export type BoutiqueStatus = 'pending' | 'approved' | 'rejected' | 'blocked';

/** notDue = still in its free bookings · due = to pay · paid · waived by the admin · refunded (boutique left) */
export type DepositStatus = 'notDue' | 'due' | 'paid' | 'waived' | 'refunded';
export type DepositMethod = 'cash' | 'bank' | 'upi' | 'razorpay' | 'wallet';

export const DEPOSIT_STATUS_LABELS: Record<DepositStatus, string> = {
  notDue: 'Not due yet',
  due: 'Due',
  paid: 'Paid',
  waived: 'Waived',
  refunded: 'Refunded',
};

export const DEPOSIT_METHOD_LABELS: Record<DepositMethod, string> = {
  cash: 'Cash',
  bank: 'Bank transfer',
  upi: 'UPI',
  razorpay: 'Razorpay',
  wallet: 'From wallet',
};

export const ASSET_PREFIX = 'asset:';
/** "asset:cover/sri-vani" → "cover/sri-vani"; an uploaded photo's URL → null. */
export const assetKey = (ref: string | null | undefined) => (ref?.startsWith(ASSET_PREFIX) ? ref.slice(ASSET_PREFIX.length) : null);

export type DeliveryDays = { min: number; max: number };
/** "3–4 days" */
export const deliveryDaysLabel = (d: DeliveryDays) => (d.min === d.max ? `${d.min} day${d.min === 1 ? '' : 's'}` : `${d.min}–${d.max} days`);
/** 3200 → "3.2k" */
export const reviewsLabel = (n: number) => (n >= 1000 ? `${(n / 1000).toFixed(1).replace(/\.0$/, '')}k` : String(n));

export type BoutiqueTimings = { opensAt: string; closesAt: string; closedOn: string[] };
export const WEEKDAYS = ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'] as const;

/** One boutique in a customer list (GET /api/boutiques). */
export type BoutiqueCard = {
  id: string;
  name: string;
  tagline: string | null;
  address: string;
  area: string;
  city: string;
  /** Specialities: "Maggam", "Bridal" */
  tags: string[];
  /** Item ids the boutique has a price for (the style filters). */
  styles: string[];
  rating: number;
  reviewsCount: number;
  /** From the customer's location (or the city centre). */
  distanceKm: number | null;
  /** Lowest "starting from" price; null when nothing is priced yet. */
  priceFrom: number | null;
  sameDayVisit: boolean;
  fastrack: boolean;
  offer: string | null;
  deliveryDays: DeliveryDays;
  image: string | null;
  /** Taking new orders right now. */
  online: boolean;
  ownerName: string;
  ownerAvatar: string | null;
  since: number | null;
  ordersDone: number;
  onTimePct: number | null;
  /** Its prices (only what customers can book today). */
  rateCard: RateCard;
};

export type GalleryPhoto = { id: string; url: string; caption: string };

/** A boutique's page (GET /api/boutiques/:id). */
export type BoutiqueDetail = BoutiqueCard & {
  about: string | null;
  timings: BoutiqueTimings;
  gallery: GalleryPhoto[];
};

export type BoutiqueSort = 'recommended' | 'top' | 'nearest';
/** Rating a boutique needs for the "Top rated" filter. */
export const TOP_RATED_FROM = 4.5;
/** Most gallery photos one boutique keeps. */
export const MAX_GALLERY_PHOTOS = 30;
