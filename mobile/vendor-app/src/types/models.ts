import type { ImageSourcePropType } from 'react-native';
import type { BalanceMethod, DesignKind, MapPin, OrderMeasurements, OrderQuote, OrderStatus, ShopCategoryId, ShopOrderStatus, Size, TripKind, TripView, WorkStatus } from '../contract';

/** The logged-in partner (boutique owner / tailor). */
export type Partner = {
  boutiqueName: string;
  ownerName: string;
  partnerId: string;
  since: number;
  phone: string;
  avatar: ImageSourcePropType;
  area: string;
  address: string;
  rating: number;
  reviewsLabel: string;
  /** Where withdrawals go (null until added). */
  bank: { name: string; last4: string } | null;
};

export type Customer = {
  name: string;
  /** First name used in copy ("Ask Priya for her visit code"). */
  firstName: string;
  phone: string;
  avatar: ImageSourcePropType;
  rating: number;
  pastOrders: number;
};

/**
 * Order lifecycle as the partner sees it — exactly the cross-app contract
 * (`src/contract/orderLifecycle.ts`, see docs/ORDER_FLOW.md).
 * Booking is FREE for the customer; the customer pays only after the tailor has
 * visited, taken measurements and collected the fabric.
 *
 * request → accepted → awaitingPayment → fabricCollected → cutting → stitching
 *        → qualityCheck → ready → outForDelivery → delivered
 * request → rejected (partner) · request | accepted → cancelled (customer, before the visit)
 */
export type OrderStage = OrderStatus;

/** Work stages the partner can move an order through on "Update stage" (after payment). */
export type WorkStage = WorkStatus;

export type { OrderStatus, WorkStatus };

export type OrderItem = {
  /** The API's item id (custom-design prices are sent per item). */
  id?: string;
  /** A custom design still waiting for the tailor's price. */
  awaitingQuote?: boolean;
  name: string;
  /** Who it is for ("Priya", "Amma"). */
  person: string;
  personAvatar: ImageSourcePropType;
  /** Starting price + the design charge (a custom design's charge is added once the tailor quotes it at the visit). */
  price: number;
  /** Design level the customer picked (the admin's levels for this service). */
  design?: { name: string; kind: DesignKind; charge: number };
};

export type ChargeLine = { label: string; amount: number };

export type FabricDetails = {
  type: string;
  colour: string;
  quantity: string;
  lining: string;
  photos: ImageSourcePropType[];
};

export type DeliveredBy = 'self' | 'partner';

export type VendorOrder = {
  id: string;
  customer: Customer;
  address: string;
  area: string;
  /** Distance from the boutique, when known (sample orders). */
  distanceKm?: number;
  /** "Blouse × 2" */
  title: string;
  items: OrderItem[];
  design: string;
  note?: string;
  referencePhoto?: ImageSourcePropType;
  /** Fastrack adds the contract's fastrack fee to the quote (see `quoteOf`). */
  speed: 'standard' | 'fastrack';
  /** "Standard 3–4 days" */
  speedLabel: string;
  visit: { date: string; time: string; code: string; isToday: boolean };
  /** "Sat, 6 Dec" */
  dueDate: string;
  dueToday?: boolean;
  late?: boolean;
  /** Delivery slot shown on the board ("6:30 PM"). */
  deliverAt?: string;
  stage: OrderStage;
  /** Stitching progress 0–100 shown on the work board. */
  progress: number;
  /** Minutes left to respond to a new request. */
  respondMins?: number;
  fabric?: FabricDetails;
  /**
   * Taken by the tailor at the home visit (never by the customer while booking).
   * Absent until then (request / accepted); `people` follow `items` order and every
   * `values` list follows the contract's MEASUREMENT_FIELDS (inches).
   */
  measurements?: OrderMeasurements;
  /** When the customer paid the advance (after measurements). */
  paidAt?: string;
  /** How she paid it: "UPI", "Card", "PhonePe UPI"… (Razorpay tells the server). */
  paidVia?: string;
  /** How the rest is paid at delivery: chosen at handover (cash = the partner collects it). */
  balance?: { method: BalanceMethod; paidAt?: string };
  deliveredBy?: DeliveredBy;
  /** The delivery partner who took it ("Ramesh"). */
  agentName?: string;
  /** The bill and earning as the server worked them out (free bookings take no commission). */
  quote?: OrderQuote;
  /** Commission on this order, fixed when it was accepted (0 on a free booking). */
  commissionPct?: number;
  freeBooking?: boolean;
  deliveredAt?: string;
  review?: { rating: number; text: string; tags: string[] };
  /** Her address's map pin (null: typed without a pin; then "Reached" is never held back). */
  pin?: MapPin | null;
  /** The trip the boutique can make now: the visit, or the delivery it makes itself. */
  tripKind?: TripKind | null;
  /** The newest trip of this order (open while `endedAt` is null). */
  trip?: TripView | null;
};

export type TransactionKind = 'earning' | 'payout';

export type Transaction = {
  id: string;
  kind: TransactionKind;
  title: string;
  subtitle: string;
  amount: number;
};

/** A ready-made dress the partner sells in the customers' "Shop Now". */
export type VendorProduct = {
  id: string;
  name: string;
  categoryId: ShopCategoryId;
  /** Your price — what you earn per piece. Customers pay this + the platform's commission (see `customerPriceOf`). */
  price: number;
  mrp: number;
  /** First photo is the cover. */
  photos: ImageSourcePropType[];
  sizes: Size[];
  /** Pieces left; 0 = sold out. */
  stock: number;
  fabric: string;
  description: string;
  /** Shown to customers (the partner can hide a product without deleting it). */
  live: boolean;
  /** Our team checks new dresses when the admin turned dress approval on. */
  approval: 'approved' | 'pending' | 'rejected';
  /** Why our team rejected it. */
  rejectReason: string | null;
  /** The server's copy of each photo (upload URL or "asset:product/<key>"), same order as `photos`; empty for samples. */
  photoRefs: string[];
};

/** One dress of this boutique in a customer's order (a copy: it stays when the dress changes or goes). */
export type ProductOrderLine = {
  /** null once the dress was deleted. */
  productId: string | null;
  productName: string;
  photo: ImageSourcePropType;
  size: Size;
  qty: number;
  /** Your price for one piece (what you earn per piece). */
  unitPrice: number;
  /** What the customer paid for one: your price + the platform's commission. */
  price: number;
};

export type ProductOrderStatus = ShopOrderStatus | 'cancelled';

/** A customer's dress order, as this boutique sees it: only its own pieces. */
export type ProductOrder = {
  id: string;
  lines: ProductOrderLine[];
  /** What the customer paid for your pieces (your price + the commission, × qty). */
  total: number;
  /** What you get for them once delivered. */
  earning: number;
  /** First name and area only. */
  customer: { name: string; area: string };
  /** "Wed, 3 Dec · 9:10 AM" */
  placedOn: string;
  status: ProductOrderStatus;
  /** You packed your pieces (the order moves on once every boutique in it has). */
  packed: boolean;
};
