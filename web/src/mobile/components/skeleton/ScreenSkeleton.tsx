import type { ReactNode } from 'react';
import { useLocation } from 'react-router-dom';
import { LoadingRegion, Shimmer, ShimmerLines } from '../../../components/feedback/skeleton/Shimmer';
import { skeletonKind, type SkeletonKind } from '../../../components/feedback/skeleton/skeletonKind';
import { app } from '../../theme';
import { AppHeader } from '../AppHeader';
import { AppScreen } from '../AppScreen';
import {
  ActionCardsSkeleton,
  CategoryTilesSkeleton,
  ChipsSkeleton,
  FooterSkeleton,
  HeroCardSkeleton,
  PanelSkeleton,
  ProductCardsSkeleton,
  RowCardsSkeleton,
  SearchBarSkeleton,
  SectionTitleSkeleton,
  StoreCardsSkeleton,
  TitleRowSkeleton,
} from './blocks';

const gutter = `0 ${app.brand.gutter}px`;

/** The real logo bar (logo · search · bell · bag) with a shimmering title row — or none on Home / Shop. */
function header(titled: boolean, actions = true) {
  return <AppHeader titleRow={titled ? <TitleRowSkeleton /> : undefined} hideActions={!actions} />;
}

function Screen({ titled = true, footer, padding = `6px ${app.brand.gutter}px 24px`, children }: { titled?: boolean; footer?: boolean; padding?: string; children: ReactNode }) {
  return (
    <AppScreen header={header(titled)} stickyHeader={titled} footer={footer ? <FooterSkeleton /> : undefined} padding={padding}>
      <LoadingRegion>{children}</LoadingRegion>
    </AppScreen>
  );
}

