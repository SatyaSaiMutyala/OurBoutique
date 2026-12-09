import type { CSSProperties, MouseEventHandler, ReactNode } from 'react';
import { Link } from 'react-router-dom';
import { colors, gradients, shadows } from '../../theme/tokens';
import { Icon, type IconName } from './Icon';

export type ButtonVariant =
  /** Plum gradient — main CTA. */
  | 'primary'
  /** Pink (#F9A1BA) on dark/gradient banners. */
  | 'pink'
  /** Translucent white with plum outline. */
  | 'outline'
  /** Transparent with white outline (on dark banners). */
  | 'ghostLight'
  /** Solid purple — payment CTA. */
  | 'purple';

export type ButtonSize = 'sm' | 'md' | 'lg' | 'xl';

/** Heights used in the design: 44 · 46/52 · 54 · 56. */
const HEIGHT: Record<ButtonSize, number> = { sm: 44, md: 48, lg: 54, xl: 56 };

const VARIANT: Record<ButtonVariant, CSSProperties> = {
  primary: { background: gradients.primaryButton, color: colors.white, boxShadow: shadows.buttonStrong },
  pink: { background: colors.pink400, color: '#3A0B22' },
  outline: { background: 'rgba(255,255,255,0.7)', color: colors.primary, border: `1.5px solid ${colors.primary}` },
  ghostLight: { background: 'transparent', color: colors.white, border: '2px solid rgba(255,255,255,0.92)' },
  purple: { background: colors.purple, color: colors.white, boxShadow: '0 10px 22px rgba(102,40,140,0.3)' },
};

export type ButtonProps = {
  children: ReactNode;
  variant?: ButtonVariant;
  size?: ButtonSize;
  /** Router path → renders a <Link>. */
  to?: string;
  /** External/anchor link → renders an <a>. */
  href?: string;
  onClick?: MouseEventHandler<HTMLElement>;
  type?: 'button' | 'submit';
  disabled?: boolean;
  fullWidth?: boolean;
  /** Icon after the label (design default for CTAs: arrow/chevron). */
  endIcon?: IconName;
  startIcon?: IconName;
  /** Animated light sweep (design class `shine`). */
  shine?: boolean;
  className?: string;
  style?: CSSProperties;
  'aria-label'?: string;
};

/** The design's button: 12px radius, 700 weight, `press` hover/active motion. */
export function Button({
  children,
  variant = 'primary',
  size = 'lg',
  to,
  href,
  onClick,
  type = 'button',
  disabled,
  fullWidth,
  endIcon,
  startIcon,
  shine,
  className,
  style,
  ...aria
}: ButtonProps) {
  const v = VARIANT[variant];
  const iconColor = String(v.color);
  const css: CSSProperties = {
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 10,
    height: HEIGHT[size],
    padding: '0 26px',
    borderRadius: 12,
    border: 'none',
    fontSize: size === 'sm' ? 14 : 16,
    fontWeight: 700,
    letterSpacing: 0.1,
    cursor: disabled ? 'not-allowed' : 'pointer',
    opacity: disabled ? 0.55 : 1,
    width: fullWidth ? '100%' : undefined,
    whiteSpace: 'nowrap',
    textDecoration: 'none',
    ...v,
    ...style,
  };
  const cls = ['press', shine && !disabled ? 'shine' : '', className].filter(Boolean).join(' ');
  const content = (
    <>
      {startIcon && <Icon name={startIcon} size={18} color={iconColor} />}
      {children}
      {endIcon && <Icon name={endIcon} size={20} color={iconColor} strokeWidth={2.2} />}
    </>
  );

  if (to && !disabled) {
    return (
      <Link to={to} className={cls} style={css} onClick={onClick} {...aria}>
        {content}
      </Link>
    );
  }
  if (href && !disabled) {
    return (
      <a href={href} className={cls} style={css} onClick={onClick} {...aria}>
        {content}
      </a>
    );
  }
  return (
    <button type={type} className={cls} style={css} onClick={onClick} disabled={disabled} {...aria}>
      {content}
    </button>
  );
}
