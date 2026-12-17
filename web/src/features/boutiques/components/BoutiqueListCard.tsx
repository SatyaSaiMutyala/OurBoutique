import { Box } from '@mui/material';
import { Link } from 'react-router-dom';
import { BoutiqueLogo, LocationLine, PillButton, RatingLine, TagChip } from '../../../components/brand';
import { Icon } from '../../../components/common';
import { paths } from '../../../constants/routes';
import { PRODUCTS } from '../../../data/shop';
import { boutiquePhoto } from '../../../mobile/screens/BoutiquesScreen/boutiqueImages';
import { brand, colors, fonts } from '../../../theme/tokens';
import type { Boutique } from '../../../types/models';
import { formatINR } from '../../../utils/format';

/** "🛡 Verified Tailor" (design 02 — navy shield). */
export function VerifiedTailor({ size = 14.5 }: { size?: number }) {
  return (
    <div style={{ display: 'flex', alignItems: 'center', gap: 6, fontSize: size, color: colors.text }}>
      <Icon name="shieldCheck" size={size + 2} color={colors.white} fill={brand.verified} strokeWidth={2.2} />
      <span>Verified Tailor</span>
    </div>
  );
}

/**
 * Wide boutique row of the Boutiques page — the desktop form of the app's "Select Tailor" / store cards:
 * photo (offer ribbon) · crest · serif name · ★ rating · 📍 area · Verified Tailor · pink tags ·
 * "Book Now" plum pill + "Explore Store" magenta-outline pill.
 */
export function BoutiqueListCard({ boutique: b, delay, style }: { boutique: Boutique; delay?: number; style?: string | null }) {
  const nameId = `boutique-${b.id}`;
  const sellsDresses = PRODUCTS.some(p => p.boutiqueId === b.id);
  return (
    <Box
      component="article"
      aria-labelledby={nameId}
      className={`card-h fu${delay ? ` d${delay}` : ''}`}
      sx={{
        display: 'grid',
        gridTemplateColumns: { xs: '1fr', sm: '200px 1fr', lg: '220px 1fr auto' },
        gap: { xs: 2, md: 2.5 },
        p: '14px',
        borderRadius: '18px',
        background: brand.lavenderCard,
        border: `1px solid ${brand.cardBorder}`,
        boxShadow: brand.cardShadow,
        alignItems: 'stretch',
      }}
    >
      <Link
        to={paths.boutique(b.id)}
        tabIndex={-1}
        aria-hidden
        className="zoom"
        style={{ position: 'relative', display: 'block', minHeight: 170, borderRadius: 14, overflow: 'hidden', background: brand.chipTile }}
      >
        <img
          src={boutiquePhoto(b)}
          alt=""
          loading="lazy"
          style={{ position: 'absolute', inset: 0, width: '100%', height: '100%', objectFit: 'cover', display: 'block' }}
        />
        {b.offer && (
          <span
            style={{
              position: 'absolute',
              left: 0,
              right: 0,
              bottom: 0,
              padding: '5px 0',
              background: brand.magenta,
              color: colors.white,
              fontSize: 12,
              fontWeight: 700,
              textAlign: 'center',
              letterSpacing: 0.4,
            }}
          >
            {b.offer.toUpperCase()}
          </span>
        )}
      </Link>

      <div style={{ minWidth: 0, display: 'flex', flexDirection: 'column', gap: 6, padding: '4px 0' }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
          <BoutiqueLogo name={b.name} size={48} />
          <h2 id={nameId} style={{ margin: 0, fontFamily: fonts.heading, fontWeight: 700, fontSize: 22, lineHeight: 1.2, color: brand.heading }}>
            <Link to={paths.boutique(b.id)} style={{ color: 'inherit' }}>
              {b.name}
            </Link>
          </h2>
        </div>
        <RatingLine rating={b.rating} reviews={b.reviewsLabel} size={15} />
        <LocationLine size={14.5}>{`${b.area} · ${b.distanceKm.toFixed(1)} km`}</LocationLine>
        <VerifiedTailor />
        <span style={{ fontSize: 14, color: colors.textMuted }}>
          Blouse from {formatINR(b.priceFrom)} · Delivery {b.deliveryDays} · {b.homeVisitToday ? 'Home visit today' : 'Home visit tomorrow'}
        </span>
        <div style={{ display: 'flex', gap: 6, flexWrap: 'wrap', marginTop: 4 }}>
          {b.fastrack ? <TagChip>⚡ Fastrack</TagChip> : null}
          {b.tags.map(t => (
            <TagChip key={t}>{t}</TagChip>
          ))}
        </div>
      </div>

      <Box
        sx={{
          gridColumn: { xs: '1', sm: '1 / -1', lg: 'auto' },
          display: 'flex',
          flexDirection: { xs: 'row', lg: 'column' },
          justifyContent: { xs: 'flex-start', lg: 'center' },
          alignItems: 'stretch',
          gap: 1.25,
          minWidth: { lg: 170 },
          pr: { lg: 1 },
        }}
      >
        <PillButton to={paths.boutiqueServices(b.id, style)} ariaLabel={`Book Now at ${b.name}`} shine>
          Book Now
        </PillButton>
        <PillButton
          variant="outline"
          to={sellsDresses ? `${paths.boutique(b.id)}?tab=shop` : paths.boutique(b.id)}
          ariaLabel={`Explore ${b.name} store`}
        >
          Explore Store
        </PillButton>
      </Box>
    </Box>
  );
}