function Body({ kind }: { kind: SkeletonKind }) {
  switch (kind) {
    case 'home':
    case 'shop':
      return (
        <Screen titled={false} padding={`0 ${app.brand.gutter}px 24px`}>
          <HeroCardSkeleton />
          <ActionCardsSkeleton />
          <SectionTitleSkeleton />
          <CategoryTilesSkeleton />
          {kind === 'shop' ? (
            <>
              <SectionTitleSkeleton />
              <ProductCardsSkeleton />
            </>
          ) : (
            <>
              <Shimmer h={96} r={14} style={{ marginTop: 20 }} />
              <SectionTitleSkeleton />
              <StoreCardsSkeleton count={2} />
            </>
          )}
        </Screen>
      );
    case 'festive':
      return (
        <Screen>
          <HeroCardSkeleton height={200} />
          <SectionTitleSkeleton viewAll={false} />
          <CategoryTilesSkeleton />
          <SectionTitleSkeleton viewAll={false} />
          <ProductCardsSkeleton count={2} />
        </Screen>
      );
    case 'boutiques':
    case 'tailoring':
      return (
        <Screen>
          <SearchBarSkeleton />
          <ChipsSkeleton />
          <div style={{ marginTop: 14 }}>
            <StoreCardsSkeleton count={4} />
          </div>
        </Screen>
      );
    case 'boutique':
      return (
        <Screen footer padding="0 0 16px">
          <div style={{ margin: '2px 20px 12px', display: 'flex', justifyContent: 'space-between' }}>
            {[0, 1, 2, 3].map(i => (
              <Shimmer key={i} circle h={24} />
            ))}
          </div>
          <div style={{ padding: gutter }}>
            <Shimmer h={170} r={16} />
            <div style={{ display: 'flex', gap: 12, marginTop: 12 }}>
              <Shimmer circle h={60} />
              <div style={{ flex: 1, display: 'flex', flexDirection: 'column', gap: 7 }}>
                <Shimmer w="70%" h={18} r={7} />
                <Shimmer w="45%" h={11} />
                <Shimmer w="80%" h={11} />
              </div>
            </div>
            <div style={{ display: 'flex', gap: 6, marginTop: 10 }}>
              <Shimmer w={70} h={22} r={999} />
              <Shimmer w={86} h={22} r={999} />
              <Shimmer w={64} h={22} r={999} />
            </div>
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(4, minmax(0, 1fr))', gap: 8, marginTop: 12 }}>
              {[0, 1, 2, 3].map(i => (
                <Shimmer key={i} h={52} r={12} />
              ))}
            </div>
            <Shimmer h={44} r={12} style={{ marginTop: 12 }} />
          </div>
          <div style={{ display: 'flex', gap: 18, padding: `14px ${app.brand.gutter}px 12px`, borderBottom: `1px solid ${app.brand.divider}` }}>
            {[56, 64, 48, 60].map((w, i) => (
              <Shimmer key={i} w={w} h={14} />
            ))}
          </div>
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, minmax(0, 1fr))', gap: 4, padding: '4px 4px 0' }}>
            {Array.from({ length: 6 }, (_, i) => (
              <Shimmer key={i} h="auto" r={4} style={{ aspectRatio: '9 / 14' }} />
            ))}
          </div>
        </Screen>
      );
    case 'category':
    case 'saved':
    case 'search':
      return (
        <Screen>
          {kind === 'search' ? <SearchBarSkeleton /> : <ChipsSkeleton count={5} />}
          <div style={{ marginTop: 14 }}>
            <ProductCardsSkeleton count={6} />
          </div>
        </Screen>
      );
    case 'product':
      return (
        <Screen footer padding="0 0 16px">
          <Shimmer h="auto" r={0} style={{ aspectRatio: '1 / 1.05' }} />
          <div style={{ padding: `14px ${app.brand.gutter}px`, display: 'flex', flexDirection: 'column', gap: 10 }}>
            <Shimmer w="40%" h={11} />
            <Shimmer w="85%" h={20} r={7} />
            <Shimmer w="35%" h={22} r={7} />
            <ShimmerLines lines={3} h={11} gap={8} />
            <div style={{ display: 'flex', gap: 8, marginTop: 4 }}>
              {[0, 1, 2, 3, 4].map(i => (
                <Shimmer key={i} w={46} h={40} r={10} />
              ))}
            </div>
          </div>
        </Screen>
      );
    case 'account':
      return (
        <Screen>
          <div style={{ display: 'flex', gap: 12, alignItems: 'center', padding: '6px 0 14px' }}>
            <Shimmer circle h={56} />
            <div style={{ flex: 1, display: 'flex', flexDirection: 'column', gap: 7 }}>
              <Shimmer w="45%" h={17} r={6} />
              <Shimmer w="35%" h={11} />
            </div>
          </div>
          <ChipsSkeleton count={4} />
          <div style={{ marginTop: 14 }}>
            <RowCardsSkeleton count={3} />
          </div>
        </Screen>
      );
    case 'notifications':
      return (
        <Screen>
          <RowCardsSkeleton count={5} thumb={null} />
        </Screen>
      );
    case 'order':
      return (
        <Screen footer>
          <Shimmer h={140} r={16} />
          <div style={{ display: 'flex', flexDirection: 'column', gap: 12, marginTop: 12 }}>
            <PanelSkeleton lines={4} />
            <PanelSkeleton lines={3} />
          </div>
        </Screen>
      );
    case 'twoColumn':
      return (
        <Screen footer>
          <RowCardsSkeleton count={2} />
          <div style={{ display: 'flex', flexDirection: 'column', gap: 12, marginTop: 12 }}>
            <PanelSkeleton lines={3} />
            <PanelSkeleton lines={4} />
          </div>
        </Screen>
      );
    case 'login':
      return (
        <AppScreen header={header(false, false)} padding={`24px ${app.brand.gutter}px`}>
          <LoadingRegion style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>
            <Shimmer h={180} r={18} />
            <Shimmer w="60%" h={22} r={8} />
            <Shimmer w="85%" h={12} />
            <Shimmer h={50} r={14} style={{ marginTop: 8 }} />
            <Shimmer h={50} r={999} />
          </LoadingRegion>
        </AppScreen>
      );
    default:
      return (
        <Screen>
          <div style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
            <PanelSkeleton lines={3} />
            <PanelSkeleton lines={3} />
          </div>
        </Screen>
      );
  }
}

/**
 * Phone-width loading placeholder for a whole screen: the real logo bar, then shimmer shaped like the
 * screen that is opening (picked from the path, or `kind`).
 */
export function ScreenSkeleton({ kind }: { kind?: SkeletonKind }) {
  const { pathname } = useLocation();
  return <Body kind={kind ?? skeletonKind(pathname)} />;
}
