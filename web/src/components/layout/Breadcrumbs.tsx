import { Fragment } from 'react';
import { Link } from 'react-router-dom';
import { brand, colors } from '../../theme/tokens';

export type Crumb = { label: string; to?: string };

/** "Home / Boutiques / Sri Vani Boutique" — last crumb is bold, the rest are links. */
export function Breadcrumbs({ items }: { items: Crumb[] }) {
  return (
    <nav
      aria-label="Breadcrumb"
      className="wrap fade"
      style={{ display: 'flex', flexWrap: 'wrap', gap: 8, fontSize: 13.5, paddingTop: 18, color: colors.textMuted }}
    >
      {items.map((c, i) => {
        const last = i === items.length - 1;
        return (
          <Fragment key={`${c.label}-${i}`}>
            {last || !c.to ? (
              <b aria-current={last ? 'page' : undefined} style={{ color: brand.heading }}>
                {c.label}
              </b>
            ) : (
              <Link to={c.to} style={{ color: brand.magenta, fontWeight: 600 }}>
                {c.label}
              </Link>
            )}
            {!last && (
              <span aria-hidden style={{ color: colors.textFaint }}>
                ›
              </span>
            )}
          </Fragment>
        );
      })}
    </nav>
  );
}
