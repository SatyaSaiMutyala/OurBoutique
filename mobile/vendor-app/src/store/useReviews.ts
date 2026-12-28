import { useMemo, useState } from 'react';
import { reviewsLabel } from '../contract';
import { images } from '../assets/images';
import { seedReviews, type BoutiqueReview } from '../data/reviews';
import { partner } from '../data/partner';
import { usePartnerReviewsQuery } from '../services/api/api';
import { dateTimeLabel } from '../utils/orderView';
import { useOrders } from './OrdersProvider';
import { usePartner } from './PartnerProvider';

export type ReviewRow = BoutiqueReview & { orderId?: string };

/**
 * The Reviews screen: signed in and approved, the reviews customers see, 15 a page from
 * GET /partner/reviews (loaded when the screen opens, again when it is 30 s old; "Show more" adds the
 * next page). Before login: the sample list and the sample orders' ratings.
 */
export function useReviews() {
  const { signedIn, status } = usePartner();
  const { orders } = useOrders();
  const live = signedIn && status === 'approved';
  /** Before login: delivered sample orders' ratings first, then the older sample reviews. */
  const sample = useMemo<ReviewRow[]>(() => {
    const fromOrders: ReviewRow[] = orders
      .filter(o => o.stage === 'delivered' && o.review)
      .map(o => ({
        id: `r-${o.id}`,
        orderId: o.id,
        name: o.customer.name,
        avatar: o.customer.avatar,
        rating: o.review!.rating,
        date: o.deliveredAt?.split(' · ')[0] ?? '',
        item: o.title,
        text: o.review!.text,
        tags: o.review!.tags,
      }));
    const seen = new Set(fromOrders.map(r => r.id.toLowerCase()));
    return [...fromOrders, ...seedReviews.filter(r => !seen.has(r.id.toLowerCase()))];
  }, [orders]);
  const [page, setPage] = useState(1);
  const q = usePartnerReviewsQuery({ page }, { skip: !live, refetchOnMountOrArgChange: 30 });
  const items = q.data?.items;
  const meta = q.data?.meta;
  const rows = useMemo<ReviewRow[]>(
    () =>
      live
        ? (items ?? []).map(r => ({
            id: `r-${r.orderId}`,
            // Opens the order when it is in her list (the latest 100).
            orderId: orders.some(o => o.id === r.orderId) ? r.orderId : undefined,
            name: r.customerName,
            avatar: images.people.priyaSharma,
            rating: r.rating,
            date: dateTimeLabel(r.createdAt).split(' · ')[0] ?? '',
            item: r.title,
            text: r.text ?? '',
            tags: [],
          }))
        : sample,
    [live, items, orders, sample],
  );
  const summary = meta?.summary;
  return {
    rows,
    /** "4.6★ · 12 reviews" from what customers see. */
    subtitle: live ? (summary?.count ? `${summary.rating}★ · ${reviewsLabel(summary.count)} reviews` : 'No reviews yet') : `${partner.rating}★ · ${partner.reviewsLabel}`,
    loading: live && q.isLoading,
    failed: live && q.isError && !q.data,
    loadingMore: live && q.isFetching && page > 1,
    hasMore: live && !!meta && meta.page < meta.totalPages,
    loadMore: () => meta && setPage(meta.page + 1),
    reload: () => (live ? (page === 1 ? q.refetch() : setPage(1)) : undefined),
  };
}
