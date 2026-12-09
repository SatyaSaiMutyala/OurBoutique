import { colors } from '../../../theme/tokens';

type Props = {
  label: string;
  selected: boolean;
  onClick: () => void;
  /** Accessible name when the visible label is too short (e.g. "Size S"). */
  ariaLabel?: string;
};

/** Small pill toggle (size presets): plum when selected, pink otherwise. */
export function ChoiceChip({ label, selected, onClick, ariaLabel }: Props) {
  return (
    <button
      type="button"
      aria-pressed={selected}
      aria-label={ariaLabel}
      onClick={onClick}
      className="press"
      style={{
        padding: '6px 14px',
        borderRadius: 16,
        border: 'none',
        fontSize: 13,
        fontWeight: 700,
        cursor: 'pointer',
        background: selected ? colors.primary : colors.pink100,
        color: selected ? colors.white : colors.text,
      }}
    >
      {label}
    </button>
  );
}
