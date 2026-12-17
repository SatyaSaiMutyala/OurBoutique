import { brand, colors } from '../../../theme/tokens';

type Props<K extends string> = {
  tabs: readonly K[];
  value: K;
  onChange: (key: K) => void;
  /** Prefix for tab / panel ids. */
  idPrefix: string;
  /** Optional count shown after a tab label ("Shop 2"). */
  counts?: Partial<Record<K, number>>;
};

/** Desktop underline tabs of the boutique page ("Photos · Services · Shop · Reviews · About"); ← / → move between tabs. */
export function BoutiqueTabs<K extends string>({ tabs, value, onChange, idPrefix, counts }: Props<K>) {
  const move = (from: number, step: number) => {
    const next = tabs[(from + step + tabs.length) % tabs.length];
    onChange(next);
    document.getElementById(`${idPrefix}-tab-${next}`)?.focus();
  };
  return (
    <div role="tablist" aria-label="Boutique sections" style={{ display: 'flex', gap: 6, borderBottom: `1px solid ${brand.divider}` }}>
      {tabs.map((tab, i) => {
        const selected = tab === value;
        const count = counts?.[tab];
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
              padding: '14px 22px 11px',
              border: 'none',
              borderBottom: `3px solid ${selected ? brand.plum : 'transparent'}`,
              background: 'transparent',
              cursor: 'pointer',
              fontFamily: 'inherit',
              fontSize: 16,
              fontWeight: selected ? 700 : 500,
              color: selected ? brand.plum : colors.textMuted,
              whiteSpace: 'nowrap',
            }}
          >
            {tab}
            {count ? <span aria-hidden style={{ marginLeft: 6, fontSize: 13, color: brand.magenta }}>{count}</span> : null}
          </button>
        );
      })}
    </div>
  );
}
