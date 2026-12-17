import { Icon } from '../../../../components/common';
import { app } from '../../../theme';

export type FilterChip = {
  id: string;
  label: string;
  selected: boolean;
  onToggle: () => void;
  /** Shows a ✕ (removable filter such as a style from Home). */
  removable?: boolean;
};

/** Horizontally scrolling row of pink toggle pills (Fastrack, Rating 4.5+, Offers…), bleeding to the screen edges. */
export function FilterChipsBar({ chips, className }: { chips: FilterChip[]; className?: string }) {
  return (
    <div
      role="group"
      aria-label="Quick filters"
      className={`no-scrollbar ${className ?? ''}`}
      style={{ display: 'flex', gap: 8, overflowX: 'auto', margin: `0 -${app.brand.gutter}px`, padding: `2px ${app.brand.gutter}px` }}
    >
      {chips.map(chip => (
        <button
          key={chip.id}
          type="button"
          aria-pressed={chip.selected}
          aria-label={chip.removable ? `Remove ${chip.label} filter` : undefined}
          onClick={chip.onToggle}
          className="press"
          style={{
            flexShrink: 0,
            display: 'inline-flex',
            alignItems: 'center',
            gap: 5,
            height: 32,
            padding: '0 13px',
            borderRadius: 999,
            border: `1.3px solid ${chip.selected ? app.brand.plum : app.brand.cardBorder}`,
            background: chip.selected ? app.brand.pinkCard : '#fff',
            color: chip.selected ? app.brand.plum : app.brand.text,
            fontFamily: app.fonts.sans,
            fontSize: 13,
            fontWeight: chip.selected ? 600 : 500,
            whiteSpace: 'nowrap',
            cursor: 'pointer',
            WebkitTapHighlightColor: 'transparent',
          }}
        >
          {chip.label}
          {chip.removable ? <Icon name="close" size={14} color={app.brand.plum} strokeWidth={2.4} /> : null}
        </button>
      ))}
    </div>
  );
}
