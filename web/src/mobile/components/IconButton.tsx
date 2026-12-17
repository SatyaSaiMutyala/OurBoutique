import type { CSSProperties } from 'react';
import { Link } from 'react-router-dom';
import { Icon, type IconName } from '../../components/common';
import { app, appColor } from '../theme';

export type IconButtonVariant = 'glass' | 'plain' | 'tint' | 'white' | 'outline';

const BG: Record<IconButtonVariant, string> = {
  glass: app.colors.overlayLight,
  plain: 'transparent',
  tint: app.colors.tintPink,
  white: app.colors.white,
  outline: app.colors.white,
};

export type IconButtonProps = {
  icon: IconName;
  /** Accessible name (required: icon-only). */
  label: string;
  onClick?: () => void;
  to?: string;
  href?: string;
  variant?: IconButtonVariant;
  size?: number;
  iconSize?: number;
  color?: string;
  strokeWidth?: number;
  /** Yellow pulsing notification dot. */
  dot?: boolean;
  /** Toggle buttons (e.g. Save): sets aria-pressed. */
  pressed?: boolean;
  /** Icon fill (e.g. a filled heart when saved). */
  fill?: string;
};

/** Round icon-only button (header actions, back, call / chat) — mirrors the app's IconButton. */
export function IconButton({
  icon,
  label,
  onClick,
  to,
  href,
  variant = 'glass',
  size = 38,
  iconSize = 20,
  color,
  strokeWidth = 2,
  dot,
  pressed,
  fill,
}: IconButtonProps) {
  const fg = appColor(color) ?? (variant === 'glass' || variant === 'plain' ? app.colors.white : app.colors.primary);
  const css: CSSProperties = {
    position: 'relative',
    width: size,
    height: size,
    flex: `0 0 ${size}px`,
    borderRadius: '50%',
    display: 'inline-flex',
    alignItems: 'center',
    justifyContent: 'center',
    background: BG[variant],
    border: variant === 'outline' ? `1.5px solid ${app.colors.border}` : 'none',
    padding: 0,
    cursor: 'pointer',
    WebkitTapHighlightColor: 'transparent',
  };
  const inner = (
    <>
      <Icon name={icon} size={iconSize} color={fg} strokeWidth={strokeWidth} fill={fill} />
      {dot && (
        <span
          className="pulse"
          style={{
            position: 'absolute',
            top: size * 0.2,
            right: size * 0.22,
            width: 8,
            height: 8,
            borderRadius: 4,
            background: app.colors.highlight,
            border: `1.5px solid ${app.colors.primaryDark}`,
          }}
        />
      )}
    </>
  );
  if (to) return <Link to={to} aria-label={label} className="press" style={css}>{inner}</Link>;
  if (href) return <a href={href} aria-label={label} className="press" style={css}>{inner}</a>;
  return (
    <button type="button" aria-label={label} aria-pressed={pressed} className="press" style={css} onClick={onClick}>
      {inner}
    </button>
  );
}
