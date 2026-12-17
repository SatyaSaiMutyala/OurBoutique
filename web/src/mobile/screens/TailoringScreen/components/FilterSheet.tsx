import type { ReactNode } from 'react';
import { SORT_OPTIONS } from '../../../../data/boutiqueFilters';
import { toggleIn, type BoutiqueFilters } from '../../../../features/boutiques/hooks/useBoutiqueFilters';
import { PillButton } from '../../../components/brand';
import { app } from '../../../theme';
import { STYLE_NAMES } from '../tailorData';
import { BottomSheet } from './BottomSheet';

export type ExtraToggle = { id: string; label: string; selected: boolean; onToggle: () => void };

type Props = {
  open: boolean;
  onClose: () => void;
  filters: BoutiqueFilters;
  update: (patch: Partial<BoutiqueFilters>) => void;
  onClear: () => void;
  /** Number of matching tailors / boutiques ("Show 4 tailors"). */
  resultCount: number;
  noun: string;
  /** Show the style toggles too (Boutiques tab — Tailoring has the chip row). */
  showStyles?: boolean;
  /** Screen-only toggles (e.g. "Offers"). */
  extra?: ExtraToggle[];
};

/** Pink option pill of the sheet (aria-pressed / radio). */
function OptionPill({
  children,
  selected,
  onClick,
  role,
}: {
  children: ReactNode;
  selected: boolean;
  onClick: () => void;
  role?: 'radio';
}) {
  return (
    <button
      type="button"
      role={role}
      aria-checked={role ? selected : undefined}
      aria-pressed={role ? undefined : selected}
      onClick={onClick}
      className="press"
      style={{
        height: 36,
        padding: '0 14px',
        borderRadius: 999,
        border: `1.5px solid ${selected ? app.brand.plum : app.brand.cardBorder}`,
        background: selected ? app.brand.pinkCard : '#fff',
        color: selected ? app.brand.plum : app.brand.text,
        fontFamily: app.fonts.sans,
        fontSize: 14,
        fontWeight: selected ? 600 : 500,
        cursor: 'pointer',
        whiteSpace: 'nowrap',
        WebkitTapHighlightColor: 'transparent',
      }}
    >
      {children}
    </button>
  );
}

function Group({ title, children, radio }: { title: string; children: ReactNode; radio?: boolean }) {
  return (
    <fieldset style={{ border: 'none', margin: '0 0 16px', padding: 0, minWidth: 0 }}>
      <legend style={{ padding: 0, marginBottom: 10, fontFamily: app.fonts.sans, fontSize: 15, fontWeight: 700, color: app.brand.heading }}>
        {title}
      </legend>
      <div role={radio ? 'radiogroup' : 'group'} aria-label={title} style={{ display: 'flex', flexWrap: 'wrap', gap: 8 }}>
        {children}
      </div>
    </fieldset>
  );
}

/** "Filters" bottom sheet: sort, quick filters (Fastrack, home visit today, rating) and optional styles — URL-driven. */
export function FilterSheet({ open, onClose, filters, update, onClear, resultCount, noun, showStyles, extra = [] }: Props) {
  const fastrack = filters.delivery.includes('fastrack');
  const today = filters.visits.includes('today');
  const topRated = filters.ratings.includes(4.5);

  return (
    <BottomSheet
      open={open}
      title="Filters"
      onClose={onClose}
      footer={
        <>
          <PillButton variant="outline" icon={null} onClick={onClear} style={{ flex: '0 0 auto' }}>
            Clear all
          </PillButton>
          <PillButton icon={null} onClick={onClose} style={{ flex: 1 }}>
            {`Show ${resultCount} ${noun}${resultCount === 1 ? '' : 's'}`}
          </PillButton>
        </>
      }
    >
      <Group title="Sort by" radio>
        {SORT_OPTIONS.map(o => (
          <OptionPill key={o.id} role="radio" selected={filters.sort === o.id} onClick={() => update({ sort: o.id })}>
            {o.label}
          </OptionPill>
        ))}
      </Group>
      <Group title="Quick filters">
        <OptionPill selected={fastrack} onClick={() => update({ delivery: toggleIn(filters.delivery, 'fastrack') })}>
          Fastrack 24 hrs
        </OptionPill>
        <OptionPill selected={today} onClick={() => update({ visits: toggleIn(filters.visits, 'today') })}>
          Home visit today
        </OptionPill>
        <OptionPill selected={topRated} onClick={() => update({ ratings: toggleIn(filters.ratings, 4.5) })}>
          Rating 4.5+
        </OptionPill>
        {extra.map(t => (
          <OptionPill key={t.id} selected={t.selected} onClick={t.onToggle}>
            {t.label}
          </OptionPill>
        ))}
      </Group>
      {showStyles ? (
        <Group title="Style">
          {Object.entries(STYLE_NAMES).map(([id, label]) => (
            <OptionPill key={id} selected={filters.styles.includes(id)} onClick={() => update({ styles: toggleIn(filters.styles, id) })}>
              {label}
            </OptionPill>
          ))}
        </Group>
      ) : null}
    </BottomSheet>
  );
}
