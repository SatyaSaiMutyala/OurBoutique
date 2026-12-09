import { colors } from '../../../theme/tokens';
import { initials } from './accountUtils';

type Props = { name: string; src: string; size?: number };

/** Round photo; people added without a photo get their initials on the pink tint. */
export function PersonAvatar({ name, src, size = 50 }: Props) {
  if (src) {
    return (
      <img
        src={src}
        alt=""
        style={{ width: size, height: size, borderRadius: '50%', objectFit: 'cover', flexShrink: 0 }}
      />
    );
  }
  return (
    <span
      aria-hidden="true"
      style={{
        width: size,
        height: size,
        borderRadius: '50%',
        flexShrink: 0,
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        background: colors.tintPink,
        color: colors.primary,
        fontWeight: 700,
        fontSize: size * 0.36,
      }}
    >
      {initials(name)}
    </span>
  );
}
