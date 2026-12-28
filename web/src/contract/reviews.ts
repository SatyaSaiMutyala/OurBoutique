/* GENERATED from shared/contract — do not edit here. Run `node scripts/sync-contract.mjs`. */
/**
 * REVIEWS (Phase 9) — the stars and words a customer gives after delivery. The boutique's rating is the
 * average of its visible reviews; the admin can hide one (it stops counting) or remove it.
 *
 *   GET /api/boutiques/:id/reviews   customers (visible only, 15 a page)
 *   GET /api/partner/reviews         the boutique's own (visible only)
 *   GET /api/admin/reviews           every one, hidden too (list params + boutiqueId, rating, hidden)
 */
export type ReviewView = {
  /** The order it was given on (one review per order). */
  orderId: string;
  boutique: { id: string; name: string };
  /** "Priya S." for customers and boutiques; the full name in the admin panel. */
  customerName: string;
  rating: number;
  text: string | null;
  /** "Blouse × 2" */
  title: string;
  hidden: boolean;
  createdAt: string;
};

/** Boutique + partner lists also send `meta.summary`: the rating and the count of each star. */
export type ReviewSummary = { rating: number; count: number; stars: Record<1 | 2 | 3 | 4 | 5, number> };

/** "Priya Sharma" → "Priya S." */
export function shortName(name: string | null | undefined): string {
  const parts = (name ?? '').trim().split(/\s+/).filter(Boolean);
  if (!parts.length) return 'Customer';
  return parts.length === 1 ? parts[0]! : `${parts[0]} ${parts[parts.length - 1]![0]!.toUpperCase()}.`;
}
