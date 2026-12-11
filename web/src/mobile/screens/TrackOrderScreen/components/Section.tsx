import type { ReactNode } from 'react';
import { AppText } from '../../../components';
import { app } from '../../../theme';
import { fadeUp } from '../tokens';

type Props = {
  title?: string;
  /** Right-aligned link button, e.g. "Details". */
  actionLabel?: string;
  onActionPress?: () => void;
  children?: ReactNode;
  /** No top gap (first section under a header). */
  first?: boolean;
  /** Entrance stagger index (FadeInUp). */
  animateIndex?: number;
};

/** White band separated by 8px of page background — the app's <Section>. */
export function Section({ title, actionLabel, onActionPress, children, first, animateIndex = 0 }: Props) {
  return (
    <section className={fadeUp(animateIndex)} style={{ background: app.colors.surface, marginTop: first ? 0 : 8, padding: 16 }}>
      {title ? (
        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: 12, gap: 12 }}>
          <AppText as="h2" size={16} weight="bold">
            {title}
          </AppText>
          {actionLabel ? (
            <button
              type="button"
              className="press"
              onClick={onActionPress}
              style={{ border: 'none', background: 'none', padding: 0, cursor: 'pointer', fontFamily: app.fonts.sans }}
            >
              <AppText as="span" size={13} weight="bold" color="primary">
                {actionLabel}
              </AppText>
            </button>
          ) : null}
        </div>
      ) : null}
      <div>{children}</div>
    </section>
  );
}
