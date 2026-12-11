import type { CSSProperties } from 'react';
import { app } from '../../../theme';

type Props = {
  src: string;
  /** Design size in px. */
  size?: number;
  /** Ring around the photo. */
  borderColor?: string;
  borderWidth?: number;
  alt?: string;
  style?: CSSProperties;
};

/** Round photo — the app's <Avatar>. Decorative by default. */
export function Avatar({ src, size = 40, borderColor, borderWidth = 2, alt = '', style }: Props) {
  return (
    <img
      src={src}
      alt={alt}
      width={size}
      height={size}
      style={{
        width: size,
        height: size,
        flex: `0 0 ${size}px`,
        borderRadius: '50%',
        objectFit: 'cover',
        background: app.colors.tintPink,
        border: borderColor ? `${borderWidth}px solid ${borderColor}` : 'none',
        boxSizing: 'border-box',
        display: 'block',
        ...style,
      }}
    />
  );
}
