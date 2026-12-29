import type { ReactNode } from 'react';
import { Box } from '@mui/material';
import { useLocation } from 'react-router-dom';
import { GridContainer, GridItem } from '../../layout/GridContainer';
import { brand } from '../../../theme/tokens';
import {
  ActionCardsSkeleton,
  BoutiqueRowSkeleton,
  CrumbsSkeleton,
  HeroSkeleton,
  PanelSkeleton,
  ProductGridSkeleton,
  ReviewCardSkeleton,
  RowsSkeleton,
  SearchBarSkeleton,
  TilesSkeleton,
  TitleSkeleton,
} from './blocks';
import { LoadingRegion, Shimmer, ShimmerLines } from './Shimmer';
import { skeletonKind, type SkeletonKind } from './skeletonKind';

const section = { marginTop: 56 } as const;

/** Filters column of the list pages (BoutiqueFilterPanel / FilterSidebar). */
function SidebarSkeleton() {
  return (
    <div style={{ background: brand.lavenderCard, border: `1px solid ${brand.cardBorder}`, borderRadius: 18, padding: '18px 20px', display: 'flex', flexDirection: 'column', gap: 18 }}>
      {[0, 1, 2].map(i => (
        <div key={i} style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
          <Shimmer w="50%" h={15} />
          <Shimmer w="80%" h={12} />
          <Shimmer w="70%" h={12} />
          <Shimmer w="75%" h={12} />
        </div>
      ))}
    </div>
  );
}

/** Main column + summary column (cart, checkout, booking, orders). */
function TwoColumns({ main, side }: { main: ReactNode; side: ReactNode }) {
  return (
    <GridContainer spacing={{ xs: 3, md: 3.75 }}>
      <GridItem size={{ xs: 12, md: 7, lg: 8 }} sx={{ minWidth: 0, display: 'flex', flexDirection: 'column', gap: '22px' }}>
        {main}
      </GridItem>
      <GridItem size={{ xs: 12, md: 5, lg: 4 }}>{side}</GridItem>
    </GridContainer>
  );
}

/** Sidebar + content (boutiques, tailoring, a shop category, account). */
function WithSidebar({ children, size = { md: 3 } }: { children: ReactNode; size?: { md: number; lg?: number } }) {
  return (
    <GridContainer spacing={{ xs: 2, md: 3.25 }}>
      <GridItem size={size} sx={{ display: { xs: 'none', md: 'block' } }}>
        <SidebarSkeleton />
      </GridItem>
      <GridItem size={{ xs: 12, md: 12 - size.md, ...(size.lg ? { lg: 12 - size.lg } : {}) }} sx={{ minWidth: 0, display: 'flex', flexDirection: 'column', gap: '18px' }}>
        {children}
      </GridItem>
    </GridContainer>
  );
}

function BoutiqueRows({ count = 3 }: { count?: number }) {
  return (
    <>
      {Array.from({ length: count }, (_, i) => (
        <BoutiqueRowSkeleton key={i} />
      ))}
    </>
  );
}

/** Boutique page: stepper · header card (cover | crest, name, stats, coupon) · tabs · photos | your order. */
function BoutiqueSkeleton() {
  return (
    <>
      <CrumbsSkeleton />
      <section className="wrap" style={{ paddingTop: 18 }}>
        <Box sx={{ maxWidth: 620, mx: 'auto', mb: 2.5, display: 'flex', justifyContent: 'space-between' }}>
          {[0, 1, 2, 3].map(i => (
            <Shimmer key={i} circle h={28} />
          ))}
        </Box>
        <div style={{ background: brand.lavenderCard, border: `1px solid ${brand.cardBorder}`, borderRadius: 18, padding: 20 }}>
          <GridContainer spacing={{ xs: 2, md: 3 }}>
            <GridItem size={{ xs: 12, md: 5 }}>
              <Shimmer h={260} r={14} />
            </GridItem>
            <GridItem size={{ xs: 12, md: 7 }} sx={{ display: 'flex', flexDirection: 'column', gap: 1.5 }}>
              <div style={{ display: 'flex', gap: 14, alignItems: 'center' }}>
                <Shimmer circle h={76} />
                <div style={{ flex: 1, display: 'flex', flexDirection: 'column', gap: 9 }}>
                  <Shimmer w="60%" h={26} r={8} />
                  <Shimmer w={160} h={13} />
                  <Shimmer w={220} h={13} />
                </div>
              </div>
              <div style={{ display: 'flex', gap: 6 }}>
                <Shimmer w={80} h={24} r={999} />
                <Shimmer w={96} h={24} r={999} />
                <Shimmer w={72} h={24} r={999} />
              </div>
              <div style={{ display: 'grid', gridTemplateColumns: 'repeat(4, minmax(0, 1fr))', gap: 10 }}>
                {[0, 1, 2, 3].map(i => (
                  <Shimmer key={i} h={58} r={12} />
                ))}
              </div>
              <Shimmer h={48} r={14} />
            </GridItem>
          </GridContainer>
        </div>
      </section>
      <Box component="section" className="wrap" sx={{ pt: { xs: 3, md: 3.5 }, pb: { xs: 4, md: 10 } }}>
        <GridContainer spacing={{ xs: 3, md: 3.75 }}>
          <GridItem size={{ xs: 12, md: 8 }} sx={{ minWidth: 0 }}>
            <div style={{ display: 'flex', gap: 24, borderBottom: `1px solid ${brand.divider}`, paddingBottom: 12 }}>
              {[70, 80, 60, 74, 56].map((w, i) => (
                <Shimmer key={i} w={w} h={16} />
              ))}
            </div>
            <Box sx={{ pt: 3, display: 'grid', gridTemplateColumns: 'repeat(3, minmax(0, 1fr))', gap: 1.5 }}>
              {Array.from({ length: 6 }, (_, i) => (
                <Shimmer key={i} h="auto" r={14} style={{ aspectRatio: '3 / 4' }} />
              ))}
            </Box>
          </GridItem>
          <GridItem size={{ xs: 12, md: 4 }}>
            <PanelSkeleton lines={4} />
          </GridItem>
        </GridContainer>
      </Box>
    </>
  );
}

