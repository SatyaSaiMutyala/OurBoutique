import type { CSSProperties, ReactNode } from 'react';
import { Link } from 'react-router-dom';
import { Icon, type IconName } from '../../../components/common';
import { app } from '../../theme';

export type PillButtonProps = {
  children: ReactNode;
  to?: string;
  onClick?: () => void;
  /** solid = plum pill (Book Tailor, Book Now) · outline = magenta outline (Explore Store). */
  variant?: 'solid' | 'outline';
  size?: 'sm' | 'md' | 'lg';
  /** Trailing icon (default arrow →). Pass null for none. */
  icon?: IconName | null;
  /** Arrow inside a ring (hero "Book Tailor ⊙→"). */
  ringIcon?: boolean;
  fullWidth?: boolean;
  disabled?: boolean;
  type?: 'button' | 'submit';
  ariaLabel?: string;
  style?: CSSProperties;
  /** Light sweep on solid pills (design "shine"). */
  shine?: boolean;
};

const H = { sm: 34, md: 42, lg: 50 } as const;
const F = { sm: 13.5, md: 15.5, lg: 17 } as const;

/** Rounded pill CTA of the redesign. */
export function PillButton({
  children,
  to,
  onClick,
  variant = 'solid',
  size = 'md',
  icon = 'arrowRight',
  ringIcon,
  fullWidth,
  disabled,
  type = 'button',
  ariaLabel,
  style,
  shine,
}: PillButtonProps) {
  const solid = variant === 'solid';
  const fg = solid ? '#fff' : app.brand.plum;
  const css: CSSProperties = {
    display: fullWidth ? 'flex' : 'inline-flex',
    width: fullWidth ? '100%' : undefined,
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
    height: H[size],
    padding: `0 ${size === 'sm' ? 14 : 20}px`,
    borderRadius: 999,
    boxSizing: 'border-box',
    border: solid ? 'none' : `1.5px solid ${app.brand.magenta}`,
    background: solid ? app.gradients.button : '#fff',
    boxShadow: solid ? app.shadows.button : 'none',
    color: fg,
    fontFamily: app.fonts.sans,
    fontWeight: solid ? 600 : 600,
    fontSize: F[size],
    whiteSpace: 'nowrap',
    textDecoration: 'none',
    cursor: disabled ? 'default' : 'pointer',
    opacity: disabled ? 0.5 : 1,
    WebkitTapHighlightColor: 'transparent',
    ...style,
  };
  const trailing = icon ? (
    ringIcon ? (
      <span style={{ display: 'inline-flex', borderRadius: 999, border: `1.5px solid ${fg}`, padding: 2 }}>
        <Icon name={icon} size={F[size]} color={fg} strokeWidth={2.2} />
      </span>
    ) : (
      <Icon name={icon} size={F[size] + 3} color={fg} strokeWidth={2.2} />
    )
  ) : null;
  const className = `press${shine && solid && !disabled ? ' shine' : ''}`;
  const content = (
    <>
      <span>{children}</span>
      {trailing}
    </>
  );
  if (to && !disabled)
    return (
      <Link to={to} className={className} style={css} aria-label={ariaLabel} onClick={onClick}>
        {content}
      </Link>
    );
  return (
    <button type={type} className={className} style={css} onClick={onClick} disabled={disabled} aria-label={ariaLabel}>
      {content}
    </button>
  );
}
