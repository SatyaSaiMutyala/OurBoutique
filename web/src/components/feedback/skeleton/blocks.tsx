import { Box } from '@mui/material';
import { brand, colors } from '../../../theme/tokens';
import { Shimmer, ShimmerLines } from './Shimmer';

/**
 * Website (≥ 900px) loading placeholders. Each one copies the box of the real component it stands in
 * for (same size, corners, border and background), so the page doesn't jump when the data arrives.
 */

const lavenderCard = {
  background: brand.lavenderCard,
  border: `1px solid ${brand.cardBorder}`,
  boxShadow: brand.cardShadow,
} as const;

/** "Home › Boutiques › …" (Breadcrumbs). */
export function CrumbsSkeleton() {
  return (
    <div className="wrap" style={{ display: 'flex', gap: 10, paddingTop: 20 }}>
      <Shimmer w={44} h={12} />
      <Shimmer w={80} h={12} />
      <Shimmer w={120} h={12} />
    </div>
  );
}

/** Section title + subtitle (SectionTitle). */
export function TitleSkeleton({ subtitle = true, viewAll = false, width = 280 }: { subtitle?: boolean; viewAll?: boolean; width?: number }) {
  return (
    <div style={{ display: 'flex', alignItems: 'flex-end', justifyContent: 'space-between', gap: 16, margin: '0 0 22px' }}>
      <div style={{ flex: 1, minWidth: 0 }}>
        <Shimmer w={width} h={30} r={10} style={{ maxWidth: '80%' }} />
        {subtitle && <Shimmer w={Math.round(width * 1.3)} h={14} style={{ marginTop: 10, maxWidth: '90%' }} />}
      </div>
      {viewAll && <Shimmer w={84} h={16} />}
    </div>
  );
}

/** Big rounded hero / banner (HomeHero, ShopHero, BoutiquesBanner). */
export function HeroSkeleton({ height = { md: 400, lg: 440 }, radius = 28 }: { height?: number | { md: number; lg: number }; radius?: number }) {
  return (
    <Box
      sx={{
        position: 'relative',
        minHeight: height,
        borderRadius: `${radius}px`,
        background: brand.heroPink,
        overflow: 'hidden',
        display: 'flex',
        flexDirection: 'column',
        justifyContent: 'center',
        gap: 2,
        p: { md: '40px 48px' },
      }}
    >
      <Shimmer w="42%" h={40} r={12} style={{ background: 'rgba(255,255,255,.55)' }} />
      <Shimmer w="34%" h={40} r={12} style={{ background: 'rgba(255,255,255,.55)' }} />
      <Shimmer w="38%" h={16} style={{ background: 'rgba(255,255,255,.55)', marginTop: 6 }} />
      <Shimmer w={170} h={48} r={999} style={{ background: 'rgba(255,255,255,.7)', marginTop: 10 }} />
    </Box>
  );
}

/** Three action cards under the hero (HomeActionCards). */
export function ActionCardsSkeleton() {
  return (
    <Box sx={{ display: 'grid', gridTemplateColumns: { xs: '1fr', sm: 'repeat(3, minmax(0, 1fr))' }, gap: 3, mt: 3.5 }}>
      {[0, 1, 2].map(i => (
        <div key={i} style={{ ...lavenderCard, borderRadius: 20, padding: 18, display: 'flex', gap: 14, alignItems: 'center' }}>
          <Shimmer w={72} h={72} r={18} />
          <div style={{ flex: 1, minWidth: 0 }}>
            <ShimmerLines lines={2} h={13} widths={['70%', '90%']} />
            <Shimmer w={110} h={34} r={19} style={{ marginTop: 12 }} />
          </div>
        </div>
      ))}
    </Box>
  );
}

/** Square photo tiles with a name under each (CustomiseByCategory, ShopCategoryCards). */
export function TilesSkeleton({ count = 4, columns = { xs: 2, md: 4 }, ratio = '1 / 1' }: { count?: number; columns?: { xs: number; md: number }; ratio?: string }) {
  return (
    <Box sx={{ display: 'grid', gridTemplateColumns: { xs: `repeat(${columns.xs}, minmax(0, 1fr))`, md: `repeat(${columns.md}, minmax(0, 1fr))` }, gap: 3 }}>
      {Array.from({ length: count }, (_, i) => (
        <div key={i} style={{ ...lavenderCard, borderRadius: 20, overflow: 'hidden' }}>
          <Shimmer h="auto" r={0} style={{ aspectRatio: ratio }} />
          <div style={{ padding: '12px 14px 14px', display: 'flex', justifyContent: 'center' }}>
            <Shimmer w="60%" h={14} />
          </div>
        </div>
      ))}
    </Box>
  );
}

/** A dress tile (ProductTile): 4:3 photo, name and price centred. */
export function ProductTileSkeleton() {
  return (
    <div style={{ height: '100%', borderRadius: 18, overflow: 'hidden', background: brand.productBg }}>
      <Shimmer h="auto" r={0} style={{ aspectRatio: '4 / 3' }} />
      <div style={{ padding: '12px 14px 16px' }}>
        <ShimmerLines lines={2} h={13} widths={['75%', '40%']} align="center" />
      </div>
    </div>
  );
}

