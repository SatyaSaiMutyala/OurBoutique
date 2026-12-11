import type { ReactNode } from 'react';
import { Icon, type IconName } from '../../../../components/common';
import { app } from '../../../theme';

type Props = {
  children: ReactNode;
  onClick?: () => void;
  icon?: IconName;
  /** outline = brand outline (OrderCard primary action), text = bare link-style, muted = grey text. */
  variant?: 'outline' | 'text' | 'muted';
  ariaLabel?: string;
  type?: 'button' | 'submit';
};

/** Compact app action (12.5–13px bold): "Edit", "Set default", "Remove". */
export function SmallButton({ children, onClick, icon, variant = 'text', ariaLabel, type = 'button' }: Props) {
  const color = variant === 'muted' ? app.colors.textMuted : app.colors.primary;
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
        padding: variant === 'outline' ? '5px 12px' : 0,
        borderRadius: 8,
        border: variant === 'outline' ? `1.5px solid ${app.colors.primary}` : 'none',
        background: variant === 'outline' ? app.colors.surface : 'transparent',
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
