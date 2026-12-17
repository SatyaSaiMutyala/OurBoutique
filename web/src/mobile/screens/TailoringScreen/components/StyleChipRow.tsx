import type { CSSProperties, ReactNode } from 'react';
import { app } from '../../../theme';
import { MORE_STYLES, STYLE_CHIPS } from '../tailorData';

type Props = {
  /** Selected style id (null = "Women's Wear", every style). */
  selected: string | null;
  onSelect: (styleId: string | null) => void;
  onMore: () => void;
  className?: string;
};

const TILE_GAP = 6;

function Tile({
  label,
  selected,
  onClick,
  children,
  ariaLabel,
  haspopup,
}: {
  label: string;
  selected: boolean;
  onClick: () => void;
  children: ReactNode;
  ariaLabel?: string;
  haspopup?: boolean;
}) {
  const css: CSSProperties = {
    flex: `0 0 max(58px, calc((100% - ${TILE_GAP * 5}px) / 6))`,
    minHeight: 62,
    display: 'flex',
    flexDirection: 'column',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 3,
    padding: '6px 2px 5px',
    boxSizing: 'border-box',
    borderRadius: 12,
    border: `1.3px solid ${selected ? '#D7A6CC' : 'transparent'}`,
    background: selected ? '#F3E2F7' : app.brand.chipTile,
    cursor: 'pointer',
    WebkitTapHighlightColor: 'transparent',
  };
  return (
    <button
      type="button"
      onClick={onClick}
      aria-pressed={haspopup ? undefined : selected}
      aria-haspopup={haspopup ? 'dialog' : undefined}
      aria-label={ariaLabel}
      className="press"
      style={css}
    >
      {children}
      <span
        style={{
          fontFamily: app.fonts.sans,
          fontSize: 11.5,
          fontWeight: selected ? 600 : 500,
          lineHeight: 1.15,
          color: selected ? app.brand.plum : app.brand.text,
          textAlign: 'center',
        }}
      >
        {label}
      </span>
    </button>
  );
}

/** Design 02: horizontally scrolling category tiles (Women's Wear · Kurtis · Sarees · Lehengas · Blouses · More). */
export function StyleChipRow({ selected, onSelect, onMore, className }: Props) {
  const more = MORE_STYLES.find(s => s.id === selected);
  return (
    <div
      role="group"
      aria-label="Categories"
      className={`no-scrollbar ${className ?? ''}`}
      style={{
        display: 'flex',
        gap: TILE_GAP,
        overflowX: 'auto',
        margin: `0 -${app.brand.gutter}px`,
        padding: `2px ${app.brand.gutter}px`,
      }}
    >
      {STYLE_CHIPS.map(chip => (
        <Tile key={chip.key} label={chip.label} selected={selected === chip.styleId} onClick={() => onSelect(chip.styleId)}>
          <img src={chip.glyph} alt="" aria-hidden style={{ width: 30, height: 30, objectFit: 'contain', mixBlendMode: 'multiply' }} />
        </Tile>
      ))}
      <Tile
        label={more?.label ?? 'More'}
        ariaLabel={more ? `More styles, ${more.label} selected` : 'More styles'}
        selected={!!more}
        onClick={onMore}
        haspopup
      >
        <span aria-hidden style={{ height: 30, display: 'flex', alignItems: 'center', gap: 4 }}>
          {[0, 1, 2].map(i => (
            <span key={i} style={{ width: 7, height: 7, borderRadius: 4, background: app.brand.plum }} />
          ))}
        </span>
      </Tile>
    </div>
  );
}