/** Dress page: gallery | name, price, sizes, buttons · more from the boutique. */
function ProductSkeleton() {
  return (
    <>
      <CrumbsSkeleton />
      <div className="wrap" style={{ padding: '24px 24px 80px' }}>
        <GridContainer spacing={{ xs: 3, md: 5 }}>
          <GridItem size={{ xs: 12, md: 6 }} sx={{ display: 'flex', flexDirection: 'column', gap: 1.5 }}>
            <Shimmer h="auto" r={22} style={{ aspectRatio: '1 / 1' }} />
            <div style={{ display: 'flex', gap: 10 }}>
              {[0, 1, 2, 3].map(i => (
                <Shimmer key={i} w={76} h={76} r={12} />
              ))}
            </div>
          </GridItem>
          <GridItem size={{ xs: 12, md: 6 }} sx={{ display: 'flex', flexDirection: 'column', gap: 1.75 }}>
            <Shimmer w={140} h={13} />
            <Shimmer w="80%" h={32} r={10} />
            <Shimmer w={170} h={14} />
            <Shimmer w={150} h={30} r={10} />
            <ShimmerLines lines={3} h={12} gap={10} />
            <div style={{ display: 'flex', gap: 10, marginTop: 6 }}>
              {[0, 1, 2, 3, 4].map(i => (
                <Shimmer key={i} w={52} h={44} r={12} />
              ))}
            </div>
            <div style={{ display: 'flex', gap: 12, marginTop: 10 }}>
              <Shimmer w="50%" h={52} r={999} />
              <Shimmer w="50%" h={52} r={999} />
            </div>
          </GridItem>
        </GridContainer>
        <section style={section}>
          <TitleSkeleton subtitle={false} viewAll />
          <ProductGridSkeleton />
        </section>
      </div>
    </>
  );
}

