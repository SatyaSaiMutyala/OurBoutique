import { useState } from 'react';
import { reviewsLabel } from '../contract';
import { useBoutiqueReviewsQuery } from '../services/api/api';

export type BoutiqueReview = { id: string; name: string; initials: string; rating: number; text: string };

const initialsOf = (name: string) =>
  name
    .split(/\s+/)
    .filter(Boolean)
    .slice(0, 2)
    .map(w => w[0]!.toUpperCase())
    .join('') || '?';

/**
 * A boutique's reviews from the API (GET /boutiques/:id/reviews, 15 a page; "Show more" adds the
 * next). Loaded only when the Reviews tab opens. Hidden reviews never come.
 */
export function useBoutiqueReviews(boutiqueId: string) {
  const [page, setPage] = useState(1);
  const query = useBoutiqueReviewsQuery({ id: boutiqueId, page });
  const data = query.data;
  const reviews: BoutiqueReview[] = (data?.items ?? []).map(r => ({
    id: r.orderId,
    name: r.customerName,
    initials: initialsOf(r.customerName),
    rating: Math.round(r.rating),
    text: r.text ?? `Rated ${r.title}`,
  }));
  const summary = data?.meta.summary;
  return {
    reviews,
    loading: query.isLoading,
    failed: query.isError && !data,
    retry: query.refetch,
    /** From the reviews customers see (same as the boutique's rating). */
    rating: summary?.count ? summary.rating : undefined,
    label: summary?.count ? reviewsLabel(summary.count) : undefined,
    hasMore: !!data && data.meta.page < data.meta.totalPages,
    loadingMore: query.isFetching && page > 1,
    loadMore: () => setPage(p => (data ? Math.min(data.meta.page + 1, data.meta.totalPages) : p)),
  };
}
