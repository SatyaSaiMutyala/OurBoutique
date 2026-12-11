import { AppText } from '../../../components';
import { app } from '../../../theme';

type Props<K extends string> = {
  tabs: K[];
  value: K;
  onChange: (key: K) => void;
  /** Prefix for tab / panel ids. */
  idPrefix: string;
};

/** Equal-width underline tabs ("Services · Reviews · Photos · About"). */
export function Tabs<K extends string>({ tabs, value, onChange, idPrefix }: Props<K>) {
  return (
    <div style={{ marginTop: 8, background: app.colors.surface, borderBottom: `1px solid ${app.colors.border}` }}>
      <div role="tablist" style={{ display: 'flex', maxWidth: app.maxWidth, margin: '0 auto' }}>
        {tabs.map(tab => {
          const selected = tab === value;
          return (
            <button
              key={tab}
              type="button"
              role="tab"
              id={`${idPrefix}-tab-${tab}`}
              aria-selected={selected}
              aria-controls={`${idPrefix}-panel`}
              onClick={() => onChange(tab)}
              style={{
                flex: 1,
                minWidth: 0,
                padding: '12px 0 9px',
                border: 'none',
                borderBottom: `3px solid ${selected ? app.colors.primary : 'transparent'}`,
                background: 'transparent',
                cursor: 'pointer',
                WebkitTapHighlightColor: 'transparent',
              }}
            >
              <AppText as="span" size={14} weight={selected ? 'bold' : 'medium'} color={selected ? 'primary' : 'textBody'} align="center" lines={1} style={{ display: 'block' }}>
                {tab}
              </AppText>
            </button>
          );
        })}
      </div>
    </div>
  );
}
