import type { CSSProperties } from 'react';
import { Shimmer, ShimmerLines } from '../../../components/feedback/skeleton/Shimmer';
import { app } from '../../theme';

/**
 * Phone-width loading placeholders — each copies the box of the real app component
 * (HeroCard, ActionCards, CategoryTile, ProductCard, BoutiqueStoreCard …) so nothing jumps when data arrives.
 */

const card: CSSProperties = {
  background: app.brand.lavenderCard,
  border: `1px solid ${app.brand.cardBorder}`,
  boxShadow: app.brand.cardShadow,
  boxSizing: 'border-box',
};

/** "← Title / subtitle" row under the logo bar (AppHeader title row). */
export function TitleRowSkeleton({ back = true, subtitle = true }: { back?: boolean; subtitle?: boolean }) {
  return (
    <div style={{ display: 'flex', alignItems: 'center', gap: 10, padding: '6px 14px 12px 12px' }}>
      {back && <Shimmer w={24} h={24} r={6} />}
      <div style={{ flex: 1, display: 'flex', flexDirection: 'column', gap: 6 }}>
        <Shimmer w="52%" h={20} r={7} />
        {subtitle && <Shimmer w="34%" h={11} />}
      </div>
    </div>
  );
}

/** Section title + "View All" (SectionTitle). */
export function SectionTitleSkeleton({ viewAll = true }: { viewAll?: boolean }) {
  return (
    <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', margin: '20px 0 10px' }}>
      <Shimmer w="46%" h={19} r={7} />
      {viewAll && <Shimmer w={58} h={13} />}
    </div>
  );
}

/** Peach hero card (HeroCard). */
export function HeroCardSkeleton({ height = 142 }: { height?: number }) {
  return (
    <div style={{ marginTop: 6, height, borderRadius: 14, background: app.brand.heroPeach, border: '1px solid #F6E1D6', padding: '15px 17px', boxSizing: 'border-box', display: 'flex', flexDirection: 'column', gap: 8 }}>
      <Shimmer w="38%" h={12} style={{ background: 'rgba(255,255,255,.6)' }} />
      <Shimmer w="52%" h={20} r={7} style={{ background: 'rgba(255,255,255,.6)' }} />
      <Shimmer w="44%" h={11} style={{ background: 'rgba(255,255,255,.6)' }} />
      <Shimmer w={118} h={30} r={999} style={{ background: 'rgba(255,255,255,.75)', marginTop: 4 }} />
    </div>
  );
}

/** Three quick-action cards (ActionCards). */
export function ActionCardsSkeleton() {
  return (
    <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, minmax(0, 1fr))', gap: 8, marginTop: 10 }}>
      {[0, 1, 2].map(i => (
        <div key={i} style={{ ...card, borderRadius: 14, padding: '10px 7px 10px 10px', display: 'flex', flexDirection: 'column', gap: 6 }}>
          <Shimmer w={40} h={33} r={8} />
          <Shimmer w="80%" h={11} />
          <Shimmer w="60%" h={9} />
          <Shimmer w={54} h={22} r={11} />
        </div>
      ))}
    </div>
  );
}

/** Four photo tiles with names (CategoryTile row). */
export function CategoryTilesSkeleton({ count = 4 }: { count?: number }) {
  return (
    <div style={{ display: 'grid', gridTemplateColumns: 'repeat(4, minmax(0, 1fr))', gap: 8 }}>
      {Array.from({ length: count }, (_, i) => (
        <div key={i} style={{ borderRadius: 12, overflow: 'hidden', background: '#F7EFEA' }}>
          <Shimmer h="auto" r={0} style={{ aspectRatio: '1 / 0.97' }} />
          <div style={{ padding: '7px 4px 8px', display: 'flex', justifyContent: 'center', background: '#FBF6F3' }}>
            <Shimmer w="70%" h={10} />
          </div>
        </div>
      ))}
    </div>
  );
}

/** A dress card (ProductCard). */
export function ProductCardSkeleton() {
  return (
    <div style={{ borderRadius: 16, overflow: 'hidden', background: app.brand.productBg }}>
      <Shimmer h="auto" r={0} style={{ aspectRatio: '334 / 200' }} />
      <div style={{ padding: '8px 8px 12px' }}>
        <ShimmerLines lines={2} h={11} gap={7} widths={['80%', '45%']} align="center" />
      </div>
    </div>
  );
}

/** Two-column grid of dress cards. */
export function ProductCardsSkeleton({ count = 4 }: { count?: number }) {
  return (
    <div style={{ display: 'grid', gridTemplateColumns: 'repeat(2, minmax(0, 1fr))', gap: 12 }}>
      {Array.from({ length: count }, (_, i) => (
        <ProductCardSkeleton key={i} />
      ))}
    </div>
  );
}

