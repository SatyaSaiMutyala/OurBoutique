/* GENERATED from shared/contract — do not edit here. Run `node scripts/sync-contract.mjs`. */
/**
 * PLATFORM SETTINGS — every rule the admin can change in the admin panel (Settings page).
 *
 * The admin saves them through the API (admin → Settings). Each app loads them from GET /api/config
 * and puts them here with `applyAppConfig` (config.ts); until then the defaults below apply.
 */

export type PlatformSettings = {
  /** Our cut of every tailoring order, in % of the order value. */
  commissionPct: number;
  /** Share of the bill the customer pays after the tailor's measurements, in %. The rest is paid at delivery. */
  advancePct: number;
  /** Home visit / measurement fee (₹). */
  homeVisitFee: number;
  /** Stitching amount from which the home visit is free for the customer (₹, platform-funded). */
  freeVisitFrom: number;
  /** Express (24 hrs) delivery fee (₹). */
  fastrackFee: number;
  /** "Design modification ₹200 onwards" (₹, shown to customers; the tailor quotes the exact amount). */
  designChangeFrom: number;
  /** Customers may pay the balance in cash at delivery. */
  cashOnDelivery: boolean;
  /** New boutiques can sign up in the partner app (an admin still approves them). Off: only the admin adds boutiques. */
  vendorSelfSignup: boolean;
  /** New ready-made dresses wait for admin approval before customers see them. */
  dressApproval: boolean;
  /**
   * Our own delivery partners (admin → Delivery partners). Off: the boutique that took the order makes
   * every trip itself — the home visit and the delivery — and nobody can be handed an order.
   */
  deliveryPartners: boolean;
  /** How many times a week a boutique can withdraw its wallet to the bank. */
  withdrawalsPerWeek: number;
  /** Commission a new boutique gets on its ready-made dresses, in % added to its price (per boutique afterwards). */
  defaultDressCommissionPct: number;
  /** Customers see boutiques within this distance (km). */
  serviceRadiusKm: number;
  /** A new boutique's first bookings are free of our commission (0 = no free bookings). */
  freeBookings: number;
  /** Take the commission on those first bookings anyway (off = they really are free). */
  commissionOnFreeBookings: boolean;
  /** Security deposit (₹) a boutique pays once its free bookings are used up (0 = no deposit). */
  securityDeposit: number;
  /** Home-visit time slots customers can pick. */
  visitSlots: string[];
  /**
   * Google Maps key the apps and website use for the live trip map, the route line and the address
   * search (Routes, Places and Geocoding APIs). Restrict it in Google Cloud to those APIs and to our
   * apps and domains. Empty = maps show without a route line or search. The Android map tiles use
   * the key built into the app (see mobile/OPERATIONS notes), not this one.
   */
  mapsKey: string;
};

/** The starting values (a new database is seeded with these). */
export const DEFAULT_PLATFORM_SETTINGS: Readonly<PlatformSettings> = {
  commissionPct: 15,
  advancePct: 40,
  homeVisitFee: 100,
  freeVisitFrom: 1500,
  fastrackFee: 300,
  designChangeFrom: 200,
  cashOnDelivery: true,
  vendorSelfSignup: true,
  dressApproval: false,
  deliveryPartners: false,
  withdrawalsPerWeek: 2,
  defaultDressCommissionPct: 15,
  serviceRadiusKm: 5,
  freeBookings: 3,
  commissionOnFreeBookings: false,
  securityDeposit: 2000,
  visitSlots: ['10:00 AM', '12:00 PM', '2:00 PM', '4:00 PM', '6:00 PM', '7:30 PM'],
  mapsKey: '',
};

/** The current settings: the defaults, then the admin's saved values once an app has loaded them. Read at use time. */
export const PLATFORM_SETTINGS: PlatformSettings = { ...DEFAULT_PLATFORM_SETTINGS, visitSlots: [...DEFAULT_PLATFORM_SETTINGS.visitSlots] };

