import { useState } from 'react';
import { Box } from '@mui/material';
import { Icon } from '../../../../components/common';
import { PhotoTile } from '../../../../features/boutiques/components/PhotoTile';
import { PhotoViewer } from '../../../../features/boutiques/components/PhotoViewer';
import type { Product } from '../../../../data/shop';
import type { Boutique } from '../../../../types/models';
import { formatCount } from '../../../../utils/format';
import { AppText } from '../../../components';
import { PillButton, ProductCard, RatingLine, TagChip } from '../../../components/brand';
import { useBoutiqueReviews } from '../../../../features/boutiques/hooks/useBoutiqueReviews';
import { LoadingRegion } from '../../../../components/feedback/skeleton/Shimmer';
import { ReviewCardSkeleton } from '../../../components/skeleton/blocks';
import { app } from '../../../theme';

const CARD = {
  borderRadius: 14,
  background: app.brand.lavenderCard,
  border: `1px solid ${app.brand.cardBorder}`,
  boxShadow: app.brand.cardShadow,
} as const;

/** Reviews tab — rating summary + review cards. */
export function ReviewsPanel({ boutique: b }: { boutique: Boutique }) {
  const { reviews, loading, failed, rating = b.rating, label = b.reviewsLabel, hasMore, loadingMore, loadMore } = useBoutiqueReviews(b.id);
  return (
    <div style={{ padding: `14px ${app.brand.gutter}px`, display: 'flex', flexDirection: 'column', gap: 12 }}>
      <RatingLine rating={rating} reviews={label} />
      {!reviews.length && !loading && (
        <AppText size={13.5} color={app.brand.textMuted}>
          {failed ? 'We couldn’t load the reviews. Please try again.' : 'No reviews yet.'}
        </AppText>
      )}
      {reviews.map((r, i) => (
        <article key={r.id} className={`fu d${i + 1}`} style={{ ...CARD, padding: 14 }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
            <img src={r.avatar} alt="" style={{ width: 38, height: 38, borderRadius: 19, objectFit: 'cover', display: 'block' }} />
            <div>
              <AppText as="h3" size={14.5} weight="bold" color={app.brand.heading}>
                {r.name}
              </AppText>
              <div role="img" aria-label={`${r.rating} out of 5 stars`} style={{ display: 'flex', gap: 2 }}>
                {Array.from({ length: r.rating }, (_, k) => (
                  <Icon key={k} name="star" size={12} color={app.brand.star} fill={app.brand.star} strokeWidth={1} />
                ))}
              </div>
            </div>
          </div>
          <AppText size={13.5} color={app.brand.text} lineHeight={19} style={{ marginTop: 8 }}>
            {r.text}
          </AppText>
        </article>
      ))}
      {(loading || loadingMore) && (
        <LoadingRegion label="Loading reviews" style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
          {Array.from({ length: loading ? 3 : 2 }, (_, i) => (
            <ReviewCardSkeleton key={i} />
          ))}
        </LoadingRegion>
      )}
      {hasMore && (
        <PillButton variant="outline" size="sm" onClick={loadMore} disabled={loadingMore}>
          {loadingMore ? 'Loading…' : 'Show more reviews'}
        </PillButton>
      )}
    </div>
  );
}

/** Shop tab — ready-made dresses of this boutique (Shop Now product cards). */
export function ShopPanel({ products }: { products: Product[] }) {
  return (
    <div
      role="list"
      aria-label="Dresses from this boutique"
      style={{ padding: `14px ${app.brand.gutter}px`, display: 'grid', gridTemplateColumns: 'repeat(2, minmax(0, 1fr))', gap: 12 }}
    >
      {products.map((p, i) => (
        <div key={p.id} role="listitem" style={{ minWidth: 0 }}>
          <ProductCard product={p} className={`fu d${Math.min(i + 1, 9)}`} />
        </div>
      ))}
    </div>
  );
}

/**
 * Photos tab (default) — Instagram explore-style, edge-to-edge grid of reel-sized 9:16 tiles with 2px
 * gutters: 3 columns on phones, 4 on tablets (600–899px). A tile opens the full-screen PhotoViewer.
 */
export function PhotosPanel({ boutique: b }: { boutique: Boutique }) {
  const [open, setOpen] = useState<number | null>(null);
  return (
    <>
      <Box
        role="list"
        aria-label={`${b.name} photos`}
        sx={{ display: 'grid', gridTemplateColumns: { xs: 'repeat(3, minmax(0, 1fr))', sm: 'repeat(4, minmax(0, 1fr))' }, gap: '2px' }}
      >
        {b.gallery.map((src, i) => (
          <div key={`${i}-${src}`} role="listitem" style={{ minWidth: 0 }}>
            <PhotoTile
              src={src}
              index={i}
              total={b.gallery.length}
              boutiqueName={b.name}
              onOpen={setOpen}
              className={`fu d${Math.min(i + 1, 9)}`}
            />
          </div>
        ))}
      </Box>
      <PhotoViewer photos={b.gallery} index={open} onIndexChange={setOpen} boutiqueName={b.name} />
    </>
  );
}

/** About tab — owner, address, track record and specialities. */
export function AboutPanel({ boutique: b }: { boutique: Boutique }) {
  const rows = [
    { label: 'Address', value: b.address },
    { label: 'Since', value: String(b.since) },
    { label: 'Orders done', value: formatCount(b.ordersDone) },
    { label: 'On time', value: `${b.onTimePct}%` },
    { label: 'Delivery', value: b.deliveryDays },
  ];
  return (
    <div style={{ padding: `14px ${app.brand.gutter}px`, display: 'flex', flexDirection: 'column', gap: 14 }}>
      <div style={{ ...CARD, display: 'flex', alignItems: 'center', gap: 12, padding: 12 }}>
        <img
          src={b.ownerAvatar}
          alt=""
          style={{ width: 48, height: 48, borderRadius: 24, objectFit: 'cover', border: `2px solid ${app.brand.pinkCard}`, display: 'block' }}
        />
        <div>
          <AppText as="h3" size={15.5} weight="bold" color={app.brand.heading}>
            {b.owner}
          </AppText>
          <AppText size={13} color={app.brand.textMuted}>
            Owner · Verified Tailor
          </AppText>
        </div>
      </div>
      <dl style={{ margin: 0, display: 'flex', flexDirection: 'column' }}>
        {rows.map((r, i) => (
          <div
            key={r.label}
            style={{ display: 'flex', justifyContent: 'space-between', gap: 12, padding: '10px 0', borderTop: i ? `1px solid ${app.brand.divider}` : undefined }}
          >
            <AppText as="dt" size={13.5} color={app.brand.textMuted}>
              {r.label}
            </AppText>
            <AppText as="dd" size={13.5} weight="semibold" color={app.brand.text} align="right" style={{ margin: 0 }}>
              {r.value}
            </AppText>
          </div>
        ))}
      </dl>
      <div style={{ display: 'flex', flexWrap: 'wrap', gap: 8 }}>
        {b.tags.map(t => (
          <TagChip key={t}>{t}</TagChip>
        ))}
      </div>
    </div>
  );
}
