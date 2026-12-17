import { useMediaQuery } from '@mui/material';
import { AppText } from '../../../components';
import { app } from '../../../theme';
import { bookingColors, TABLET_QUERY } from './tokens';

type Props = {
  slots: readonly string[];
  selected: number;
  isBooked: (index: number) => boolean;
  onSelect: (index: number) => void;
};

/** 3-column (6 on tablets) grid of time slots; booked slots are struck through and disabled. */
export function TimeSlotGrid({ slots, selected, isBooked, onSelect }: Props) {
  const tablet = useMediaQuery(TABLET_QUERY, { noSsr: true });
  return (
    <div>
      <div
        role="radiogroup"
        aria-label="Time slot"
        style={{ display: 'grid', gridTemplateColumns: `repeat(${tablet ? 6 : 3}, minmax(0, 1fr))`, gap: 8 }}
      >
        {slots.map((slot, i) => {
          const booked = isBooked(i);
          const on = i === selected;
          return (
            <button
              key={slot}
              type="button"
              role="radio"
              aria-checked={on}
              aria-label={booked ? `${slot}, booked` : slot}
              disabled={booked}
              onClick={() => onSelect(i)}
              className="press"
              style={{
                height: 44,
                borderRadius: 999,
                border: `1.5px solid ${on ? app.brand.plum : app.brand.cardBorder}`,
                background: on ? app.brand.pinkCard : booked ? bookingColors.surfaceDisabled : '#fff',
                cursor: booked ? 'default' : 'pointer',
                padding: 0,
                WebkitTapHighlightColor: 'transparent',
              }}
            >
              <AppText as="span" size={13.5} weight="semibold" color={on ? app.brand.plum : booked ? 'textDisabled' : app.brand.text} strike={booked}>
                {slot}
              </AppText>
            </button>
          );
        })}
      </div>
      <div style={{ display: 'flex', gap: 14, marginTop: 10 }}>
        <AppText size={11.5} color={app.brand.textMuted}>
          ● Available
        </AppText>
        <AppText size={11.5} color={app.brand.textMuted} strike>
          Booked
        </AppText>
      </div>
    </div>
  );
}
