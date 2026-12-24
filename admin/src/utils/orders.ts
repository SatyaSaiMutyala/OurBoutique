import { quoteOrder, walletCredit, type OrderQuote, type OrderStatus } from '../contract';
import type { DressOrder, DressOrderLine, DressOrderStatus, TailoringOrder } from '../types/models';

export const stitchingOf = (o: Pick<TailoringOrder, 'items'>) => o.items.reduce((s, i) => s + i.price, 0);

/** "Blouse × 2" / "Blouse, Gown" */
export function itemsLabel(o: Pick<TailoringOrder, 'items'>): string {
  const counts = new Map<string, number>();
  for (const i of o.items) counts.set(i.name, (counts.get(i.name) ?? 0) + 1);
  return [...counts].map(([n, c]) => (c > 1 ? `${n} × ${c}` : n)).join(', ');
}

/** The order's bill, worked out exactly as the apps do (contract `quoteOrder`). */
export const quoteOf = (o: TailoringOrder): OrderQuote =>
  quoteOrder({ stitching: stitchingOf(o), fastrack: o.fastrack, couponDiscount: o.coupon?.amount ?? 0, itemsLabel: itemsLabel(o) });

/** Statuses after the advance was paid. */
const PAID: OrderStatus[] = ['fabricCollected', 'cutting', 'stitching', 'qualityCheck', 'ready', 'outForDelivery', 'delivered'];
export const advancePaid = (o: TailoringOrder) => PAID.includes(o.status) && !!o.advancePaidOn;

/** What the customer has paid us online so far. */
export function paidOnline(o: TailoringOrder): number {
  const q = quoteOf(o);
  let sum = advancePaid(o) ? q.advance : 0;
  if (o.balance?.method === 'online' && o.balance.paidOn) sum += q.balance;
  return sum;
}

/** Cash the boutique collected at delivery. */
export const cashCollected = (o: TailoringOrder) => (o.balance?.method === 'cash' && o.balance.paidOn ? quoteOf(o).balance : 0);

/** Our commission, earned once delivered. */
export const commissionEarned = (o: TailoringOrder) => (o.status === 'delivered' ? quoteOf(o).commission : 0);

/** What the boutique's wallet got for a delivered order. */
export const walletCreditOf = (o: TailoringOrder) =>
  o.status === 'delivered' ? walletCredit(quoteOf(o), o.balance?.method ?? 'online') : 0;

/* ─── Statuses ───────────────────────────────────────────────── */

export const ORDER_STATUS_LABEL: Record<OrderStatus, string> = {
  request: 'New request',
  accepted: 'Visit scheduled',
  awaitingPayment: 'Advance due',
  fabricCollected: 'Fabric collected',
  cutting: 'Cutting',
  stitching: 'Stitching',
  qualityCheck: 'Quality check',
  ready: 'Ready',
  outForDelivery: 'Out for delivery',
  delivered: 'Delivered',
  rejected: 'Rejected by boutique',
  cancelled: 'Cancelled',
};

/** Groups for the status filter (simple words for the admin). */
export const ORDER_GROUPS: { id: string; label: string; statuses: OrderStatus[] }[] = [
  { id: 'new', label: 'New requests', statuses: ['request'] },
  { id: 'visit', label: 'Visit scheduled', statuses: ['accepted'] },
  { id: 'advance', label: 'Advance due', statuses: ['awaitingPayment'] },
  { id: 'stitching', label: 'In stitching', statuses: ['fabricCollected', 'cutting', 'stitching', 'qualityCheck', 'ready'] },
  { id: 'delivery', label: 'Out for delivery', statuses: ['outForDelivery'] },
  { id: 'delivered', label: 'Delivered', statuses: ['delivered'] },
  { id: 'closed', label: 'Cancelled / rejected', statuses: ['cancelled', 'rejected'] },
];

export const DRESS_STATUS_LABEL: Record<DressOrderStatus, string> = {
  placed: 'To pack',
  packed: 'Ready for pickup',
  shipped: 'On the way',
  delivered: 'Delivered',
  cancelled: 'Cancelled',
};

/* ─── Dress orders ───────────────────────────────────────────── */

export const lineTotal = (l: DressOrderLine) => l.price * l.qty;
export const dressOrderTotal = (o: DressOrder) => o.lines.reduce((s, l) => s + lineTotal(l), 0);
export const dressVendorTotal = (o: DressOrder) => o.lines.reduce((s, l) => s + l.vendorPrice * l.qty, 0);
export const dressCommissionOf = (o: DressOrder) => dressOrderTotal(o) - dressVendorTotal(o);
export const dressItemsLabel = (o: DressOrder) => o.lines.map(l => (l.qty > 1 ? `${l.name} × ${l.qty}` : l.name)).join(', ');
export const boutiquesOf = (o: DressOrder) => [...new Set(o.lines.map(l => l.boutiqueId))];
