import { useId, type CSSProperties, type ReactNode } from 'react';
import { Link } from 'react-router-dom';
import { app } from '../../../theme';
import { AppText } from '../../../components';
import { fadeInUp } from './anim';

export type SectionProps = {
  title?: string;
  /** Right-aligned link ("See all"). */
  actionLabel?: string;
  actionTo?: string;
  children?: ReactNode;
  /** No top gap (first section under a header). */
  first?: boolean;
  /** Entrance stagger index; null disables the animation. */
  animateIndex?: number | null;
  /** Section element id (anchor target). */
  id?: string;
  style?: CSSProperties;
};

/** The app's Section: white band separated by 8px of page background, 16px padding, title row. */
export function Section({ title, actionLabel, actionTo, children, first, animateIndex = 0, id: sectionId, style }: SectionProps) {
  const id = useId();
  return (
    <section
      id={sectionId}
      aria-labelledby={title ? id : undefined}
      className={fadeInUp(animateIndex)}
      style={{ background: app.colors.surface, marginTop: first ? 0 : 8, padding: 16, ...style }}
    >
      {title ? (
        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: 12, gap: 12 }}>
          <AppText as="h2" id={id} size={16} weight="bold" style={{ flexShrink: 1 }}>
            {title}
          </AppText>
          {actionLabel && actionTo ? (
            <Link
              to={actionTo}
              className="press"
              style={{ fontFamily: app.fonts.sans, fontSize: 13, fontWeight: 700, color: app.colors.primary, textDecoration: 'none' }}
            >
              {actionLabel}
            </Link>
          ) : null}
        </div>
      ) : null}
      <div>{children}</div>
    </section>
  );
}
