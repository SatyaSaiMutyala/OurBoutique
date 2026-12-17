import { useState, type ReactNode } from 'react';
import { Icon } from '../../../components/common';
import {
  DELIVERY_FILTERS,
  MORE_STYLE_FILTERS,
  PRICE_RANGE,
  RATING_FILTERS,
  STYLE_FILTERS,
  VISIT_FILTERS,
} from '../../../data/boutiqueFilters';
import { brand, colors, fonts } from '../../../theme/tokens';
import { formatINR } from '../../../utils/format';
import { toggleIn, type BoutiqueFilters } from '../hooks/useBoutiqueFilters';

type Props = {
  filters: BoutiqueFilters;
  update: (patch: Partial<BoutiqueFilters>) => void;
  onClear: () => void;
  /** Drawer only: renders a close button in the header row. */
  onClose?: () => void;
};

const linkButton = {
  border: 'none',
  background: 'none',
  padding: 0,
  cursor: 'pointer',
  fontSize: 13,
  fontWeight: 700,
  color: brand.magenta,
} as const;

function Section({ title, children }: { title: string; children: ReactNode }) {
  return (
    <fieldset
      style={{
        display: 'flex',
        flexDirection: 'column',
        gap: 10,
        padding: '18px 0',
        margin: 0,
        border: 'none',
        borderTop: `1px solid ${brand.divider}`,
        minWidth: 0,
      }}
    >
      <legend style={{ float: 'left', padding: 0, fontSize: 15, fontWeight: 700, color: brand.heading }}>{title}</legend>
      {children}
    </fieldset>
  );
}

function Check({ label, checked, onChange }: { label: string; checked: boolean; onChange: () => void }) {
  return (
    <label style={{ display: 'flex', alignItems: 'center', gap: 10, fontSize: 14.5, color: colors.textBody, cursor: 'pointer' }}>
      <input type="checkbox" checked={checked} onChange={onChange} style={{ width: 18, height: 18, margin: 0, accentColor: brand.plum }} />
      {label}
    </label>
  );
}

/** "Filters" card body from the design: Style · Delivery · Rating · Home visit · Price per blouse. */
export function BoutiqueFilterPanel({ filters, update, onClear, onClose }: Props) {
  const [expanded, setExpanded] = useState(false);
  const moreSelected = MORE_STYLE_FILTERS.some(s => filters.styles.includes(s.id));
  const styleOptions = expanded || moreSelected ? [...STYLE_FILTERS, ...MORE_STYLE_FILTERS] : STYLE_FILTERS;

  return (
    <div>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: 12, padding: '14px 0' }}>
        <b style={{ fontSize: 19, fontFamily: fonts.heading, color: brand.heading }}>Filters</b>
        <span style={{ display: 'flex', alignItems: 'center', gap: 14 }}>
          <button type="button" onClick={onClear} style={linkButton}>
            Clear
          </button>
          {onClose && (
            <button
              type="button"
              aria-label="Close filters"
              onClick={onClose}
              className="press"
              style={{ ...linkButton, display: 'flex', width: 32, height: 32, alignItems: 'center', justifyContent: 'center' }}
            >
              <Icon name="close" size={20} color={colors.text} />
            </button>
          )}
        </span>
      </div>

      <Section title="Style">
        {styleOptions.map(s => (
          <Check
            key={s.id}
            label={s.label}
            checked={filters.styles.includes(s.id)}
            onChange={() => update({ styles: toggleIn(filters.styles, s.id) })}
          />
        ))}
        {!moreSelected && (
          <button
            type="button"
            aria-expanded={expanded}
            onClick={() => setExpanded(v => !v)}
            style={{ ...linkButton, alignSelf: 'flex-start' }}
          >
            {expanded ? 'Fewer styles' : `+ ${MORE_STYLE_FILTERS.length} more styles`}
          </button>
        )}
      </Section>

      <Section title="Delivery">
        {DELIVERY_FILTERS.map(d => (
          <Check
            key={d.id}
            label={d.label}
            checked={filters.delivery.includes(d.id)}
            onChange={() => update({ delivery: toggleIn(filters.delivery, d.id) })}
          />
        ))}
      </Section>

      <Section title="Rating">
        {RATING_FILTERS.map(r => (
          <Check
            key={r.value}
            label={r.label}
            checked={filters.ratings.includes(r.value)}
            onChange={() => update({ ratings: toggleIn(filters.ratings, r.value) })}
          />
        ))}
      </Section>

      <Section title="Home visit">
        {VISIT_FILTERS.map(v => (
          <Check
            key={v.id}
            label={v.label}
            checked={filters.visits.includes(v.id)}
            onChange={() => update({ visits: toggleIn(filters.visits, v.id) })}
          />
        ))}
      </Section>

      <Section title="Price per blouse">
        <input
          type="range"
          min={PRICE_RANGE.min}
          max={PRICE_RANGE.max}
          step={PRICE_RANGE.step}
          value={filters.maxPrice}
          onChange={e => update({ maxPrice: Number(e.target.value) })}
          aria-label="Maximum price"
          aria-valuetext={`up to ${formatINR(filters.maxPrice)}`}
          style={{ accentColor: brand.plum, width: '100%', margin: 0 }}
        />
        <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: 13, color: colors.textMuted }}>
          <span>{formatINR(PRICE_RANGE.min)}</span>
          <b style={{ color: brand.plum }}>up to {formatINR(filters.maxPrice)}</b>
          <span>{formatINR(PRICE_RANGE.max)}</span>
        </div>
      </Section>
    </div>
  );
}
