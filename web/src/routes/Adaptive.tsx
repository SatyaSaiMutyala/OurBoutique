import type { ComponentType } from 'react';
import { useIsMobile } from '../mobile/useIsMobile';

export type AdaptiveProps = {
  /** Website page (≥ 900px). */
  desktop: ComponentType;
  /** Customer-app screen (< 900px). */
  mobile: ComponentType;
};

/** Renders the website page on desktop and the mobile-app screen on phones (both lazy chunks). */
export function Adaptive({ desktop: Desktop, mobile: Mobile }: AdaptiveProps) {
  return useIsMobile() ? <Mobile /> : <Desktop />;
}
