import { useState } from 'react';
import { Box } from '@mui/material';
import { Icon } from '../../../../components/common';
import { PhotoTile } from '../../../../features/boutiques/components/PhotoTile';
import { PhotoViewer } from '../../../../features/boutiques/components/PhotoViewer';
import type { Boutique } from '../../../../types/models';
import { formatCount } from '../../../../utils/format';
import { AppText } from '../../../components';
import { app } from '../../../theme';

/** Reviews tab — the web reviews (the app shows a placeholder). */
export function ReviewsPanel({ boutique: b }: { boutique: Boutique }) {
  return (
    <div style={{ padding: 16, display: 'flex', flexDirection: 'column', gap: 12 }}>
      <AppText size={13} color="textMuted">
        {b.rating.toFixed(1)} average from {b.reviewsLabel} reviews
      </AppText>
      {b.reviews.map((r, i) => (
        <article key={r.id} className={`fu d${i + 1}`} style={{ padding: 14, borderRadius: 14, background: app.colors.surfaceMuted }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
            <img src={r.avatar} alt="" style={{ width: 36, height: 36, borderRadius: 18, objectFit: 'cover', display: 'block' }} />
            <div>
              <AppText as="h3" size={14} weight="bold">
                {r.name}
              </AppText>
              <div role="img" aria-label={`${r.rating} out of 5 stars`} style={{ display: 'flex', gap: 2 }}>
                {Array.from({ length: r.rating }, (_, k) => (
                  <Icon key={k} name="star" size={12} color={app.colors.star} fill={app.colors.star} strokeWidth={1} />
                ))}
              </div>
            </div>
          </div>
          <AppText size={13} color="textBody" lineHeight={19} style={{ marginTop: 8 }}>
            {r.text}
          </AppText>
        </article>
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
    <div style={{ padding: 16, display: 'flex', flexDirection: 'column', gap: 14 }}>
      <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
        <img
          src={b.ownerAvatar}
          alt=""
          style={{ width: 48, height: 48, borderRadius: 24, objectFit: 'cover', border: `2px solid ${app.colors.tintPink}`, display: 'block' }}
        />
        <div>
          <AppText as="h3" size={15} weight="bold">
            {b.owner}
          </AppText>
          <AppText size={12.5} color="textMuted">
            Owner · Verified boutique
          </AppText>
        </div>
      </div>
      <dl style={{ margin: 0, display: 'flex', flexDirection: 'column' }}>
        {rows.map(r => (
          <div
            key={r.label}
            style={{ display: 'flex', justifyContent: 'space-between', gap: 12, padding: '10px 0', borderTop: `1px solid ${app.colors.border}` }}
          >
            <AppText as="dt" size={13} color="textMuted">
              {r.label}
            </AppText>
            <AppText as="dd" size={13} weight="semibold" align="right" style={{ margin: 0 }}>
              {r.value}
            </AppText>
          </div>
        ))}
      </dl>
      <div style={{ display: 'flex', flexWrap: 'wrap', gap: 8 }}>
        {b.tags.map(t => (
          <span key={t} style={{ padding: '4px 10px', borderRadius: 20, background: app.colors.tintPink }}>
            <AppText as="span" size={12} weight="semibold" color="primary">
              {t}
            </AppText>
          </span>
        ))}
      </div>
    </div>
  );
}
