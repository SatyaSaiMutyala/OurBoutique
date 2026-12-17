import type { CSSProperties, MouseEventHandler, ReactNode } from 'react';
import { Link } from 'react-router-dom';
import { brand, colors, gradients, shadows } from '../../theme/tokens';
import { Icon, type IconName } from './Icon';

export type ButtonVariant =
  /** Solid plum pill — main CTA (PillButton solid). */
  | 'primary'
  /** Soft pink pill (nav-pill tint) — on dark/gradient banners. */
  | 'pink'
  /** White pill with magenta outline (PillButton outline, "Explore Store"). */
  | 'outline'
  /** Transparent pill with white outline (on dark banners). */
  | 'ghostLight'
  /** Payment CTA — same solid plum pill. */
  | 'purple';

export type ButtonSize = 'sm' | 'md' | 'lg' | 'xl';

/** Pill heights (desktop scale of PillButton sm/md/lg). */
const HEIGHT: Record<ButtonSize, number> = { sm: 42, md: 46, lg: 52, xl: 56 };

const VARIANT: Record<ButtonVariant, CSSProperties> = {
  primary: { background: gradients.primaryButton, color: colors.white, boxShadow: shadows.button },
  pink: { background: brand.navPill, color: brand.plum },
  outline: { background: colors.white, color: brand.plum, border: `1.5px solid ${brand.magenta}` },
  ghostLight: { background: 'transparent', color: colors.white, border: '1.5px solid rgba(255,255,255,0.92)' },
  purple: { background: gradients.primaryButton, color: colors.white, boxShadow: shadows.buttonStrong },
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

/** The redesign's pill button (same look as the brand kit's PillButton): 999px radius, 600 weight, `press` motion. */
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
    padding: size === 'sm' ? '0 20px' : '0 28px',
    borderRadius: 999,
    border: 'none',
    fontSize: size === 'sm' ? 14 : 16,
    fontWeight: 600,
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
