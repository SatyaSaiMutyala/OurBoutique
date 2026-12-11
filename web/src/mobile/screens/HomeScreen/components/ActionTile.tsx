import type { CSSProperties } from 'react';
import { Link } from 'react-router-dom';
import { Icon, type IconName } from '../../../../components/common';
import { AppText } from '../../../components';
import { app } from '../../../theme';

export type ActionTileProps = {
  label: string;
  to: string;
  onClick?: () => void;
  icon?: IconName;
  image?: string;
  tileSize?: number;
  tileRadius?: number;
  tint?: string;
  iconColor?: string;
  badge?: string | number;
  labelSize?: number;
  /** Gap between tile and caption (app default 7). */
  gap?: number;
  className?: string;
  style?: CSSProperties;
};

/** The app's ActionTile: rounded IconTile (icon or photo, optional badge) + caption underneath. */
export function ActionTile({
  label,
  to,
  onClick,
  icon,
  image,
  tileSize = 50,
  tileRadius = 16,
  tint = app.colors.tintPink,
  iconColor = app.colors.primary,
  badge,
  labelSize = 12,
  gap = 7,
  className,
  style,
}: ActionTileProps) {
  return (
    <Link
      to={to}
      onClick={onClick}
      aria-label={label.replace(/\n/g, ' ')}
      className={`press${className ? ` ${className}` : ''}`}
      style={{
        display: 'flex',
        flexDirection: 'column',
        alignItems: 'center',
        gap,
        textDecoration: 'none',
        WebkitTapHighlightColor: 'transparent',
        ...style,
      }}
    >
      <span
        style={{
          position: 'relative',
          width: tileSize,
          height: tileSize,
          borderRadius: tileRadius,
          background: tint,
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          flexShrink: 0,
        }}
      >
        {image ? (
          <img
            src={image}
            alt=""
            style={{ width: tileSize, height: tileSize, borderRadius: tileRadius, objectFit: 'cover', display: 'block' }}
          />
        ) : icon ? (
          <Icon name={icon} size={Math.round(tileSize * 0.48)} color={iconColor} strokeWidth={1.9} />
        ) : null}
        {badge !== undefined && (
          <span
            aria-hidden
            style={{
              position: 'absolute',
              top: -6,
              right: -8,
              background: app.colors.accent,
              borderRadius: 8,
              padding: '1px 6px',
              fontFamily: app.fonts.sans,
              fontSize: 9.5,
              fontWeight: 700,
              color: app.colors.white,
              lineHeight: 1.3,
            }}
          >
            {badge}
          </span>
        )}
      </span>
      <AppText
        as="span"
        size={labelSize}
        weight="semibold"
        align="center"
        lineHeight={labelSize * 1.2}
        style={{ whiteSpace: 'pre-line' }}
      >
        {label}
      </AppText>
    </Link>
  );
}
