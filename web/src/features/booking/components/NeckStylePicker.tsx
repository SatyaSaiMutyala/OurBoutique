import { NECK_STYLES } from '../../../data/booking';
import { useBooking } from '../../../store';
import { colors } from '../../../theme/tokens';

/** Neck style tiles — each draws the design's neckline path (40×34 svg, 34×30 viewBox). */
export function NeckStylePicker() {
  const { draft, patch } = useBooking();
  return (
    <div role="group" aria-labelledby="neck-style-title">
      <b id="neck-style-title" style={{ fontSize: 15 }}>
        Neck style
      </b>
      <div style={{ display: 'flex', gap: 10, flexWrap: 'wrap', marginTop: 10 }}>
        {NECK_STYLES.map((n, i) => {
          const selected = draft.neckIndex === i;
          return (
            <button
              key={n.label}
              type="button"
              aria-pressed={selected}
              onClick={() => patch({ neckIndex: i })}
              className="press"
              style={{
                width: 110,
                display: 'flex',
                flexDirection: 'column',
                alignItems: 'center',
                gap: 6,
                padding: '12px 0',
                borderRadius: 14,
                border: `2px solid ${selected ? colors.primary : colors.border}`,
                background: selected ? colors.tintSoft : colors.white,
                cursor: 'pointer',
              }}
            >
              <svg width="40" height="34" viewBox="0 0 34 30" fill="none" stroke={colors.primary} strokeWidth="1.8" strokeLinecap="round" aria-hidden="true">
                <path d={n.path} />
              </svg>
              <span style={{ fontSize: 13, fontWeight: 600, color: colors.text }}>{n.label}</span>
            </button>
          );
        })}
      </div>
    </div>
  );
}
