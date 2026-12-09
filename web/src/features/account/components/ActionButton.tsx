import type { CSSProperties, ReactNode } from 'react';
import { Link } from 'react-router-dom';
import { colors, gradients } from '../../../theme/tokens';

type Props = {
  children: ReactNode;
  to?: string;
  onClick?: () => void;
  /** Plum gradient (e.g. "Pay ₹1,500"); default is the design's outlined row action. */
  primary?: boolean;
  className?: string;
  style?: CSSProperties;
  'aria-label'?: string;
};

/** Order-row action from the design: 9px 18px · 10px radius · 1.5px plum border · 14px bold. */
export function ActionButton({ children, to, onClick, primary, className, style, ...aria }: Props) {
  const css: CSSProperties = {
    display: 'inline-flex',
    alignItems: 'center',
    justifyContent: 'center',
    padding: '9px 18px',
    borderRadius: 10,
    border: `1.5px solid ${primary ? colors.primaryDeep : colors.primary}`,
    background: primary ? gradients.primaryButton : 'transparent',
    color: primary ? colors.white : colors.primary,
    fontWeight: 700,
    fontSize: 14,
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
