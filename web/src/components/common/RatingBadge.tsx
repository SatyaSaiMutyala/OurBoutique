import { brand, colors } from '../../theme/tokens';
import { Icon } from './Icon';

/** "★ 4.8" rating pill of the redesign (gold star on a soft pink tile). */
export function RatingBadge({ value, size = 'md' }: { value: number; size?: 'sm' | 'md' }) {
  return (
    <span
      aria-label={`Rated ${value} out of 5`}
      style={{
        display: 'inline-flex',
        alignItems: 'center',
        gap: 3,
        padding: size === 'md' ? '3px 8px' : '2px 6px',
        borderRadius: 999,
        background: brand.tagBg,
        color: brand.heading,
        fontWeight: 700,
        fontSize: size === 'md' ? 13 : 12,
        flexShrink: 0,
      }}
    >
      <Icon name="star" size={size === 'md' ? 13 : 12} color={brand.star} fill={brand.star} strokeWidth={1.2} />
      {value.toFixed(1)}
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
            color={n <= value ? brand.star : colors.borderMuted}
            fill={n <= value ? brand.star : 'none'}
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
