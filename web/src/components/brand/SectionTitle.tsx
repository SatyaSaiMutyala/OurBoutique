import type { ReactNode } from 'react';
import { Link } from 'react-router-dom';
import { brand, fonts } from '../../theme/tokens';
import { Icon } from '../common/Icon';

export type SectionTitleProps = {
  children: ReactNode;
  /** Small line under the title. */
  subtitle?: ReactNode;
  /** Magenta "View All →" link target. */
  viewAllTo?: string;
  viewAllLabel?: string;
  id?: string;
  as?: 'h1' | 'h2' | 'h3';
};

/**
 * Desktop section title of the redesign (web/design/mobile-v2): bold Lora in plum-heading,
 * magenta "View All →" on the right — the website form of the app's SectionTitle.
 */
export function SectionTitle({ children, subtitle, viewAllTo, viewAllLabel = 'View All', id, as = 'h2' }: SectionTitleProps) {
  const H = as;
  return (
    <div style={{ display: 'flex', alignItems: 'flex-end', justifyContent: 'space-between', gap: 16, margin: '0 0 22px' }}>
      <div>
        <H
          id={id}
          style={{
            margin: 0,
            fontFamily: fonts.heading,
            fontWeight: 700,
            fontSize: as === 'h1' ? 'clamp(28px, 2.6vw, 36px)' : 'clamp(24px, 2.2vw, 30px)',
            letterSpacing: -0.3,
            lineHeight: 1.2,
            color: brand.heading,
          }}
        >
          {children}
        </H>
        {subtitle && <p style={{ margin: '6px 0 0', fontSize: 15.5, color: '#5B4A5C', lineHeight: 1.5 }}>{subtitle}</p>}
      </div>
      {viewAllTo && (
        <Link
          to={viewAllTo}
          className="press"
          style={{
            display: 'inline-flex',
            alignItems: 'center',
            gap: 6,
            color: brand.magenta,
            fontWeight: 700,
            fontSize: 15.5,
            whiteSpace: 'nowrap',
          }}
        >
          {viewAllLabel}
          <Icon name="arrowRight" size={18} color={brand.magenta} strokeWidth={2.2} />
        </Link>
      )}
    </div>
  );
}
