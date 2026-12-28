import type { ComponentType } from 'react';
import { useIsMobile } from '../mobile/useIsMobile';
import { useConfigVersion } from '../services/config/liveConfig';

export type AdaptiveProps = {
  /** Website page (≥ 900px). */
  desktop: ComponentType;
  /** Customer-app screen (< 900px). */
  mobile: ComponentType;
};

/**
 * Renders the website page on desktop and the mobile-app screen on phones (both lazy chunks).
 * New settings or services from the admin re-render the open page (it keeps its state).
 */
export function Adaptive({ desktop: Desktop, mobile: Mobile }: AdaptiveProps) {
  useConfigVersion();
  return useIsMobile() ? <Mobile /> : <Desktop />;
}