/** Commission on ready-made dresses per boutique (%), set by the admin in the boutique's details. */
export const DRESS_COMMISSION_PCT: Record<string, number> = {
  'sri-vani': 15,
  'ritu-designer-studio': 15,
  'manju-fashion-hub': 15,
  'trendy-stitches': 15,
  'elegant-trends': 15,
  'lakshmi-tailors': 12,
};

export const dressCommissionPctOf = (boutiqueId: string) =>
  DRESS_COMMISSION_PCT[boutiqueId] ?? PLATFORM_SETTINGS.defaultDressCommissionPct;

/** Rewards the admin sets (admin → Settings → Rewards). */
export type RewardSettings = {
  /** Wallet credit for a referral that books (₹). */
  referralReward: number;
  /** Scratch card range after a delivered order (₹). */
  scratchMin: number;
  scratchMax: number;
};

/** Everything GET /api/settings returns: the platform rules plus the rewards. */
export type AppSettings = PlatformSettings & RewardSettings;

export const DEFAULT_REWARD_SETTINGS: Readonly<RewardSettings> = { referralReward: 100, scratchMin: 25, scratchMax: 150 };

/** The current rewards (like PLATFORM_SETTINGS). */
export const REWARD_SETTINGS: RewardSettings = { ...DEFAULT_REWARD_SETTINGS };

/** All starting values together — what a new database gets. */
export const APP_SETTINGS: Readonly<AppSettings> = { ...DEFAULT_PLATFORM_SETTINGS, ...DEFAULT_REWARD_SETTINGS };

export type NumericSettingKey = { [K in keyof AppSettings]: AppSettings[K] extends number ? K : never }[keyof AppSettings];

/** Allowed range of every number setting. The admin panel and the API check the same limits. */
export const SETTING_LIMITS: Record<NumericSettingKey, [min: number, max: number]> = {
  commissionPct: [0, 50],
  advancePct: [10, 100],
  homeVisitFee: [0, 1000],
  freeVisitFrom: [0, 100000],
  fastrackFee: [0, 5000],
  designChangeFrom: [0, 5000],
  withdrawalsPerWeek: [1, 7],
  defaultDressCommissionPct: [0, 50],
  serviceRadiusKm: [1, 50],
  freeBookings: [0, 50],
  securityDeposit: [0, 100000],
  referralReward: [0, 5000],
  scratchMin: [0, 5000],
  scratchMax: [0, 5000],
};

/** A home-visit slot looks like "5:00 PM". */
export const VISIT_SLOT_PATTERN = /^(1[0-2]|[1-9]):[0-5]\d (AM|PM)$/;
export const MAX_VISIT_SLOTS = 12;

/**
 * A boutique's free bookings and security deposit (admin → Settings → New boutiques).
 *   booking 1…freeBookings → no commission (unless commissionOnFreeBookings is on)
 *   after the free bookings → the normal commission, and the security deposit is due
 * `bookingNo` counts from 1: the boutique's 1st, 2nd, 3rd… accepted booking.
 */
export const isFreeBooking = (bookingNo: number, s: PlatformSettings = PLATFORM_SETTINGS) =>
  bookingNo >= 1 && bookingNo <= s.freeBookings && !s.commissionOnFreeBookings;

/** Commission % on a boutique's booking number `bookingNo`. */
export const commissionPctForBooking = (bookingNo: number, s: PlatformSettings = PLATFORM_SETTINGS) =>
  isFreeBooking(bookingNo, s) ? 0 : s.commissionPct;

/** The deposit is due once the boutique has done this many bookings (null = no deposit). */
export const securityDepositDue = (bookingsDone: number, s: PlatformSettings = PLATFORM_SETTINGS) =>
  s.securityDeposit > 0 && bookingsDone >= s.freeBookings ? s.securityDeposit : null;
