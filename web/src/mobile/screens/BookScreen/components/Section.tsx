import type { CSSProperties, ReactNode } from 'react';
import { Link } from 'react-router-dom';
import { AppText } from '../../../components';
import { app } from '../../../theme';
import { fadeInUp } from './tokens';

type Props = {
  title?: string;
  /** id for the title (lets inputs reference it with aria-labelledby). */
  titleId?: string;
  /** Right-aligned link-style action ("Gallery", "December", "Edit"). */
  actionLabel?: string;
  actionAriaLabel?: string;
  onAction?: () => void;
  /** Renders the action as a router link instead of a button. */
  actionTo?: string;
  children?: ReactNode;
  /** No top gap (first section under the header). */
  first?: boolean;
  /** Inner 16px padding; false for full-bleed rows. */
  padded?: boolean;
  /** FadeInUp stagger index; null disables the entrance animation. */
  animateIndex?: number | null;
  style?: CSSProperties;
};

const actionStyle: CSSProperties = {
  background: 'none',
  border: 'none',
  padding: 0,
  cursor: 'pointer',
  textDecoration: 'none',
  flexShrink: 0,
};

/** White band separated by 8px of page background — the app's `Section`. */
export function Section({
  title,
  titleId,
  actionLabel,
  actionAriaLabel,
  onAction,
  actionTo,
  children,
  first,
  padded = true,
  animateIndex = 0,
  style,
}: Props) {
  const label = actionLabel ? (
    <AppText as="span" size={13} weight="bold" color="primary">
      {actionLabel}
    </AppText>
  ) : null;
  const action = actionLabel ? (
    actionTo ? (
      <Link to={actionTo} aria-label={actionAriaLabel} className="press" style={actionStyle}>
        {label}
      </Link>
    ) : (
      <button type="button" onClick={onAction} aria-label={actionAriaLabel} className="press" style={actionStyle}>
        {label}
      </button>
    )
  ) : null;

  return (
    <section
      className={animateIndex === null ? undefined : fadeInUp(animateIndex)}
      style={{
        background: app.colors.surface,
        marginTop: first ? 0 : 8,
        padding: padded ? 16 : 0,
        ...style,
      }}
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
          <AppText as="h2" id={titleId} size={16} weight="bold" style={{ flexShrink: 1 }}>
            {title}
          </AppText>
          {action}
        </div>
      ) : null}
      {children}
    </section>
  );
}
