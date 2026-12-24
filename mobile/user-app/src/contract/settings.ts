/* GENERATED from shared/contract — do not edit here. Run `node scripts/sync-contract.mjs`. */
/**
 * PLATFORM SETTINGS — every rule the admin can change in the admin panel (Settings page).
 *
 * Static phase: the apps read these defaults. When the backend lands, the apps load the
 * admin's saved values from the API instead, and the admin panel saves them there.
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
  /** How many times a week a boutique can withdraw its wallet to the bank. */
  withdrawalsPerWeek: number;
  /** Commission a new boutique gets on its ready-made dresses, in % added to its price (per boutique afterwards). */
  defaultDressCommissionPct: number;
  /** Customers see boutiques within this distance (km). */
  serviceRadiusKm: number;
  /** Home-visit time slots customers can pick. */
  visitSlots: string[];
};

export const PLATFORM_SETTINGS: PlatformSettings = {
  commissionPct: 15,
  advancePct: 40,
  homeVisitFee: 100,
  freeVisitFrom: 1500,
  fastrackFee: 300,
  designChangeFrom: 200,
  cashOnDelivery: true,
  vendorSelfSignup: true,
  dressApproval: false,
  withdrawalsPerWeek: 2,
  defaultDressCommissionPct: 15,
  serviceRadiusKm: 5,
  visitSlots: ['10:00 AM', '12:00 PM', '2:00 PM', '4:00 PM', '6:00 PM', '7:30 PM'],
};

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
