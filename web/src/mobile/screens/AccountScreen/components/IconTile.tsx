import type { CSSProperties } from 'react';
import { Icon, type IconName } from '../../../../components/common';
import { app, appColor } from '../../../theme';

export type IconTileProps = {
  icon: IconName;
  /** Design size in px (square). */
  size?: number;
  radius?: number;
  iconSize?: number;
  /** App colour token or CSS colour (default: soft pink tile of the redesign). */
  tint?: string;
  /** Default: brand plum. */
  iconColor?: string;
  strokeWidth?: number;
  style?: CSSProperties;
};

/** Rounded tinted square holding a plum stroke icon. */
export function IconTile({ icon, size = 50, radius = 14, iconSize, tint, iconColor, strokeWidth = 1.9, style }: IconTileProps) {
  return (
    <span
      aria-hidden
      style={{
        width: size,
        height: size,
        flex: `0 0 ${size}px`,
        borderRadius: radius,
        background: appColor(tint) ?? app.brand.chipTile,
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        ...style,
      }}
    >
      <Icon name={icon} size={iconSize ?? Math.round(size * 0.48)} color={appColor(iconColor) ?? app.brand.plum} strokeWidth={strokeWidth} />
    </span>
  );
}
