import type { ReactNode } from 'react';
import { colors, fonts } from '../../../theme/tokens';

type Props = {
  eyebrow: string;
  title: ReactNode;
  subtitle?: ReactNode;
  align?: 'left' | 'center';
  /** White text on the plum gradient bands. */
  light?: boolean;
  /** For aria-labelledby on the parent section. */
  id?: string;
};

/**
 * The design's section heading, 1:1: eyebrow 13px/2px spacing · Lora clamp(…, 3.4vw, 44px) ·
 * 17px subtitle (max 620px, #4A3A4F).
 */
export function SectionTitle({ eyebrow, title, subtitle, align = 'center', light, id }: Props) {
  return (
    <div className="fu" style={{ textAlign: align }}>
      <span style={{ fontSize: 13, fontWeight: 700, letterSpacing: 2, color: light ? colors.pink400 : colors.accent }}>
        {eyebrow}
      </span>
      <h2
        id={id}
        style={{
          margin: '8px 0 0 0',
          fontFamily: fonts.heading,
          fontSize: 'clamp(26px, 3.4vw, 44px)',
          fontWeight: 600,
          color: light ? colors.white : colors.text,
          lineHeight: 1.15,
        }}
      >
        {title}
      </h2>
      {subtitle && (
        <p
          style={{
            margin: align === 'center' ? '10px auto 0 auto' : '10px auto 0 0',
            maxWidth: 620,
            fontSize: 17,
            lineHeight: 1.6,
            color: light ? 'rgba(255,255,255,0.85)' : colors.textBody,
          }}
        >
          {subtitle}
        </p>
      )}
    </div>
  );
}
