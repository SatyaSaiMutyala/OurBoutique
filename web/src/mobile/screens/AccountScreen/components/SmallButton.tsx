import type { ReactNode } from 'react';
import { Icon, type IconName } from '../../../../components/common';
import { app } from '../../../theme';

type Props = {
  children: ReactNode;
  onClick?: () => void;
  icon?: IconName;
  /** outline = magenta outline pill, text = bare plum link-style, muted = grey text. */
  variant?: 'outline' | 'text' | 'muted';
  ariaLabel?: string;
  type?: 'button' | 'submit';
};

/** Compact action (13px bold): "Edit", "Set default", "Remove". */
export function SmallButton({ children, onClick, icon, variant = 'text', ariaLabel, type = 'button' }: Props) {
  const color = variant === 'muted' ? app.brand.textMuted : variant === 'outline' ? app.brand.plum : app.brand.magenta;
  return (
    <button
      type={type}
      onClick={onClick}
      aria-label={ariaLabel}
      className="press"
      style={{
        display: 'inline-flex',
        alignItems: 'center',
        gap: 5,
        flexShrink: 0,
        padding: variant === 'outline' ? '5px 13px' : 0,
        borderRadius: 999,
        border: variant === 'outline' ? `1.5px solid ${app.brand.magenta}` : 'none',
        background: variant === 'outline' ? '#fff' : 'transparent',
        fontFamily: app.fonts.sans,
        fontSize: 13,
        fontWeight: 700,
        color,
        cursor: 'pointer',
        WebkitTapHighlightColor: 'transparent',
      }}
    >
      {icon && <Icon name={icon} size={14} color={color} strokeWidth={2.2} />}
      {children}
    </button>
  );
}
