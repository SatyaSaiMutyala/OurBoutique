import { Box } from '@mui/material';
import { Button, Icon } from '../../../components/common';
import { GridContainer, GridItem } from '../../../components/layout';
import { RatingLine } from '../../../components/brand';
import { ReviewCardSkeleton } from '../../../components/feedback/skeleton/blocks';
import { LoadingRegion } from '../../../components/feedback/skeleton/Shimmer';
import { brand, colors, fonts } from '../../../theme/tokens';
import { useBoutiqueReviews } from '../hooks/useBoutiqueReviews';

/** Reviews tab: "What customers say" — ★ summary + lavender review cards with gold stars (from the API). */
export function BoutiqueReviews({ boutiqueId, rating: fallbackRating, reviewsLabel: fallbackLabel }: { boutiqueId: string; rating?: number; reviewsLabel?: string }) {
  const { reviews, loading, failed, rating = fallbackRating, label: reviewsLabel = fallbackLabel, hasMore, loadingMore, loadMore } = useBoutiqueReviews(boutiqueId);
  return (
    <Box
      component="section"
      aria-labelledby="boutique-reviews-title"
      className="fu d4"
    >
      <Box sx={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', flexWrap: 'wrap', gap: 1 }}>
        <Box component="h2" id="boutique-reviews-title" sx={{ m: 0, fontFamily: fonts.heading, fontSize: 24, fontWeight: 700, color: brand.heading }}>
          What customers say
        </Box>
        {rating !== undefined && reviewsLabel && <RatingLine rating={rating} reviews={reviewsLabel} size={15} />}
      </Box>
      <GridContainer spacing={2} sx={{ mt: 2 }}>
        {reviews.map(r => (
          <GridItem key={r.id} size={{ xs: 12, sm: 6 }}>
            <Box
              sx={{
                p: '16px',
                borderRadius: '16px',
                background: brand.lavenderCard,
                border: `1px solid ${brand.cardBorder}`,
                boxShadow: brand.cardShadow,
                height: '100%',
              }}
            >
              <div style={{ display: 'flex', gap: 10, alignItems: 'center' }}>
                <img src={r.avatar} alt="" style={{ width: 40, height: 40, borderRadius: '50%', objectFit: 'cover' }} />
                <div>
                  <b style={{ fontSize: 14.5, color: brand.heading }}>{r.name}</b>
                  <div role="img" aria-label={`${r.rating} out of 5 stars`} style={{ display: 'flex', gap: 2 }}>
                    {Array.from({ length: r.rating }, (_, i) => (
                      <Icon key={i} name="star" size={13} color={brand.star} fill={brand.star} strokeWidth={1} />
                    ))}
                  </div>
                </div>
              </div>
              <p style={{ margin: '10px 0 0 0', fontSize: 14, lineHeight: 1.55, color: colors.textBody }}>{r.text}</p>
            </Box>
          </GridItem>
        ))}
      </GridContainer>
      {(loading || loadingMore) && (
        <LoadingRegion label="Loading reviews">
          <GridContainer spacing={2} sx={{ mt: reviews.length ? 0 : 2, pt: reviews.length ? 2 : 0 }}>
            {Array.from({ length: loading ? 4 : 2 }, (_, i) => (
              <GridItem key={i} size={{ xs: 12, sm: 6 }}>
                <ReviewCardSkeleton />
              </GridItem>
            ))}
          </GridContainer>
        </LoadingRegion>
      )}
      {!reviews.length && !loading && (
        <p style={{ margin: '14px 0 0 0', fontSize: 14, color: colors.textMuted }}>
          {failed ? 'We couldn’t load the reviews. Please try again.' : 'No reviews yet — be the first after your order is delivered.'}
        </p>
      )}
      {hasMore && (
        <Box sx={{ mt: 2 }}>
          <Button variant="outline" size="sm" onClick={loadMore} disabled={loadingMore}>
            {loadingMore ? 'Loading…' : 'Show more reviews'}
          </Button>
        </Box>
      )}
    </Box>
  );
}
