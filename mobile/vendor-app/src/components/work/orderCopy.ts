import type { VendorOrder } from '../../types/models';

/** "Sat, 6 Dec" → "Sat" */
export const shortDay = (date: string) => date.split(',')[0].trim();

/** Board subtitle: "Blouse × 2 · Due Sat" or, when ready, "Saree Blouse · Deliver 6:30 PM". */
export function boardSubtitle(order: VendorOrder): string {
  const ready = order.stage === 'ready' || order.stage === 'outForDelivery';
  if (ready && order.deliverAt) return `${order.title} · Deliver ${order.deliverAt}`;
  return `${order.title} · Due ${shortDay(order.dueDate)}`;
}
