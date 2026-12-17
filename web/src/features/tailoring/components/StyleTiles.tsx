import { useState, type ReactNode } from 'react';
import { MORE_STYLES, STYLE_CHIPS } from '../../../mobile/screens/TailoringScreen/tailorData';
import { brand, colors } from '../../../theme/tokens';

type TileProps = {
  label: string;
  selected: boolean;
  onClick: () => void;
  children: ReactNode;
  ariaLabel?: string;
  expanded?: boolean;
};

function Tile({ label, selected, onClick, children, ariaLabel, expanded }: TileProps) {
  return (
    <button
      type="button"
      onClick={onClick}
      aria-pressed={expanded === undefined ? selected : undefined}
      aria-expanded={expanded}
      aria-label={ariaLabel}
      className="press"
      style={{
        minHeight: 96,
        display: 'flex',
        flexDirection: 'column',
        alignItems: 'center',
        justifyContent: 'center',
        gap: 8,
        padding: '12px 6px',
        boxSizing: 'border-box',
        borderRadius: 18,
        border: `1.5px solid ${selected ? '#D7A6CC' : 'transparent'}`,
        background: selected ? '#F3E2F7' : brand.chipTile,
        boxShadow: selected ? brand.cardShadow : 'none',
        cursor: 'pointer',
        fontFamily: 'inherit',
      }}
    >
      {children}
      <span style={{ fontSize: 14.5, fontWeight: selected ? 700 : 500, lineHeight: 1.2, color: selected ? brand.plum : colors.text, textAlign: 'center' }}>
        {label}
      </span>
    </button>
  );
}

type Props = {
  /** Selected style id (null = "Women's Wear", every style). */
  selected: string | null;
  onSelect: (styleId: string | null) => void;
};

/**
 * Design 02 category tiles at desktop scale: Women's Wear · Kurtis · Sarees · Lehengas · Blouses · More.
 * "More" opens an inline row with the remaining styles (Gowns, Anarkalis).
 */
export function StyleTiles({ selected, onSelect }: Props) {
  const more = MORE_STYLES.find(s => s.id === selected);
  const [showMore, setShowMore] = useState(!!more);
  return (
    <div>
      <div role="group" aria-label="Categories" style={{ display: 'grid', gridTemplateColumns: 'repeat(6, minmax(0, 1fr))', gap: 12 }}>
        {STYLE_CHIPS.map(chip => (
          <Tile key={chip.key} label={chip.label} selected={selected === chip.styleId} onClick={() => onSelect(chip.styleId)}>
            <img src={chip.glyph} alt="" aria-hidden style={{ width: 40, height: 40, objectFit: 'contain', mixBlendMode: 'multiply' }} />
          </Tile>
        ))}
        <Tile
          label={more?.label ?? 'More'}
          ariaLabel={more ? `More styles, ${more.label} selected` : 'More styles'}
          selected={!!more}
          expanded={showMore}
          onClick={() => setShowMore(v => !v)}
        >
          <span aria-hidden style={{ height: 40, display: 'flex', alignItems: 'center', gap: 5 }}>
            {[0, 1, 2].map(i => (
              <span key={i} style={{ width: 8, height: 8, borderRadius: 4, background: brand.plum }} />
            ))}
          </span>
        </Tile>
      </div>
      {showMore ? (
        <div role="group" aria-label="More styles" className="fade" style={{ display: 'flex', flexWrap: 'wrap', gap: 10, marginTop: 12 }}>
          {MORE_STYLES.map(s => {
            const on = selected === s.id;
            return (
              <button
                key={s.id}
                type="button"
                aria-pressed={on}
                onClick={() => onSelect(on ? null : s.id)}
                className="press"
                style={{
                  height: 38,
                  padding: '0 18px',
                  borderRadius: 999,
                  border: `1.5px solid ${on ? brand.plum : brand.cardBorder}`,
                  background: on ? brand.pinkCard : '#fff',
                  color: on ? brand.plum : colors.text,
                  fontFamily: 'inherit',
                  fontSize: 14.5,
                  fontWeight: on ? 700 : 500,
                  cursor: 'pointer',
                }}
              >
                {s.label}
              </button>
            );
          })}
        </div>
      ) : null}
    </div>
  );
}
