import { paths } from '../../../../constants/routes';

/** The app's 3-step booking flow, driven by `/book?step=…` so browser back moves between steps. */
export const BOOK_STEPS = ['measurements', 'design', 'visit'] as const;
export type BookStep = (typeof BOOK_STEPS)[number];

export const parseStep = (value: string | null): BookStep =>
  BOOK_STEPS.includes(value as BookStep) ? (value as BookStep) : 'measurements';

export const bookStepPath = (step: BookStep) => `${paths.book}?step=${step}`;

/** Glyph paths in a 34 × 30 viewBox (same as the app's `sleeveStyles`). */
export const SLEEVE_STYLES = [
  { label: 'Sleeveless', path: 'M10 4 L10 26 M24 4 L24 26' },
  { label: 'Elbow', path: 'M6 4 L2 18 L10 20 L12 8' },
  { label: 'Short', path: 'M6 4 L3 12 L11 13 L12 6' },
  { label: 'Puff', path: 'M6 6 C -2 8, 2 18, 10 14 L12 6' },
] as const;
export const DEFAULT_SLEEVE = 1;

/** "+ Add lining" suggestion chips under the tailor instructions. */
export const INSTRUCTION_CHIPS = ['Add lining', 'Hooks at front', 'Padded', 'Piping'] as const;

export const REMEASURE_TIP = 'Not sure? Tailor will re-measure at the home visit for free.';

/** Size pills on the measurements form ("Custom" keeps the values as typed). */
export const SIZE_PILLS = ['Custom', 'S', 'M', 'L'] as const;
export type SizePill = (typeof SIZE_PILLS)[number];

/** Emoji tile per delivery speed (app `deliverySpeeds`). */
export const SPEED_TILES = {
  standard: { emoji: '🧵', tint: '#FBE3EE' },
  fastrack: { emoji: '⚡', tint: '#ECE6FA' },
} as const;

/** Month shown on the Date section action. */
export const VISIT_MONTH = 'December';

/** Max size of an uploaded reference photo. */
export const MAX_UPLOAD_BYTES = 10 * 1024 * 1024;

/** "blouses" for Blouse × 2, "items" for mixed carts. */
export function itemNoun(cart: { service: { name: string }; qty: number }[], count: number): string {
  if (cart.length !== 1) return 'items';
  const name = cart[0].service.name.toLowerCase();
  return count === 1 ? name : `${name}s`;
}
