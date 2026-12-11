import type { CSSProperties, ReactNode } from 'react';
import { Link } from 'react-router-dom';
import { Icon, type IconName } from '../../components/common';
import { app } from '../theme';

export type AppButtonVariant = 'primary' | 'outline' | 'soft' | 'ghost' | 'white';
export type AppButtonSize = 'lg' | 'md' | 'sm';

const HEIGHT: Record<AppButtonSize, number> = { lg: 52, md: 44, sm: 34 };
const FONT: Record<AppButtonSize, number> = { lg: 17, md: 15, sm: 13 };
const RADIUS: Record<AppButtonSize, number> = { lg: 12, md: 10, sm: 8 };

const SURFACE: Record<AppButtonVariant, CSSProperties> = {
  primary: { background: app.gradients.button, color: app.colors.white, boxShadow: app.shadows.button },
  outline: { background: app.colors.surface, color: app.colors.primary, border: `1.5px solid ${app.colors.primary}` },
  soft: { background: app.colors.tintPink, color: app.colors.primary },
  ghost: { background: 'transparent', color: app.colors.primary },
  white: { background: app.colors.white, color: app.colors.primary },
};

export type AppButtonProps = {
  children: ReactNode;
  onClick?: () => void;
  /** Router path → renders a link. */
  to?: string;
  variant?: AppButtonVariant;
  size?: AppButtonSize;
  iconLeft?: IconName;
  iconRight?: IconName;
  leading?: ReactNode;
  disabled?: boolean;
  /** Stretch to the container (default true, like the app). */
  fullWidth?: boolean;
  /** Light sweep on primary buttons (default true). */
  shine?: boolean;
  type?: 'button' | 'submit';
  ariaLabel?: string;
  style?: CSSProperties;
};

/** The app's button: 52 / 44 / 34 high, gradient primary with shine. */
export function AppButton({
  children,
  onClick,
  to,
  variant = 'primary',
  size = 'lg',
  iconLeft,
  iconRight,
  leading,
  disabled,
  fullWidth = true,
  shine = true,
  type = 'button',
  ariaLabel,
  style,
}: AppButtonProps) {
  const fg = SURFACE[variant].color as string;
  const css: CSSProperties = {
    display: fullWidth ? 'flex' : 'inline-flex',
    width: fullWidth ? '100%' : undefined,
    alignItems: 'center',
    justifyContent: 'center',
    gap: 10,
    height: HEIGHT[size],
    borderRadius: RADIUS[size],
    padding: `0 ${size === 'sm' ? 12 : 16}px`,
    border: 'none',
    fontFamily: app.fonts.sans,
    fontSize: FONT[size],
    fontWeight: 700,
    letterSpacing: 0.1,
    whiteSpace: 'nowrap',
    cursor: disabled ? 'default' : 'pointer',
    opacity: disabled ? 0.5 : 1,
    textDecoration: 'none',
    boxSizing: 'border-box',
    WebkitTapHighlightColor: 'transparent',
    ...SURFACE[variant],
    ...style,
  };
  const className = `press${variant === 'primary' && shine && !disabled ? ' shine' : ''}`;
  const content = (
    <>
      {leading}
      {iconLeft && <Icon name={iconLeft} size={FONT[size] + 3} color={fg} strokeWidth={2.2} />}
      <span style={{ overflow: 'hidden', textOverflow: 'ellipsis' }}>{children}</span>
      {iconRight && <Icon name={iconRight} size={FONT[size] + 3} color={fg} strokeWidth={2.2} />}
    </>
  );
  if (to && !disabled) {
    return (
      <Link to={to} className={className} style={css} aria-label={ariaLabel} onClick={onClick}>
        {content}
      </Link>
    );
  }
  return (
    <button type={type} className={className} style={css} onClick={onClick} disabled={disabled} aria-label={ariaLabel}>
      {content}
    </button>
  );
}
