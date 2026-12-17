import type { ReactNode } from 'react';
import { Link } from 'react-router-dom';
import { Icon } from '../../../components/common';
import { app } from '../../theme';

export type SectionTitleProps = {
  children: ReactNode;
  /** "View All →" link target. */
  viewAllTo?: string;
  viewAllLabel?: string;
  id?: string;
};

/** Serif section title with a magenta "View All →" (design: "Customise by Category", "Top Boutiques"). */
export function SectionTitle({ children, viewAllTo, viewAllLabel = 'View All', id }: SectionTitleProps) {
  return (
    <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: 12, margin: '0 0 12px' }}>
      <h2 id={id} style={{ margin: 0, fontFamily: app.fonts.serif, fontWeight: 700, fontSize: 19.5, letterSpacing: -0.2, color: app.brand.heading }}>
        {children}
      </h2>
      {viewAllTo && (
        <Link
          to={viewAllTo}
          className="press"
          style={{
            display: 'inline-flex',
            alignItems: 'center',
            gap: 6,
            color: app.brand.magenta,
            fontFamily: app.fonts.sans,
            fontWeight: 600,
            fontSize: 15,
            textDecoration: 'none',
            whiteSpace: 'nowrap',
          }}
        >
          {viewAllLabel}
          <Icon name="arrowRight" size={18} color={app.brand.magenta} strokeWidth={2.2} />
        </Link>
      )}
    </div>
  );
}
