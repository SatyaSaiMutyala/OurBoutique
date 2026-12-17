import type { CSSProperties, ReactNode } from 'react';
import { Link } from 'react-router-dom';
import { brand, colors, gradients, shadows } from '../../../theme/tokens';

type Props = {
  children: ReactNode;
  to?: string;
  onClick?: () => void;
  /** Solid plum pill (e.g. "Pay ₹1,500"); default is the magenta-outline pill. */
  primary?: boolean;
  className?: string;
  style?: CSSProperties;
  'aria-label'?: string;
};

/** Order-row action, redesign v2: plum pill (primary) or magenta-outline pill. */
export function ActionButton({ children, to, onClick, primary, className, style, ...aria }: Props) {
  const css: CSSProperties = {
    display: 'inline-flex',
    alignItems: 'center',
    justifyContent: 'center',
    height: 40,
    padding: '0 20px',
    boxSizing: 'border-box',
    borderRadius: 999,
    border: primary ? 'none' : `1.5px solid ${brand.magenta}`,
    background: primary ? gradients.primaryButton : colors.white,
    boxShadow: primary ? shadows.button : 'none',
    color: primary ? colors.white : brand.plum,
    fontWeight: 600,
    fontSize: 14.5,
    lineHeight: 1.4,
    whiteSpace: 'nowrap',
    cursor: 'pointer',
    textDecoration: 'none',
    ...style,
  };
  const cls = ['press', className].filter(Boolean).join(' ');
  if (to) {
    return (
      <Link to={to} className={cls} style={css} onClick={onClick} {...aria}>
        {children}
      </Link>
    );
  }
  return (
    <button type="button" className={cls} style={css} onClick={onClick} {...aria}>
      {children}
    </button>
  );
}
