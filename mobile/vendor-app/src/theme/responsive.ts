import { PixelRatio } from 'react-native';

/** All design files were drawn on a 390pt wide iPhone frame. */
export const DESIGN_WIDTH = 390;

export const BREAKPOINTS = {
  tablet: 600,
  largeTablet: 900,
} as const;

export type Breakpoint = 'phone' | 'tablet' | 'largeTablet';

/** Max readable width of the content column per breakpoint (full width on phones). */
const CONTENT_MAX_WIDTH: Record<Breakpoint, number> = {
  phone: Number.POSITIVE_INFINITY,
  tablet: 720,
  largeTablet: 1040,
};

const clamp = (v: number, min: number, max: number) => Math.min(Math.max(v, min), max);

export type ResponsiveValue<T> = T | Partial<Record<Breakpoint, T>>;

export type Metrics = {
  width: number;
  height: number;
  breakpoint: Breakpoint;
  isPhone: boolean;
  isTablet: boolean;
  isLandscape: boolean;
  /** Width of the centred content column. */
  contentWidth: number;
  /** Scale a design size (spacing, radius, icon, image). */
  s: (size: number) => number;
  /** Scale a design font size. */
  fs: (size: number) => number;
  /** Pick a value per breakpoint, falling back to the next smaller one. */
  select: <T>(value: ResponsiveValue<T>) => T;
};

export function getBreakpoint(width: number): Breakpoint {
  if (width >= BREAKPOINTS.largeTablet) return 'largeTablet';
  if (width >= BREAKPOINTS.tablet) return 'tablet';
  return 'phone';
}

function isBreakpointMap<T>(value: ResponsiveValue<T>): value is Partial<Record<Breakpoint, T>> {
  return (
    typeof value === 'object' &&
    value !== null &&
    !Array.isArray(value) &&
    ('phone' in value || 'tablet' in value || 'largeTablet' in value)
  );
}

export function buildMetrics(width: number, height: number): Metrics {
  const breakpoint = getBreakpoint(width);
  const shortSide = Math.min(width, height);

  // Moderate scaling: small phones shrink a little, tablets grow a little.
  // Tablets get *more columns*, not giant components.
  const ratio = clamp(shortSide / DESIGN_WIDTH, 0.85, 1.4);
  const factor = 1 + (ratio - 1) * 0.5;
  const fontFactor = 1 + (ratio - 1) * 0.4;

  const s = (size: number) => PixelRatio.roundToNearestPixel(size * factor);
  const fs = (size: number) => PixelRatio.roundToNearestPixel(size * fontFactor);

  const select = <T,>(value: ResponsiveValue<T>): T => {
    if (!isBreakpointMap(value)) return value as T;
    if (breakpoint === 'largeTablet') return (value.largeTablet ?? value.tablet ?? value.phone) as T;
    if (breakpoint === 'tablet') return (value.tablet ?? value.phone) as T;
    return value.phone as T;
  };

  return {
    width,
    height,
    breakpoint,
    isPhone: breakpoint === 'phone',
    isTablet: breakpoint !== 'phone',
    isLandscape: width > height,
    contentWidth: Math.min(width, CONTENT_MAX_WIDTH[breakpoint]),
    s,
    fs,
    select,
  };
}
