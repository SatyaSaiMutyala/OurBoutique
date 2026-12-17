import type { CSSProperties, ReactNode } from 'react';
import { brand, colors } from '../../theme/tokens';
import { Icon, type IconName } from './Icon';

export type TagTone = 'pink' | 'violet' | 'success' | 'amber' | 'orange' | 'blue' | 'dark' | 'white';

const TONES: Record<TagTone, { bg: string; fg: string }> = {
  pink: { bg: brand.tagBg, fg: brand.tagText },
  violet: { bg: brand.plum, fg: colors.white },
  success: { bg: colors.successTint, fg: colors.success },
  amber: { bg: colors.amberTint, fg: colors.amberText },
  orange: { bg: colors.amberTint, fg: colors.orange },
  blue: { bg: colors.violetTint, fg: colors.violet },
  dark: { bg: 'rgba(59,10,54,0.75)', fg: colors.white },
  white: { bg: 'rgba(255,255,255,0.92)', fg: brand.plum },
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
        borderRadius: 999,
        background: bg ?? t.bg,
        color,
        fontSize: size === 'sm' ? 11.5 : 13,
        fontWeight: 600,
        whiteSpace: 'nowrap',
        ...style,
      }}
    >
      {icon && <Icon name={icon} size={size === 'sm' ? 12 : 14} color={color} />}
      {children}
    </span>
  );
}
