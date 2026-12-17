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
  /** Inner 14px padding; false for edge-to-edge rows inside the card. */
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

/** Soft lavender card (1px border, 16px radius) with a serif title and an optional magenta action — booking sections. */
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
    <AppText as="span" size={13.5} weight="bold" color={app.brand.magenta}>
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
        margin: `${first ? 0 : 12}px ${app.brand.gutter}px 0`,
        padding: padded ? 14 : 0,
        borderRadius: 16,
        overflow: padded ? undefined : 'hidden',
        background: app.brand.lavenderCard,
        border: `1px solid ${app.brand.cardBorder}`,
        boxShadow: app.brand.cardShadow,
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
            padding: padded ? 0 : '14px 14px 0',
          }}
        >
          <AppText as="h2" id={titleId} family="serif" size={17.5} weight="bold" color={app.brand.heading} style={{ flexShrink: 1 }}>
            {title}
          </AppText>
          {action}
        </div>
      ) : null}
      {children}
    </section>
  );
}
