import type { ReactNode } from 'react';
import { AppText } from '../../../components';
import { app } from '../../../theme';
import { fadeInUp } from './tokens';

export type AppSectionProps = {
  title?: string;
  /** Right side of the title row (e.g. "+ Add"). */
  right?: ReactNode;
  children?: ReactNode;
  /** No top gap (first section under a header). */
  first?: boolean;
  /** Inner padding 16 (default); false for full-bleed lists. */
  padded?: boolean;
  /** Entrance stagger index; null disables the animation. */
  animateIndex?: number | null;
};

/** White card band separated by 8px of page background — the app's Section. */
export function AppSection({ title, right, children, first, padded = true, animateIndex = 0 }: AppSectionProps) {
  return (
    <section
      className={animateIndex === null ? undefined : fadeInUp(animateIndex)}
      style={{ background: app.colors.surface, marginTop: first ? 0 : 8, padding: padded ? 16 : 0 }}
    >
      {title ? (
        <div
          style={{
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'space-between',
            gap: 12,
            marginBottom: padded ? 12 : 4,
            padding: padded ? 0 : '14px 16px 0',
          }}
        >
          <AppText as="h2" size={16} weight="bold" style={{ flexShrink: 1 }}>
            {title}
          </AppText>
          {right}
        </div>
      ) : null}
      {children}
    </section>
  );
}
