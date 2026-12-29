import { ScreenSkeleton } from '../../mobile/components/skeleton/ScreenSkeleton';
import { useIsMobile } from '../../mobile/useIsMobile';
import { PageSkeleton } from './skeleton/PageSkeleton';
import type { SkeletonKind } from './skeleton/skeletonKind';

/**
 * Shown while a page's code or data loads: shimmer shaped like the page that is opening
 * (website layout on desktop, app screen on phones). `kind` picks the shape; default from the path.
 */
export function PageLoader({ kind }: { kind?: SkeletonKind }) {
  return useIsMobile() ? <ScreenSkeleton kind={kind} /> : <PageSkeleton kind={kind} />;
}
