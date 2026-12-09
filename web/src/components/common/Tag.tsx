import type { CSSProperties, ReactNode } from 'react';
import { colors } from '../../theme/tokens';
import { Icon, type IconName } from './Icon';

export type TagTone = 'pink' | 'violet' | 'success' | 'amber' | 'orange' | 'blue' | 'dark' | 'white';

const TONES: Record<TagTone, { bg: string; fg: string }> = {
  pink: { bg: colors.tintPink, fg: colors.primary },
  violet: { bg: colors.violet, fg: colors.white },
  success: { bg: colors.successTint, fg: colors.success },
  amber: { bg: colors.amberTint, fg: colors.amberText },
  orange: { bg: '#FDEBD6', fg: colors.orange },
  blue: { bg: '#DDEBFB', fg: '#2563A8' },
  dark: { bg: 'rgba(43,22,48,0.75)', fg: colors.white },
  white: { bg: 'rgba(255,255,255,0.92)', fg: colors.primary },
};

type Props = {
  children: ReactNode;
  tone?: TagTone;
  icon?: IconName;
  /** Override colours (design one-offs). */
  bg?: string;
  fg?: string;
  size?: 'sm' | 'md';
  style?: CSSProperties;
};

/** Small rounded pill: "Fastrack", "Maggam", "Out for delivery" … */
export function Tag({ children, tone = 'pink', icon, bg, fg, size = 'sm', style }: Props) {
  const t = TONES[tone];
  const color = fg ?? t.fg;
  return (
    <span
      style={{
        display: 'inline-flex',
        alignItems: 'center',
        gap: 4,
        padding: size === 'sm' ? '4px 9px' : '6px 12px',
        borderRadius: 20,
        background: bg ?? t.bg,
        color,
        fontSize: size === 'sm' ? 11.5 : 13,
        fontWeight: 700,
        whiteSpace: 'nowrap',
        ...style,
      }}
    >
      {icon && <Icon name={icon} size={size === 'sm' ? 12 : 14} color={color} />}
      {children}
    </span>
  );
}