/** A boutique card (BoutiqueStoreCard): photo · name, rating, area, tags · button. */
export function StoreCardSkeleton() {
  return (
    <div style={{ ...card, display: 'flex', gap: 12, padding: 12, borderRadius: 16 }}>
      <Shimmer w={96} h={104} r={12} />
      <div style={{ flex: 1, minWidth: 0, display: 'flex', flexDirection: 'column', gap: 7 }}>
        <Shimmer w="70%" h={16} r={6} />
        <Shimmer w="45%" h={11} />
        <Shimmer w="60%" h={11} />
        <div style={{ display: 'flex', gap: 6 }}>
          <Shimmer w={60} h={20} r={999} />
          <Shimmer w={72} h={20} r={999} />
        </div>
        <Shimmer w={96} h={30} r={999} style={{ marginTop: 'auto' }} />
      </div>
    </div>
  );
}

/** Boutique cards stacked (one column, two on tablets like BoutiquesScreen). */
export function StoreCardsSkeleton({ count = 3 }: { count?: number }) {
  return (
    <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(min(100%, 300px), 1fr))', gap: 12 }}>
      {Array.from({ length: count }, (_, i) => (
        <StoreCardSkeleton key={i} />
      ))}
    </div>
  );
}

/** Rounded search field + filter button (SearchFilterBar). */
export function SearchBarSkeleton() {
  return (
    <div style={{ display: 'flex', gap: 10 }}>
      <div style={{ flex: 1, height: 44, borderRadius: 999, border: `1.5px solid ${app.brand.cardBorder}`, background: '#fff', display: 'flex', alignItems: 'center', gap: 10, padding: '0 14px' }}>
        <Shimmer circle h={18} />
        <Shimmer w="55%" h={11} />
      </div>
      <Shimmer w={44} h={44} r={999} />
    </div>
  );
}

/** Filter chips row (FilterChipsBar). */
export function ChipsSkeleton({ count = 4 }: { count?: number }) {
  return (
    <div style={{ display: 'flex', gap: 8, overflow: 'hidden', marginTop: 12 }}>
      {Array.from({ length: count }, (_, i) => (
        <Shimmer key={i} w={[84, 70, 96, 110, 64][i % 5]} h={32} r={999} />
      ))}
    </div>
  );
}

/** A list row card: optional thumbnail, three lines, a status pill (orders, notifications). */
export function RowCardSkeleton({ thumb = 56 }: { thumb?: number | null }) {
  return (
    <div style={{ ...card, borderRadius: 14, padding: '12px 14px', display: 'flex', gap: 12, alignItems: 'center' }}>
      {thumb ? <Shimmer w={thumb} h={thumb} r={12} /> : null}
      <div style={{ flex: 1, minWidth: 0 }}>
        <ShimmerLines lines={3} h={11} gap={8} widths={['50%', '80%', '35%']} />
      </div>
      <Shimmer w={64} h={22} r={999} />
    </div>
  );
}

export function RowCardsSkeleton({ count = 3, thumb, gap = 10 }: { count?: number; thumb?: number | null; gap?: number }) {
  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap }}>
      {Array.from({ length: count }, (_, i) => (
        <RowCardSkeleton key={i} thumb={thumb} />
      ))}
    </div>
  );
}

/** A review card (ReviewsPanel). */
export function ReviewCardSkeleton() {
  return (
    <div style={{ ...card, borderRadius: 14, padding: 14 }}>
      <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
        <Shimmer circle h={38} />
        <div style={{ display: 'flex', flexDirection: 'column', gap: 6 }}>
          <Shimmer w={100} h={12} />
          <Shimmer w={66} h={10} />
        </div>
      </div>
      <ShimmerLines lines={2} h={11} gap={7} style={{ marginTop: 10 }} />
    </div>
  );
}

/** A content card with a heading and lines. */
export function PanelSkeleton({ lines = 3 }: { lines?: number }) {
  return (
    <div style={{ ...card, borderRadius: 16, padding: 16 }}>
      <Shimmer w="45%" h={15} r={6} />
      <ShimmerLines lines={lines} h={11} gap={9} style={{ marginTop: 14 }} />
    </div>
  );
}

/** Bottom action bar (StickyFooter): caption + amount · pill button. */
export function FooterSkeleton() {
  return (
    <div style={{ position: 'sticky', bottom: 0, zIndex: 20, background: app.colors.surface, borderTop: `1px solid ${app.colors.border}`, padding: '12px 16px', paddingBottom: 'max(env(safe-area-inset-bottom, 0px), 16px)' }}>
      <div style={{ display: 'flex', alignItems: 'center', gap: 14, maxWidth: app.maxWidth, margin: '0 auto' }}>
        <div style={{ display: 'flex', flexDirection: 'column', gap: 6 }}>
          <Shimmer w={90} h={10} />
          <Shimmer w={64} h={16} r={6} />
        </div>
        <Shimmer w={168} h={46} r={999} style={{ marginLeft: 'auto' }} />
      </div>
    </div>
  );
}