function Body({ kind }: { kind: SkeletonKind }) {
  switch (kind) {
    case 'home':
      return (
        <div className="wrap" style={{ paddingTop: 28, paddingBottom: 72 }}>
          <HeroSkeleton />
          <ActionCardsSkeleton />
          <section style={section}>
            <TitleSkeleton viewAll />
            <TilesSkeleton />
          </section>
          <section style={section}>
            <TitleSkeleton viewAll />
            <BoutiqueRows count={2} />
          </section>
        </div>
      );
    case 'shop':
      return (
        <div className="wrap" style={{ padding: '28px 24px 72px' }}>
          <HeroSkeleton height={{ md: 360, lg: 420 }} />
          <Box sx={{ mt: 3.5, display: 'grid', gridTemplateColumns: { xs: 'repeat(2, minmax(0, 1fr))', lg: 'repeat(4, minmax(0, 1fr))' }, gap: 2 }}>
            {[0, 1, 2, 3].map(i => (
              <Shimmer key={i} h={64} r={16} />
            ))}
          </Box>
          <section style={section}>
            <TitleSkeleton viewAll />
            <TilesSkeleton count={5} columns={{ xs: 2, md: 5 }} ratio="4 / 4.4" />
          </section>
          <section style={section}>
            <TitleSkeleton viewAll />
            <ProductGridSkeleton />
          </section>
        </div>
      );
    case 'festive':
      return (
        <div className="wrap" style={{ paddingTop: 28, paddingBottom: 72 }}>
          <HeroSkeleton />
          <section style={section}>
            <TitleSkeleton />
            <TilesSkeleton count={3} columns={{ xs: 1, md: 3 }} ratio="4 / 3" />
          </section>
        </div>
      );
    case 'boutiques':
      return (
        <>
          <CrumbsSkeleton />
          <section className="wrap" style={{ paddingTop: 18 }}>
            <HeroSkeleton height={{ md: 240, lg: 240 }} radius={24} />
          </section>
          <Box component="section" className="wrap" sx={{ pt: 3.5, pb: 10 }}>
            <WithSidebar>
              <SearchBarSkeleton />
              <BoutiqueRows />
            </WithSidebar>
          </Box>
        </>
      );
    case 'tailoring':
      return (
        <div className="wrap" style={{ padding: '28px 24px 72px' }}>
          <WithSidebar size={{ md: 4, lg: 3 }}>
            <TitleSkeleton />
            <BoutiqueRows />
          </WithSidebar>
        </div>
      );
    case 'boutique':
      return <BoutiqueSkeleton />;
    case 'category':
      return (
        <>
          <CrumbsSkeleton />
          <div className="wrap" style={{ padding: '20px 24px 80px' }}>
            <TitleSkeleton />
            <WithSidebar size={{ md: 4, lg: 3 }}>
              <ProductGridSkeleton count={6} columns={3} />
            </WithSidebar>
          </div>
        </>
      );
    case 'product':
      return <ProductSkeleton />;
    case 'search':
      return (
        <div className="wrap" style={{ padding: '36px 24px 80px' }}>
          <SearchBarSkeleton height={54} />
          <section style={{ marginTop: 32 }}>
            <TitleSkeleton subtitle={false} />
            <ProductGridSkeleton />
          </section>
        </div>
      );
    case 'saved':
      return (
        <>
          <CrumbsSkeleton />
          <Box component="section" className="wrap" sx={{ pt: 3, pb: 10 }}>
            <TitleSkeleton viewAll />
            <ProductGridSkeleton />
          </Box>
        </>
      );
    case 'account':
      return (
        <Box component="section" className="wrap" sx={{ pt: 3.75, pb: 10 }}>
          <WithSidebar size={{ md: 4, lg: 3 }}>
            <div style={{ background: brand.lavenderCard, border: `1px solid ${brand.cardBorder}`, borderRadius: 18, padding: 20, display: 'flex', gap: 16, alignItems: 'center' }}>
              <Shimmer circle h={64} />
              <div style={{ flex: 1, display: 'flex', flexDirection: 'column', gap: 9 }}>
                <Shimmer w="40%" h={20} r={8} />
                <Shimmer w="30%" h={13} />
              </div>
            </div>
            <TitleSkeleton subtitle={false} width={200} />
            <RowsSkeleton count={3} thumb={70} />
          </WithSidebar>
        </Box>
      );
    case 'notifications':
      return (
        <>
          <CrumbsSkeleton />
          <Box component="section" className="wrap" sx={{ pt: 3, pb: 10, maxWidth: 760 }}>
            <TitleSkeleton />
            <RowsSkeleton count={4} thumb={null} gap={10} />
          </Box>
        </>
      );
    case 'order':
      return (
        <>
          <CrumbsSkeleton />
          <Box component="section" className="wrap" sx={{ pt: '18px', pb: 10 }}>
            <TwoColumns
              main={
                <>
                  <Shimmer h={150} r={20} />
                  <PanelSkeleton lines={4} />
                  <PanelSkeleton lines={3} />
                </>
              }
              side={<PanelSkeleton lines={5} />}
            />
          </Box>
        </>
      );
    case 'twoColumn':
      return (
        <Box component="section" className="wrap" sx={{ pt: 5, pb: 10 }}>
          <TitleSkeleton viewAll />
          <TwoColumns
            main={
              <>
                <RowsSkeleton count={2} thumb={70} />
                <PanelSkeleton lines={3} />
              </>
            }
            side={<PanelSkeleton lines={5} />}
          />
        </Box>
      );
    case 'login':
      return (
        <div className="wrap" style={{ paddingTop: 40, paddingBottom: 80 }}>
          <Box sx={{ maxWidth: 1040, mx: 'auto', borderRadius: '28px', overflow: 'hidden', border: `1px solid ${brand.cardBorder}`, display: 'grid', gridTemplateColumns: { xs: '1fr', md: '1fr 1fr' } }}>
            <Shimmer h={460} r={0} style={{ background: brand.pinkCard }} />
            <Box sx={{ p: 7, display: 'flex', flexDirection: 'column', gap: 2, justifyContent: 'center' }}>
              <Shimmer w="60%" h={28} r={10} />
              <Shimmer w="80%" h={13} />
              <Shimmer h={52} r={14} style={{ marginTop: 12 }} />
              <Shimmer h={52} r={999} />
            </Box>
          </Box>
        </div>
      );
    default:
      return (
        <Box component="section" className="wrap" sx={{ pt: 5, pb: 10 }}>
          <TitleSkeleton />
          <Box sx={{ display: 'grid', gridTemplateColumns: { xs: '1fr', sm: '1fr 1fr' }, gap: 2 }}>
            <ReviewCardSkeleton />
            <ReviewCardSkeleton />
          </Box>
        </Box>
      );
  }
}

/**
 * Website loading placeholder for a whole page, shaped like the page that is opening (picked from the
 * path, or `kind`). Used while the first data loads, while a page's code loads and while a boutique loads.
 */
export function PageSkeleton({ kind }: { kind?: SkeletonKind }) {
  const { pathname } = useLocation();
  return (
    <LoadingRegion>
      <Body kind={kind ?? skeletonKind(pathname)} />
    </LoadingRegion>
  );
}
