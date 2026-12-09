import type { CSSProperties } from 'react';
import { colors, type ColorToken } from '../../theme/tokens';
import { iconPaths, type IconName } from './iconPaths';

export type { IconName };

export type IconProps = {
  name: IconName;
  /** px */
  size?: number;
  /** Token name or any CSS colour. */
  color?: ColorToken | (string & {});
  /** Fill colour; defaults to none (outline icon). */
  fill?: ColorToken | (string & {});
  strokeWidth?: number;
  className?: string;
  style?: CSSProperties;
  /** Accessible label; when omitted the icon is decorative (aria-hidden). */
  title?: string;
};

const resolve = (c?: string) => (c ? ((colors as Record<string, string>)[c] ?? c) : undefined);

/** Stroke icon — same markup as the design's inline SVGs. */
export function Icon({
  name,
  size = 20,
  color = 'primary',
  fill,
  strokeWidth = 2,
  className,
  style,
  title,
}: IconProps) {
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 24 24"
      fill={resolve(fill) ?? 'none'}
      stroke={resolve(color)}
      strokeWidth={strokeWidth}
      strokeLinecap="round"
      strokeLinejoin="round"
      className={className}
      style={{ flexShrink: 0, display: 'block', ...style }}
      role={title ? 'img' : undefined}
      aria-label={title}
      aria-hidden={title ? undefined : true}
    >
      <path d={iconPaths[name]} />
    </svg>
  );
}
