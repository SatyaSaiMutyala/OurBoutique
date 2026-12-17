import type { ReactNode } from 'react';
import { Icon, type IconName } from '../../../components/common';
import { SORT_OPTIONS } from '../../../data/boutiqueFilters';
import { toggleIn, type BoutiqueFilters } from '../../boutiques/hooks/useBoutiqueFilters';
import { brand, colors, fonts } from '../../../theme/tokens';

function OptionPill({ children, selected, onClick, role }: { children: ReactNode; selected: boolean; onClick: () => void; role?: 'radio' }) {
  return (
    <button
      type="button"
      role={role}
      aria-checked={role ? selected : undefined}
      aria-pressed={role ? undefined : selected}
      onClick={onClick}
      className="press"
      style={{
        display: 'inline-flex',
        alignItems: 'center',
        gap: 6,
        height: 36,
        padding: '0 14px',
        borderRadius: 999,
        border: `1.5px solid ${selected ? brand.plum : brand.cardBorder}`,
        background: selected ? brand.pinkCard : '#fff',
        color: selected ? brand.plum : colors.text,
        fontFamily: 'inherit',
        fontSize: 14,
        fontWeight: selected ? 700 : 500,
        cursor: 'pointer',
        whiteSpace: 'nowrap',
      }}
    >
      {selected ? <Icon name="check" size={14} color={brand.plum} strokeWidth={2.6} /> : null}
      {children}
    </button>
  );
}

function Group({ title, children, radio }: { title: string; children: ReactNode; radio?: boolean }) {
  return (
    <fieldset style={{ border: 'none', margin: '0 0 18px', padding: 0, minWidth: 0 }}>
      <legend style={{ padding: 0, marginBottom: 10, fontSize: 14, fontWeight: 700, color: brand.heading, letterSpacing: 0.2 }}>{title}</legend>
      <div role={radio ? 'radiogroup' : 'group'} aria-label={title} style={{ display: 'flex', flexWrap: 'wrap', gap: 8 }}>
        {children}
      </div>
    </fieldset>
  );
}

type Props = {
  filters: BoutiqueFilters;
  update: (patch: Partial<BoutiqueFilters>) => void;
  onClear: () => void;
  /** Ticked filters besides the style tiles. */
  activeCount: number;
};

const PERKS: { icon: IconName; text: string }[] = [
  { icon: 'shieldCheck', text: 'Background-verified tailors' },
  { icon: 'ruler', text: 'Free measurement at home' },
  { icon: 'wallet', text: 'Pay only after measurement' },
  { icon: 'truck', text: 'Doorstep delivery in 3–4 days' },
];

/** Desktop "Filters" sidebar (the phone's bottom sheet, always open): sort + quick filters, URL-driven. */
export function TailorFilters({ filters, update, onClear, activeCount }: Props) {
  return (
    <aside aria-labelledby="tailor-filters-title" style={{ position: 'sticky', top: 110, display: 'flex', flexDirection: 'column', gap: 18 }}>
      <div style={{ padding: '20px 20px 4px', borderRadius: 20, background: '#fff', border: `1px solid ${brand.cardBorder}`, boxShadow: brand.cardShadow }}>
        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: 16 }}>
          <h2 id="tailor-filters-title" style={{ margin: 0, display: 'flex', alignItems: 'center', gap: 8, fontFamily: fonts.heading, fontSize: 21, fontWeight: 700, color: brand.heading }}>
            <Icon name="filter" size={19} color={brand.plum} strokeWidth={2} />
            Filters
            {activeCount > 0 ? (
              <span
                aria-label={`${activeCount} applied`}
                style={{ minWidth: 22, height: 22, padding: '0 6px', boxSizing: 'border-box', borderRadius: 11, background: brand.badge, color: '#fff', fontFamily: fonts.body, fontSize: 12, lineHeight: '22px', textAlign: 'center' }}
              >
                {activeCount}
              </span>
            ) : null}
          </h2>
          <button
            type="button"
            onClick={onClear}
            style={{ border: 'none', background: 'none', padding: 0, color: brand.magenta, fontFamily: 'inherit', fontSize: 14, fontWeight: 700, cursor: 'pointer' }}
          >
            Clear all
          </button>
        </div>
        <Group title="Sort by" radio>
          {SORT_OPTIONS.map(o => (
            <OptionPill key={o.id} role="radio" selected={filters.sort === o.id} onClick={() => update({ sort: o.id })}>
              {o.label}
            </OptionPill>
          ))}
        </Group>
        <Group title="Quick filters">
          <OptionPill selected={filters.delivery.includes('fastrack')} onClick={() => update({ delivery: toggleIn(filters.delivery, 'fastrack') })}>
            Fastrack 24 hrs
          </OptionPill>
          <OptionPill selected={filters.visits.includes('today')} onClick={() => update({ visits: toggleIn(filters.visits, 'today') })}>
            Home visit today
          </OptionPill>
          <OptionPill selected={filters.ratings.includes(4.5)} onClick={() => update({ ratings: toggleIn(filters.ratings, 4.5) })}>
            Rating 4.5+
          </OptionPill>
        </Group>
      </div>

      <div style={{ padding: '20px 20px 18px', borderRadius: 20, background: brand.lavenderCard, border: `1px solid ${brand.cardBorder}` }}>
        <b style={{ display: 'block', fontFamily: fonts.heading, fontSize: 18, color: brand.heading }}>Why book with us</b>
        <ul style={{ listStyle: 'none', margin: '12px 0 0', padding: 0, display: 'flex', flexDirection: 'column', gap: 10 }}>
          {PERKS.map(p => (
            <li key={p.text} style={{ display: 'flex', alignItems: 'center', gap: 10, fontSize: 14, color: colors.text }}>
              <span style={{ width: 30, height: 30, flex: '0 0 30px', borderRadius: 10, background: brand.chipTile, display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                <Icon name={p.icon} size={16} color={brand.plum} strokeWidth={1.9} />
              </span>
              {p.text}
            </li>
          ))}
        </ul>
      </div>
    </aside>
  );
}
