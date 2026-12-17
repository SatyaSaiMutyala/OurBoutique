import { app } from '../../../theme';

type Props<K extends string> = {
  tabs: K[];
  value: K;
  onChange: (key: K) => void;
  /** Prefix for tab / panel ids. */
  idPrefix: string;
};

/** Equal-width underline tabs ("Photos · Services · Shop · Reviews · About"); ← / → move between tabs. */
export function Tabs<K extends string>({ tabs, value, onChange, idPrefix }: Props<K>) {
  const move = (from: number, step: number) => {
    const next = tabs[(from + step + tabs.length) % tabs.length];
    onChange(next);
    document.getElementById(`${idPrefix}-tab-${next}`)?.focus();
  };
  return (
    <div style={{ background: '#fff', borderBottom: `1px solid ${app.brand.divider}` }}>
      <div role="tablist" style={{ display: 'flex', maxWidth: app.maxWidth, margin: '0 auto', padding: `0 ${app.brand.gutter - 6}px` }}>
        {tabs.map((tab, i) => {
          const selected = tab === value;
          return (
            <button
              key={tab}
              type="button"
              role="tab"
              id={`${idPrefix}-tab-${tab}`}
              aria-selected={selected}
              aria-controls={`${idPrefix}-panel`}
              tabIndex={selected ? 0 : -1}
              onClick={() => onChange(tab)}
              onKeyDown={e => {
                if (e.key === 'ArrowRight') move(i, 1);
                else if (e.key === 'ArrowLeft') move(i, -1);
              }}
              style={{
                flex: 1,
                minWidth: 0,
                padding: '12px 0 9px',
                border: 'none',
                borderBottom: `3px solid ${selected ? app.brand.plum : 'transparent'}`,
                background: 'transparent',
                cursor: 'pointer',
                fontFamily: app.fonts.sans,
                fontSize: 14.5,
                fontWeight: selected ? 700 : 500,
                color: selected ? app.brand.plum : app.brand.textMuted,
                whiteSpace: 'nowrap',
                WebkitTapHighlightColor: 'transparent',
              }}
            >
              {tab}
            </button>
          );
        })}
      </div>
    </div>
  );
}