/** Grid of dress tiles — same columns as ProductGrid. */
export function ProductGridSkeleton({ count = 4, columns = 4 }: { count?: number; columns?: 3 | 4 }) {
  return (
    <Box
      sx={{
        display: 'grid',
        gridTemplateColumns: { xs: 'repeat(2, minmax(0, 1fr))', md: `repeat(${columns - 1}, minmax(0, 1fr))`, lg: `repeat(${columns}, minmax(0, 1fr))` },
        gap: { xs: 2, lg: 3 },
      }}
    >
      {Array.from({ length: count }, (_, i) => (
        <ProductTileSkeleton key={i} />
      ))}
    </Box>
  );
}

/** A wide boutique row (BoutiqueListCard): photo · crest, name, rating, area, tags · two pills. */
export function BoutiqueRowSkeleton() {
  return (
    <Box
      sx={{
        ...lavenderCard,
        display: 'grid',
        gridTemplateColumns: { xs: '1fr', sm: '200px 1fr', lg: '220px 1fr auto' },
        gap: { xs: 2, md: 2.5 },
        p: '14px',
        borderRadius: '18px',
      }}
    >
      <Shimmer h={170} r={14} />
      <div style={{ minWidth: 0, display: 'flex', flexDirection: 'column', gap: 9, padding: '4px 0' }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
          <Shimmer circle h={48} />
          <Shimmer w="55%" h={22} r={8} />
        </div>
        <Shimmer w={150} h={13} />
        <Shimmer w={190} h={13} />
        <Shimmer w={120} h={13} />
        <Shimmer w="75%" h={13} />
        <div style={{ display: 'flex', gap: 6, marginTop: 2 }}>
          <Shimmer w={78} h={24} r={999} />
          <Shimmer w={92} h={24} r={999} />
          <Shimmer w={70} h={24} r={999} />
        </div>
      </div>
      <Box sx={{ gridColumn: { xs: '1', sm: '1 / -1', lg: 'auto' }, display: 'flex', flexDirection: { xs: 'row', lg: 'column' }, justifyContent: 'center', gap: 1.25, minWidth: { lg: 170 }, pr: { lg: 1 } }}>
        <Shimmer w={170} h={44} r={999} />
        <Shimmer w={170} h={44} r={999} />
      </Box>
    </Box>
  );
}

/** A list row: thumbnail, two lines, a status on the right (orders, notifications, saved items). */
export function RowSkeleton({ thumb = 64, height }: { thumb?: number | null; height?: number }) {
  return (
    <div style={{ ...lavenderCard, borderRadius: 16, padding: '14px 16px', minHeight: height, display: 'flex', gap: 14, alignItems: 'center' }}>
      {thumb ? <Shimmer w={thumb} h={thumb} r={14} /> : null}
      <div style={{ flex: 1, minWidth: 0 }}>
        <ShimmerLines lines={3} h={12} gap={9} widths={['45%', '70%', '30%']} />
      </div>
      <Shimmer w={86} h={26} r={999} />
    </div>
  );
}

/** Rows stacked like a list. */
export function RowsSkeleton({ count = 3, thumb, gap = 12 }: { count?: number; thumb?: number | null; gap?: number }) {
  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap }}>
      {Array.from({ length: count }, (_, i) => (
        <RowSkeleton key={i} thumb={thumb} />
      ))}
    </div>
  );
}

/** A review card (BoutiqueReviews): avatar, name, stars, two lines of text. */
export function ReviewCardSkeleton({ radius = 16, avatar = 40 }: { radius?: number; avatar?: number }) {
  return (
    <div style={{ ...lavenderCard, borderRadius: radius, padding: 16, height: '100%' }}>
      <div style={{ display: 'flex', gap: 10, alignItems: 'center' }}>
        <Shimmer circle h={avatar} />
        <div style={{ display: 'flex', flexDirection: 'column', gap: 6 }}>
          <Shimmer w={110} h={13} />
          <Shimmer w={72} h={11} />
        </div>
      </div>
      <ShimmerLines lines={2} h={12} style={{ marginTop: 12 }} />
    </div>
  );
}

/** A plain content card with a heading and lines (forms, summaries). */
export function PanelSkeleton({ lines = 3, height }: { lines?: number; height?: number }) {
  return (
    <div style={{ ...lavenderCard, borderRadius: 18, padding: 20, minHeight: height }}>
      <Shimmer w="40%" h={18} r={8} />
      <ShimmerLines lines={lines} h={12} gap={10} style={{ marginTop: 16 }} />
    </div>
  );
}

/** Rounded white input / pill bar (search fields). */
export function SearchBarSkeleton({ height = 48 }: { height?: number }) {
  return (
    <div style={{ height, borderRadius: 999, border: `1.5px solid ${brand.cardBorder}`, background: colors.white, display: 'flex', alignItems: 'center', gap: 10, padding: '0 18px' }}>
      <Shimmer circle h={18} />
      <Shimmer w="40%" h={12} />
    </div>
  );
}
