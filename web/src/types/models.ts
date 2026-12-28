/**
 * Domain models for the customer website (dummy data until the backend is wired).
 *
 * PAYMENT RULE — booking is FREE. After the tailor's home visit (measurements taken, final bill
 * known) the customer pays an advance (the admin's %, 40% now); the balance is paid at delivery,
 * online or in cash (when the admin allows cash). Lifecycle + pricing: docs/ORDER_FLOW.md.
 */
import type { BalanceMethod, MapPin, OrderMeasurements, OrderStatus, TripView } from '../contract';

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
  /** Where the door is on the map (the pin she placed); the boutique's trip ends here. */
  latitude?: number | null;
  longitude?: number | null;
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

/** Something a customer can book at a boutique: an admin service ("Blouse") or one of its types ("Anarkali Kurthi"). */
export type BoutiqueService = {
  /** Item id from the contract (`SERVICE_ITEMS`). */
  id: string;
  name: string;
  /** The admin's service it belongs to ("kurthi"); design levels are per service. */
  serviceId: string;
  /** Starting price at this boutique (Basic design). */
  price: number;
  /** "Medium +₹200 · Heavy +₹400" */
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
  /** Her rewards used on this booking (paid by us). */
  rewards?: number;
  speed: Speed;
  bookedOn: string;
  visit: { date: string; time: string; code: string; address: string };
  /** Her door on the map, as booked (null: the address has no pin). */
  pin?: MapPin | null;
  /** The boutique's trip to her (live on her map while it is open). */
  trip?: TripView | null;
  tailor: { name: string; phone: string; avatar: string };
  fabric?: { type: string; colour: string; quantity: string; photos: string[] };
  measuredOn?: string;
  /** Taken by the tailor at the home visit (none before it); also synced to the customer's profile. */
  measurements?: OrderMeasurements;
  /** The advance, paid after measurements. */
  paidOn?: string;
  paidWith?: string;
  transactionId?: string;
  /** The rest, at delivery: paid online in the app, or cash to the delivery partner. */
  balance?: { method: BalanceMethod; paidOn?: string; paidWith?: string };
  stitchedOn?: string;
  readyBy?: string;
  outForDeliveryAt?: string;
  deliveryAgent?: { name: string; phone: string; etaMins: number };
  deliveredOn?: string;
  rating?: number;
  review?: string;
};
