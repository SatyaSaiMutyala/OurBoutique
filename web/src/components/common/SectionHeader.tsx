import type { ReactNode } from 'react';
import { Box } from '@mui/material';
import { Link } from 'react-router-dom';
import { brand, colors, fonts } from '../../theme/tokens';
import { Icon } from './Icon';

type Props = {
  /** Small spaced caps label above the title, e.g. "SHOP BY STYLE". */
  eyebrow?: string;
  title: ReactNode;
  subtitle?: ReactNode;
  align?: 'left' | 'center';
  /** White text (on dark/gradient bands). */
  light?: boolean;
  /** Right-side link, e.g. "See all 32 boutiques →". */
  action?: { label: string; to: string };
  /** Heading level (default h2). */
  as?: 'h1' | 'h2';
  /** Heading id (for `aria-labelledby`). */
  id?: string;
};

/** Redesign section heading: magenta eyebrow · bold Lora title in plum-heading · optional subtitle and magenta "→" link. */
export function SectionHeader({ eyebrow, title, subtitle, align = 'left', light, action, as = 'h2', id }: Props) {
  const Heading = as;
  const heading = (
    <div className="fu" style={{ textAlign: align, maxWidth: align === 'center' ? 720 : undefined, margin: align === 'center' ? '0 auto' : undefined }}>
      {eyebrow && (
        <span style={{ fontSize: 13, fontWeight: 700, letterSpacing: 2, color: light ? colors.pink400 : brand.magenta }}>
          {eyebrow}
        </span>
      )}
      <Heading
        id={id}
        style={{
          margin: eyebrow ? '8px 0 0 0' : 0,
          fontFamily: fonts.heading,
          fontSize: 'clamp(28px, 2.8vw, 38px)',
          fontWeight: 700,
          letterSpacing: -0.3,
          color: light ? colors.white : brand.heading,
          lineHeight: 1.2,
        }}
      >
        {title}
      </Heading>
      {subtitle && (
        <p
          style={{
            margin: align === 'center' ? '10px auto 0' : '10px 0 0 0',
            maxWidth: 620,
            fontSize: 17,
            lineHeight: 1.6,
            color: light ? colors.pink200 : colors.textBody,
          }}
        >
          {subtitle}
        </p>
      )}
    </div>
  );

  if (!action) return heading;
  return (
    <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-end', flexWrap: 'wrap', gap: 2 }}>
      {heading}
      <Link
        to={action.to}
        className="press"
        style={{ display: 'inline-flex', alignItems: 'center', gap: 6, fontWeight: 700, fontSize: 15.5, color: light ? colors.white : brand.magenta }}
      >
        {action.label.replace(/\s*→\s*$/, '')}
        <Icon name="arrowRight" size={18} color={light ? colors.white : brand.magenta} strokeWidth={2.2} />
      </Link>
    </Box>
  );
}
