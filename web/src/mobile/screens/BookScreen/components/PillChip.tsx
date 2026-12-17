import { AppText } from '../../../components';
import { app } from '../../../theme';

type Props = {
  label: string;
  selected?: boolean;
  onClick?: () => void;
  /** bold = size presets; regular = suggestion chips (+ Add lining). */
  weight?: 'regular' | 'bold';
  ariaLabel?: string;
};

/** Small outline pill on the lavender cards; solid plum when selected. */
export function PillChip({ label, selected, onClick, weight = 'bold', ariaLabel }: Props) {
  return (
    <button
      type="button"
      onClick={onClick}
      aria-pressed={!!selected}
      aria-label={ariaLabel}
      className="press"
      style={{
        border: `1px solid ${selected ? app.brand.plum : app.brand.cardBorder}`,
        cursor: 'pointer',
        padding: `${weight === 'regular' ? 5 : 4}px 11px`,
        borderRadius: 999,
        background: selected ? app.brand.plum : '#fff',
        WebkitTapHighlightColor: 'transparent',
      }}
    >
      <AppText as="span" size={12} weight={weight} color={selected ? 'white' : app.brand.plum}>
        {label}
      </AppText>
    </button>
  );
}
