import type { ImageSourcePropType } from 'react-native';
import type { IconName } from '../components/common';
import type { BalanceMethod, MapPin, OrderMeasurements, OrderStatus, TripView } from '../contract';

export type User = {
  id: string;
  name: string;
  phone: string;
  avatar: ImageSourcePropType;
  referralCode: string;
};

export type Address = {
  id: string;
  label: 'Home' | 'Work' | 'Other';
  area: string;
  line1: string;
  city: string;
  pincode: string;
  flat: string;
  /** Where the pin was dropped on the map (both or neither): the tailor's map shows her door. */
  latitude?: number | null;
  longitude?: number | null;
};

export type Category = {
  id: string;
  name: string;
  image?: ImageSourcePropType;
  icon?: IconName;
  tint?: string;
  iconColor?: string;
  /** Boutique service this category books (pre-selected on the boutique page). */
  serviceId?: string;
};

export type Boutique = {
  id: string;
  name: string;
  tagline: string;
  address: string;
  area: string;
  /** Specialities: "Maggam", "Bridal". */
  tags: string[];
  /** Style ids the boutique stitches (filters). */
  categories: string[];
  homeVisitToday: boolean;
  rating: number;
  reviews: string;
  distanceKm: number;
  priceFrom: number;
  visit: string;
  deliveryDays: string;
  image: ImageSourcePropType;
  cover?: ImageSourcePropType;
  offer?: string;
  fastrack?: boolean;
};

export type BillItem = { label: string; amount: number };

export type Tailor = { name: string; rating: number; phone: string; avatar: ImageSourcePropType };

export type Order = {
  id: string;
  /** "Blouse × 2" */
  item: string;
  /** "Priya · Amma · Pink & Blue" — a new booking starts with just the customer's first name. */
  details: string;
  boutique: string;
  boutiqueId: string;
  boutiqueImage: ImageSourcePropType;
  image: ImageSourcePropType;
  /**
   * Canonical lifecycle status from the shared contract (docs/ORDER_FLOW.md). Booking is FREE —
   * the customer pays only after the home visit. Screens show `toCustomerStage(status)`.
   */
  status: OrderStatus;
  fastrack?: boolean;
  /** Design summary: "As per reference photo" / "Design discussed at home visit". */
  design?: string;
  /** Notes for the tailor from the design step. */
  instructions?: string;
  /** Coupon applied at booking (its discount is a negative bill line). */
  coupon?: string;
  /** Line items; final after measurements (an estimate before that). */
  bill: BillItem[];
  bookedOn: string;
  visit: { date: string; time: string; code: string; address: string };
  tailor: Tailor;
  /** Taken by the tailor at the home visit (partner app) — never entered by the customer. */
  measurements?: OrderMeasurements;
  /** When the 40% advance was paid (after measurements). */
  paidOn?: string;
  /** "PhonePe UPI" — method picked on the Payment screen. */
  paidWith?: string;
  transactionId?: string;
  readyBy?: string;
  outForDeliveryAt?: string;
  deliveredOn?: string;
  deliveryAgent?: string;
  deliveryEtaMins?: number;
  rated?: boolean;
  cancelledOn?: string;
  /** The rest of the bill, settled at delivery: paid online, or cash to the delivery partner. */
  balance?: { method: BalanceMethod; paidOn?: string; paidWith?: string };
  /** Her door on the map (the address's pin when she booked). */
  pin?: MapPin | null;
  /** The boutique's trip to her (the visit, or bringing the order); open while `endedAt` is null. */
  trip?: TripView | null;
};
