import type { ReactNode } from 'react';
import { Icon } from '../../../../components/common';
import { AppText } from '../../../components';
import { app } from '../../../theme';
import { brandCard, fadeUp } from '../ui';

type Props = {
  title?: string;
  /** Magenta "Label →" button on the right of the title. */
  actionLabel?: string;
  onActionPress?: () => void;
  children?: ReactNode;
  /** Entrance stagger index (fade-up). */
  animateIndex?: number;
};

/** Soft bordered card with a serif title and an optional magenta action (redesign section). */
export function Section({ title, actionLabel, onActionPress, children, animateIndex = 0 }: Props) {
  return (
    <section className={fadeUp(animateIndex)} style={brandCard({ marginTop: 14, padding: 16 })}>
      {title ? (
        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: 12, gap: 12 }}>
          <AppText as="h2" family="serif" size={19} weight="bold" color={app.brand.heading} letterSpacing={-0.2}>
            {title}
          </AppText>
          {actionLabel ? (
            <button
              type="button"
              className="press"
              onClick={onActionPress}
              style={{
                border: 'none',
                background: 'none',
                padding: 0,
                cursor: 'pointer',
                display: 'inline-flex',
                alignItems: 'center',
                gap: 4,
                fontFamily: app.fonts.sans,
                fontSize: 13.5,
                fontWeight: 600,
                color: app.brand.magenta,
                whiteSpace: 'nowrap',
              }}
            >
              {actionLabel}
              <Icon name="arrowRight" size={15} color={app.brand.magenta} strokeWidth={2.2} />
            </button>
          ) : null}
        </div>
      ) : null}
      <div>{children}</div>
    </section>
  );
}
