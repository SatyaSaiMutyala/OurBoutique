import type { ReactNode } from 'react';
import { Box } from '@mui/material';
import { Link } from 'react-router-dom';
import { colors, fonts } from '../../theme/tokens';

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
};

/** Design section heading: pink eyebrow · Lora clamp(30–44px) title · optional subtitle and link. */
export function SectionHeader({ eyebrow, title, subtitle, align = 'left', light, action, as = 'h2' }: Props) {
  const Heading = as;
  const heading = (
    <div className="fu" style={{ textAlign: align, maxWidth: align === 'center' ? 720 : undefined, margin: align === 'center' ? '0 auto' : undefined }}>
      {eyebrow && (
        <span style={{ fontSize: 13, fontWeight: 700, letterSpacing: 2, color: light ? colors.pink400 : colors.accent }}>
          {eyebrow}
        </span>
      )}
      <Heading
        style={{
          margin: eyebrow ? '8px 0 0 0' : 0,
          fontFamily: fonts.heading,
          fontSize: 'clamp(30px, 3.4vw, 44px)',
          fontWeight: 600,
          color: light ? colors.white : colors.text,
          lineHeight: 1.15,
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
      <Link to={action.to} style={{ fontWeight: 700, fontSize: 15, color: light ? colors.white : undefined }}>
        {action.label}
      </Link>
    </Box>
  );
}
