/* GENERATED from shared/contract — do not edit here. Run `node scripts/sync-contract.mjs`. */
/**
 * READY-MADE DRESSES (Phase 7) — what the API sends for "Shop Now".
 *
 * A boutique adds its dresses in the partner app with ITS price; customers pay that price plus the
 * boutique's dress commission (`dressPrice`). With the "dress approval" setting on, a new dress waits
 * for the admin before customers see it.
 *
 * One dress order can hold dresses from several boutiques. Each boutique packs its own pieces; the
 * order is "packed" once every boutique has packed, then our delivery partner collects and delivers
 * it (the admin records both). On delivery each boutique's wallet gets its own price × quantity.
 *
 *   unpaid     made at checkout, not paid yet (only the customer's checkout sees it)
 *   placed     paid — the boutiques pack
 *   packed     every boutique packed — our delivery partner picks it up
 *   shipped    collected — on the way
 *   delivered  handed over — boutiques paid into their wallets
 *   cancelled  cancelled (refunded), or a dress sold out while she paid (refunded by itself)
 */
import type { PaymentView } from './payments';
import type { ShopCategoryId, Size } from './products';

export type DressStatus = 'pending' | 'live' | 'hidden' | 'rejected';
export type DressOrderStatus = 'unpaid' | 'placed' | 'packed' | 'shipped' | 'delivered' | 'cancelled';

export const DRESS_STATUS_LABELS: Record<DressStatus, string> = { pending: 'Waiting for approval', live: 'Live', hidden: 'Hidden', rejected: 'Rejected' };
export const DRESS_ORDER_STATUS_LABELS: Record<DressOrderStatus, string> = {
  unpaid: 'Payment not finished',
  placed: 'Order placed',
  packed: 'Packed',
  shipped: 'On the way',
  delivered: 'Delivered',
  cancelled: 'Cancelled',
};

/** A dress in "Shop Now" (no login). Photos are upload URLs or "asset:product/<key>" (sample data). */
export type DressView = {
  id: string;
  name: string;
  categoryId: ShopCategoryId;
  boutique: { id: string; name: string; area: string };
  /** What customers pay: the boutique's price + its dress commission. */
  price: number;
  mrp: number;
  photos: string[];
  sizes: Size[];
  fabric: string;
  description: string;
  rating: number;
  reviews: number;
  /** Pieces left (0 = sold out). */
  stock: number;
};

/** The boutique's own dress (partner app) and the admin's view of it. */
export type PartnerDressView = DressView & {
  /** The boutique's price (what it receives). */
  vendorPrice: number;
  /** % added on top for customers. */
  commissionPct: number;
  status: DressStatus;
  /** The partner's switch: shown to customers when approved. */
  live: boolean;
  rejectReason: string | null;
  /** Pieces sold (paid orders, not cancelled). */
  sold: number;
  createdAt: string;
};

/** What the partner app sends to add or change a dress. `photos`: upload ids, or URLs it already has. */
export type DressBody = {
  name: string;
  categoryId: ShopCategoryId;
  vendorPrice: number;
  mrp?: number | null;
  sizes: Size[];
  stock: number;
  fabric?: string;
  description?: string;
  photos: string[];
  live?: boolean;
};

export type DressOrderLineView = {
  id: string;
  /** null once the boutique deleted the dress (the line keeps its copy). */
  dressId: string | null;
  name: string;
  photo: string | null;
  boutique: { id: string; name: string };
  size: Size;
  qty: number;
  /** What the customer paid for one. */
  price: number;
  /** The boutique's price for one (partner and admin only). */
  vendorPrice?: number;
  /** When this boutique packed it. */
  packedAt: string | null;
};

export type DressOrderView = {
  /** "SO2043" */
  id: string;
  status: DressOrderStatus;
  lines: DressOrderLineView[];
  /** Paid by the customer (free delivery, no platform fee). */
  total: number;
  mrpTotal: number;
  /** Where it goes: "Home — Flat 302, …, Hyderabad 500033" */
  address: string;
  area: string;
  /** "UPI", "Card" (once paid) */
  paidWith: string | null;
  createdAt: string;
  placedAt: string | null;
  packedAt: string | null;
  shippedAt: string | null;
  deliveredAt: string | null;
  cancelledAt: string | null;
  cancelReason: string | null;
  refunded: number;
  agent: { id: string; name: string; phone: string } | null;
  /** Partner app: only the first name and area. Admin: everything. */
  customer: { id?: string; name: string; phone?: string };
  /** Partner app: what this boutique gets for its pieces. Admin: what all boutiques get. */
  earning?: number;
  /** Admin: our commission on the order. */
  commission?: number;
  /** Admin: the payments for it. */
  payments?: PaymentView[];
};

/** One line of the bag at checkout. */
export type DressLineBody = { dressId: string; size: Size; qty: number };
/** POST /me/dress-orders */
export type DressOrderBody = { lines: DressLineBody[]; addressId: string };

/** Most pieces of one dress in one order. */
export const MAX_DRESS_QTY = 10;

/** Pieces of this boutique in the order, and whether it has packed them all. */
export function boutiquePart(order: Pick<DressOrderView, 'lines'>, boutiqueId: string) {
  const mine = order.lines.filter(l => l.boutique.id === boutiqueId);
  return { lines: mine, packed: mine.length > 0 && mine.every(l => l.packedAt) };
}

/** Customer-facing short label of the items: "Pink Kurti + 1 more". */
export const dressItemsTitle = (lines: Pick<DressOrderLineView, 'name' | 'qty'>[]) =>
  lines.length === 0 ? '' : lines.length === 1 ? `${lines[0]!.name}${lines[0]!.qty > 1 ? ` × ${lines[0]!.qty}` : ''}` : `${lines[0]!.name} + ${lines.length - 1} more`;
