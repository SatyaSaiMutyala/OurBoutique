import type { ReactNode } from 'react';
import { app } from '../../../theme';
import { brandCard, fadeInUp, serifTitle } from './tokens';

export type AppSectionProps = {
  title?: string;
  /** Right side of the title row (e.g. "+ Add"). */
  right?: ReactNode;
  children?: ReactNode;
  /** Smaller top gap (first section under the header). */
  first?: boolean;
  /** Inner padding 14 (default); false for full-bleed lists inside the card. */
  padded?: boolean;
  /** Wrap the content in a soft bordered card (default true). */
  card?: boolean;
  /** Entrance stagger index; null disables the animation. */
  animateIndex?: number | null;
  ariaLabel?: string;
};

/** Page section of the redesign: serif title, then a soft bordered white card within the side gutter. */
export function AppSection({ title, right, children, first, padded = true, card = true, animateIndex = 0, ariaLabel }: AppSectionProps) {
  return (
    <section
      aria-label={ariaLabel}
      className={animateIndex === null ? undefined : fadeInUp(animateIndex)}
      style={{ margin: `${first ? 6 : 20}px ${app.brand.gutter}px 0` }}
    >
      {title ? (
        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: 12, marginBottom: 10 }}>
          <h2 style={{ ...serifTitle(18.5), flexShrink: 1 }}>{title}</h2>
          {right}
        </div>
      ) : null}
      {card ? <div style={{ ...brandCard, overflow: 'hidden', padding: padded ? 14 : 0 }}>{children}</div> : children}
    </section>
  );
}
