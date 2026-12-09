import { colors } from '../../../theme/tokens';
import { shortName } from '../utils/measurements';

/** Round person photo; people added on the site have no photo → initial on pink. */
export function PersonAvatar({ name, src, size }: { name: string; src: string; size: number }) {
  if (src) {
    return <img src={src} alt="" style={{ width: size, height: size, borderRadius: '50%', objectFit: 'cover', flexShrink: 0 }} />;
  }
  return (
    <span
      aria-hidden
      style={{
        width: size,
        height: size,
        borderRadius: '50%',
        flexShrink: 0,
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        background: colors.pink100,
        color: colors.primary,
        fontWeight: 700,
        fontSize: size * 0.4,
      }}
    >
      {shortName(name).charAt(0).toUpperCase()}
    </span>
  );
}
