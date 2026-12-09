import { useMemo } from 'react';
import { useWindowDimensions } from 'react-native';
import { buildMetrics, type Metrics } from '../theme/responsive';

/**
 * Screen-size aware helpers. Re-renders on rotation / split-screen / foldables.
 *
 *   const { s, fs, isTablet, select } = useResponsive();
 *   const columns = select({ phone: 4, tablet: 6, largeTablet: 8 });
 */
export function useResponsive(): Metrics {
  const { width, height } = useWindowDimensions();
  return useMemo(() => buildMetrics(width, height), [width, height]);
}
