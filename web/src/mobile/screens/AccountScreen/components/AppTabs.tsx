import { app } from '../../../theme';

export type TabItem<K extends string> = { key: K; label: string };

type Props<K extends string> = {
  tabs: TabItem<K>[];
  value: K;
  onChange: (key: K) => void;
  label: string;
};

/** Equal-width underline tabs ("All / Active (1) / Completed") — the app's Tabs. */
export function AppTabs<K extends string>({ tabs, value, onChange, label }: Props<K>) {
  return (
    <div role="tablist" aria-label={label} style={{ display: 'flex', maxWidth: app.maxWidth, margin: '0 auto' }}>
      {tabs.map(tab => {
        const selected = tab.key === value;
        return (
          <button
            key={tab.key}
            type="button"
            role="tab"
            aria-selected={selected}
            onClick={() => onChange(tab.key)}
            className="press"
            style={{
              flex: 1,
              minWidth: 0,
              padding: '12px 0 9px',
              border: 'none',
              borderBottom: `3px solid ${selected ? app.colors.primary : 'transparent'}`,
              background: 'transparent',
              fontFamily: app.fonts.sans,
              fontSize: 14,
              fontWeight: selected ? 700 : 500,
              color: selected ? app.colors.primary : app.colors.textBody,
              whiteSpace: 'nowrap',
              overflow: 'hidden',
              textOverflow: 'ellipsis',
              cursor: 'pointer',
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
