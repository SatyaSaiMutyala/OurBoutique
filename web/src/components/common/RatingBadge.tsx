import { colors } from '../../theme/tokens';
import { Icon } from './Icon';

/** Green "4.8★" badge from the boutique cards. */
export function RatingBadge({ value, size = 'md' }: { value: number; size?: 'sm' | 'md' }) {
  return (
    <span
      aria-label={`Rated ${value} out of 5`}
      style={{
        display: 'inline-flex',
        alignItems: 'center',
        gap: 3,
        padding: size === 'md' ? '3px 8px' : '2px 6px',
        borderRadius: 8,
        background: colors.success,
        color: colors.white,
        fontWeight: 700,
        fontSize: size === 'md' ? 13 : 12,
        flexShrink: 0,
      }}
    >
      {value.toFixed(1)}
      <Icon name="star" size={size === 'md' ? 12 : 11} color={colors.white} fill={colors.white} strokeWidth={1.5} />
    </span>
  );
}

/** Row of 5 stars (filled up to `value`). Pass `onChange` to make it an input. */
export function Stars({
  value,
  size = 16,
  onChange,
}: {
  value: number;
  size?: number;
  onChange?: (v: number) => void;
}) {
  return (
    <span role={onChange ? 'radiogroup' : 'img'} aria-label={`${value} out of 5 stars`} style={{ display: 'inline-flex', gap: onChange ? 8 : 2 }}>
      {[1, 2, 3, 4, 5].map(n => {
        const star = (
          <Icon
            name="star"
            size={size}
            color={n <= value ? colors.star : colors.borderMuted}
            fill={n <= value ? colors.star : 'none'}
            strokeWidth={1}
          />
        );
        return onChange ? (
          <button
            key={n}
            type="button"
            role="radio"
            aria-checked={n === value}
            aria-label={`${n} star${n > 1 ? 's' : ''}`}
            onClick={() => onChange(n)}
            className="press"
            style={{ background: 'none', border: 'none', padding: 0, cursor: 'pointer' }}
          >
            {star}
          </button>
        ) : (
          <span key={n}>{star}</span>
        );
      })}
    </span>
  );
}
