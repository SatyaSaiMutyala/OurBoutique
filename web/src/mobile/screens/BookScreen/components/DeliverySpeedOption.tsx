import { AppText } from '../../../components';
import { app } from '../../../theme';
import type { SpeedOption } from '../../../../data/booking';
import { SPEED_TILES } from './steps';
import { bookingColors } from './tokens';

type Props = { option: SpeedOption; selected: boolean; onClick: () => void };

/** Radio row: emoji tile · name & ETA · price · radio (Standard / Fastrack). */
export function DeliverySpeedOption({ option, selected, onClick }: Props) {
  const tile = SPEED_TILES[option.id];
  return (
    <button
      type="button"
      role="radio"
      aria-checked={selected}
      aria-label={`${option.label}, ${option.sub}, ${option.price}`}
      onClick={onClick}
      style={{
        width: '100%',
        display: 'flex',
        alignItems: 'center',
        gap: 14,
        padding: '12px 14px',
        background: selected ? app.brand.pinkCard : 'transparent',
        border: 'none',
        borderTop: `1px solid ${app.brand.cardBorder}`,
        cursor: 'pointer',
        textAlign: 'left',
        WebkitTapHighlightColor: 'transparent',
      }}
    >
      <span
        aria-hidden
        style={{
          width: 40,
          height: 40,
          flexShrink: 0,
          borderRadius: 12,
          background: tile.tint,
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          fontSize: 18,
        }}
      >
        {tile.emoji}
      </span>
      <span style={{ flex: 1, minWidth: 0 }}>
        <AppText as="span" size={15} weight="bold" color={app.brand.heading} style={{ display: 'block' }}>
          {option.label}
        </AppText>
        <AppText as="span" size={12.5} color="textMuted" style={{ display: 'block' }}>
          {option.sub}
        </AppText>
      </span>
      <AppText as="span" size={14} weight="bold" color={option.tone}>
        {option.price}
      </AppText>
      <span
        aria-hidden
        style={{
          width: 20,
          height: 20,
          flexShrink: 0,
          boxSizing: 'border-box',
          borderRadius: 10,
          border: `2px solid ${selected ? app.brand.plum : bookingColors.borderMuted}`,
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
        }}
      >
        {selected ? <span style={{ width: 10, height: 10, borderRadius: 5, background: app.brand.plum }} /> : null}
      </span>
    </button>
  );
}
