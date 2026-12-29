import { useState, type CSSProperties, type ReactNode } from 'react';

/** One sweep of the shimmer (matches `.shimmer::after` in global.css). */
const SWEEP_MS = 1400;

/** Starts each block part-way through the sweep so every block on the page moves together. */
function useSweepDelay() {
  const [delay] = useState(() => `-${Math.round((typeof performance === 'undefined' ? 0 : performance.now()) % SWEEP_MS)}ms`);
  return delay;
}

export type ShimmerProps = {
  /** Width (px or any CSS length). Default: full width. */
  w?: number | string;
  /** Height (px or any CSS length). */
  h?: number | string;
  /** Corner radius (px). Default 8. */
  r?: number | string;
  /** Round (avatar, icon). Uses `h` (or `w`) for both sides. */
  circle?: boolean;
  /** On a dark or coloured card (the violet reward cards): a see-through white block. */
  onDark?: boolean;
  style?: CSSProperties;
  className?: string;
};

/**
 * A soft pink placeholder block with a white sweep, in the shape of what is loading
 * (a photo, a line of text, a button). Hidden from screen readers — wrap a group in <LoadingRegion>.
 */
export function Shimmer({ w = '100%', h = 14, r = 8, circle, onDark, style, className }: ShimmerProps) {
  const delay = useSweepDelay();
  const side = circle ? (h ?? w) : undefined;
  return (
    <span
      aria-hidden
      className={className ? `shimmer ${className}` : 'shimmer'}
      style={{
        width: side ?? w,
        height: side ?? h,
        borderRadius: circle ? '50%' : r,
        ...(onDark ? { background: 'rgba(255,255,255,.2)' } : null),
        ['--shimmer-delay' as string]: delay,
        ...style,
      }}
    />
  );
}

/** Lines of text: the last one shorter, like a paragraph. */
export function ShimmerLines({
  lines = 2,
  h = 12,
  gap = 8,
  widths,
  align = 'stretch',
  style,
}: {
  lines?: number;
  h?: number;
  gap?: number;
  /** Width of each line (default: full, last one 60%). */
  widths?: (number | string)[];
  align?: 'stretch' | 'center' | 'flex-start';
  style?: CSSProperties;
}) {
  return (
    <span aria-hidden style={{ display: 'flex', flexDirection: 'column', gap, alignItems: align, width: '100%', ...style }}>
      {Array.from({ length: lines }, (_, i) => (
        <Shimmer key={i} h={h} w={widths?.[i] ?? (i === lines - 1 && lines > 1 ? '60%' : '100%')} />
      ))}
    </span>
  );
}

/**
 * Wraps placeholders: tells screen readers "Loading …" once (aria-busy), and keeps the
 * `aria-label="Loading"` the tests and audits wait on.
 */
export function LoadingRegion({ label = 'Loading', children, style, className }: { label?: string; children: ReactNode; style?: CSSProperties; className?: string }) {
  return (
    <div role="status" aria-busy="true" aria-label={label} className={className} style={style}>
      {children}
    </div>
  );
}
