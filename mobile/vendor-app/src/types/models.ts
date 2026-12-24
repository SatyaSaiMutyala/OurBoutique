import type { ImageSourcePropType } from 'react-native';
import type { BalanceMethod, DesignKind, OrderMeasurements, OrderStatus, ShopCategoryId, ShopOrderStatus, Size, WorkStatus } from '../contract';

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
  bank: { name: string; last4: string };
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
  distanceKm: number;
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
  /** How the rest is paid at delivery: chosen at handover (cash = the partner collects it). */
  balance?: { method: BalanceMethod; paidAt?: string };
  deliveredBy?: DeliveredBy;
  deliveredAt?: string;
  review?: { rating: number; text: string; tags: string[] };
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
};

/** A customer's order of a ready-made dress. The product details are a copy, so later edits don't change it. */
export type ProductOrder = {
  id: string;
  productId: string;
  productName: string;
  photo: ImageSourcePropType;
  size: Size;
  qty: number;
  /** Your price for one piece (what you earn per piece). */
  unitPrice: number;
  /** What the customer paid: your price + the platform's commission, × qty. */
  total: number;
  customer: { name: string; area: string };
  /** "Wed, 3 Dec · 9:10 AM" */
  placedOn: string;
  status: ShopOrderStatus;
};
