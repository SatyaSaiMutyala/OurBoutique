import type { ReactNode } from 'react';
import { Icon, type IconName } from '../../../components/common';
import { brand, colors, fonts } from '../../../theme/tokens';

export type EmptyStateProps = {
  icon?: IconName;
  title: string;
  /** Heading level (h1 for whole-page not-found states). */
  as?: 'h1' | 'h2';
  text?: ReactNode;
  children?: ReactNode;
  role?: 'status';
};

/** Centered icon disc · serif title · muted line · actions. */
export function EmptyState({ icon = 'hanger', title, as = 'h2', text, children, role }: EmptyStateProps) {
  const H = as;
  return (
    <div
      role={role}
      className="fu"
      style={{
        display: 'flex',
        flexDirection: 'column',
        alignItems: 'center',
        gap: 12,
        textAlign: 'center',
        padding: '48px 24px',
        borderRadius: 24,
        background: brand.lavenderCard,
        border: `1px solid ${brand.cardBorder}`,
      }}
    >
      <span style={{ width: 76, height: 76, borderRadius: 38, background: brand.chipTile, display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
        <Icon name={icon} size={34} color={brand.plum} strokeWidth={1.8} />
      </span>
      <H style={{ margin: 0, fontFamily: fonts.heading, fontSize: as === 'h1' ? 30 : 24, fontWeight: 700, color: brand.heading }}>{title}</H>
      {text && <p style={{ margin: 0, fontSize: 16, color: colors.textMuted, maxWidth: 460, lineHeight: 1.55 }}>{text}</p>}
      {children && <div style={{ display: 'flex', flexWrap: 'wrap', justifyContent: 'center', alignItems: 'center', gap: 12, marginTop: 8 }}>{children}</div>}
    </div>
  );
}
