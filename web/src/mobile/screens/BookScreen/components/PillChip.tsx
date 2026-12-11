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

/** Small borderless pill: soft pink, solid brand colour when selected. */
export function PillChip({ label, selected, onClick, weight = 'bold', ariaLabel }: Props) {
  return (
    <button
      type="button"
      onClick={onClick}
      aria-pressed={!!selected}
      aria-label={ariaLabel}
      className="press"
      style={{
        border: 'none',
        cursor: 'pointer',
        padding: `${weight === 'regular' ? 5 : 4}px 10px`,
        borderRadius: 14,
        background: selected ? app.colors.primary : app.colors.tintPinkSoft,
        WebkitTapHighlightColor: 'transparent',
      }}
    >
      <AppText as="span" size={12} weight={weight} color={selected ? 'white' : 'text'}>
        {label}
      </AppText>
    </button>
  );
}
