import { Icon } from '../../../../components/common';
import { AppText } from '../../../components';
import { app } from '../../../theme';

export type FilterChip = {
  id: string;
  label: string;
  selected: boolean;
  onToggle: () => void;
  /** Shows a ✕ (removable filter such as a style from Home). */
  removable?: boolean;
};

/** Full-bleed white bar with a horizontally scrolling row of toggle chips (Sort, Fastrack, Rating…). */
export function FilterChipsBar({ chips }: { chips: FilterChip[] }) {
  return (
    <div className="fade" style={{ background: app.colors.surface, borderBottom: `1px solid ${app.colors.border}` }}>
      <div
        role="group"
        aria-label="Filters"
        className="no-scrollbar"
        style={{ display: 'flex', gap: 8, padding: '10px 16px', overflowX: 'auto', maxWidth: app.maxWidth, margin: '0 auto', boxSizing: 'border-box' }}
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
              display: 'flex',
              alignItems: 'center',
              gap: 4,
              padding: '7px 12px',
              borderRadius: 18,
              border: `1.5px solid ${chip.selected ? app.colors.primary : app.colors.borderStrong}`,
              background: chip.selected ? app.colors.surfaceSelected : app.colors.surface,
              cursor: 'pointer',
              WebkitTapHighlightColor: 'transparent',
            }}
          >
            <AppText as="span" size={13} weight="semibold" color={chip.selected ? 'primary' : 'text'} style={{ whiteSpace: 'nowrap' }}>
              {chip.label}
            </AppText>
            {chip.removable ? <Icon name="close" size={14} color={app.colors.primary} strokeWidth={2.4} /> : null}
          </button>
        ))}
      </div>
    </div>
  );
}
