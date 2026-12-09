import type { Order } from '../../../types/models';

/** "Lakshmi Devi" → "Lakshmi" */
export const firstName = (name: string) => name.split(' ')[0] ?? name;

/** 9848012345 → "tel:+919848012345" */
export const telHref = (phone: string) => `tel:+91${phone}`;

/** "Blouse × 2" → "both blouses" · "Blouse × 3" → "3 blouses" · "Anarkali" → "your anarkali". */
export function itemPhrase(o: Order): string {
  const match = /^(.+?) × (\d+)$/.exec(o.item);
  if (!match) return `your ${o.item.toLowerCase()}`;
  const [, name, count] = match;
  const plural = `${name.toLowerCase()}s`;
  return count === '2' ? `both ${plural}` : `${count} ${plural}`;
}
