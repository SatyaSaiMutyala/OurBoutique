/**
 * Domain models for the customer website (dummy data until the backend is wired).
 *
 * PAYMENT RULE — booking is FREE. The customer pays the full amount only after the
 * tailor's home visit, once measurements are taken and the final bill is known.
 * There is no advance and no "balance on delivery". Lifecycle + pricing: docs/ORDER_FLOW.md.
 */
import type { OrderMeasurements, OrderStatus } from '../contract';

export type User = {
  id: string;
  name: string;
  fullName: string;
  phone: string;
  area: string;
  city: string;
  avatar: string;
  referralCode: string;
  rewardsBalance: number;
};

export type Address = {
  id: string;
  label: 'Home' | 'Work' | 'Other';
  line1: string;
  area: string;
  city: string;
  pincode: string;
  isDefault?: boolean;
};

export type StyleCategory = {
  id: string;
  name: string;
  /** "from ₹700" */
  priceFrom: number;
  image: string;
};

export type Look = {
  id: string;
  title: string;
  /** Boutique that made it. */
  boutiqueId: string;
  categoryId: string;
  price: number;
  image: string;
};

export type BoutiqueService = {
  id: string;
  name: string;
  price: number;
  /** "₹800 with handwork" */
  note: string;
  image: string;
};

export type Review = {
  id: string;
  name: string;
  avatar: string;
  rating: number;
  text: string;
};

export type Boutique = {
  id: string;
  name: string;
  owner: string;
  ownerAvatar: string;
  address: string;
  area: string;
  since: number;
  rating: number;
  reviewsCount: number;
  /** "3.2k" */
  reviewsLabel: string;
  distanceKm: number;
  priceFrom: number;
  /** Speciality tags, e.g. ["Maggam", "Bridal"]. */
  tags: string[];
  /** "₹100 off" / "10% off" */
  offer?: string;
  fastrack: boolean;
  homeVisitToday: boolean;
  deliveryDays: string;
  ordersDone: number;
  onTimePct: number;
  /** Style category ids this boutique stitches. */
  categories: string[];
  image: string;
  gallery: string[];
  services: BoutiqueService[];
  reviews: Review[];
};

export type Coupon = {
  code: string;
  title: string;
  description: string;
  /** Flat ₹ off … */
  flat?: number;
  /** … or % off stitching (capped by maxOff). */
  percent?: number;
  maxOff?: number;
  minOrder?: number;
};

export type Speed = 'standard' | 'fastrack';

export type BillLine = { label: string; amount: number };

/**
 * Order status is the cross-app contract (`src/contract`, see docs/ORDER_FLOW.md): the
 * customer UI derives what it shows with `toCustomerStage(order.status)`.
 */
export type { CustomerStage, OrderStatus } from '../contract';

export type PaymentMethodId = 'phonepe' | 'gpay' | 'card' | 'netbanking' | 'cash';

export type Order = {
  id: string;
  /** "Blouse × 2" */
  item: string;
  /** "Priya · Amma" */
  people: string;
  /** What the tailor noted ("Round neck, elbow"); new bookings: "As per reference photo" / "Design discussed at home visit". */
  design: string;
  boutiqueId: string;
  image: string;
  /** Canonical lifecycle status (same as the backend and partner app). */
  status: OrderStatus;
  /** Customer bill lines (`quoteOrder().customerLines`): final after measurements, an estimate before. */
  bill: BillLine[];
  discount?: { code: string; amount: number };
  speed: Speed;
  bookedOn: string;
  visit: { date: string; time: string; code: string; address: string };
  tailor: { name: string; phone: string; avatar: string };
  fabric?: { type: string; colour: string; quantity: string; photos: string[] };
  measuredOn?: string;
  /** Taken by the tailor at the home visit (none before it); also synced to the customer's profile. */
  measurements?: OrderMeasurements;
  paidOn?: string;
  paidWith?: string;
  transactionId?: string;
  stitchedOn?: string;
  readyBy?: string;
  outForDeliveryAt?: string;
  deliveryAgent?: { name: string; phone: string; etaMins: number };
  deliveredOn?: string;
  rating?: number;
  review?: string;
};
