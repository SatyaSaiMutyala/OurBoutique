import { app } from '../../../theme';
import { tabId, tabPanelId } from './tokens';

export type TabItem<K extends string> = { key: K; label: string };

type Props<K extends string> = {
  tabs: TabItem<K>[];
  value: K;
  onChange: (key: K) => void;
  label: string;
  /** segmented = lavender track with a plum pill (Tailoring | Shop) · chips = small filter pills. */
  variant?: 'segmented' | 'chips';
  /** Prefix for tab / panel ids (`${idPrefix}-tab-${key}`, `${idPrefix}-panel`). */
  idPrefix?: string;
};

/** Tabs of the redesign: segmented pill control or filter chips, with tablist semantics. */
export function AppTabs<K extends string>({ tabs, value, onChange, label, variant = 'chips', idPrefix }: Props<K>) {
  const segmented = variant === 'segmented';
  return (
    <div
      role="tablist"
      aria-label={label}
      style={
        segmented
          ? { display: 'flex', gap: 4, padding: 4, borderRadius: 999, background: app.brand.chipTile, border: `1px solid ${app.brand.cardBorder}` }
          : { display: 'flex', gap: 8, overflowX: 'auto', scrollbarWidth: 'none' }
      }
    >
      {tabs.map(tab => {
        const selected = tab.key === value;
        return (
          <button
            key={tab.key}
            id={idPrefix ? tabId(idPrefix, tab.key) : undefined}
            type="button"
            role="tab"
            aria-selected={selected}
            aria-controls={idPrefix && selected ? tabPanelId(idPrefix) : undefined}
            onClick={() => onChange(tab.key)}
            className="press"
            style={{
              flex: segmented ? 1 : '0 0 auto',
              minWidth: 0,
              height: segmented ? 38 : 32,
              padding: segmented ? '0 10px' : '0 14px',
              borderRadius: 999,
              border: segmented ? 'none' : `1px solid ${selected ? app.brand.plum : app.brand.cardBorder}`,
              background: selected ? app.gradients.button : segmented ? 'transparent' : '#fff',
              boxShadow: selected && segmented ? app.shadows.button : 'none',
              fontFamily: app.fonts.sans,
              fontSize: segmented ? 14.5 : 13.5,
              fontWeight: selected ? 700 : 500,
              color: selected ? '#fff' : app.brand.text,
              whiteSpace: 'nowrap',
              overflow: 'hidden',
              textOverflow: 'ellipsis',
              cursor: 'pointer',
              transition: 'background .2s ease, color .2s ease',
              WebkitTapHighlightColor: 'transparent',
            }}
          >
            {tab.label}
          </button>
        );
      })}
    </div>
  );
}
