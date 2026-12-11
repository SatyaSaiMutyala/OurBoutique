import type { CSSProperties, ElementType, ReactNode } from 'react';
import { app, appColor } from '../theme';

export type AppTextWeight = 'regular' | 'medium' | 'semibold' | 'bold' | 'extrabold';

const WEIGHT: Record<AppTextWeight, number> = { regular: 400, medium: 500, semibold: 600, bold: 700, extrabold: 800 };

export type AppTextProps = {
  children?: ReactNode;
  /** Design font size in px (same numbers as the app). */
  size?: number;
  weight?: AppTextWeight;
  /** App colour token (see mobile/theme) or any CSS colour. */
  color?: string;
  align?: CSSProperties['textAlign'];
  lineHeight?: number;
  letterSpacing?: number;
  family?: 'sans' | 'serif' | 'script';
  strike?: boolean;
  underline?: boolean;
  /** Clamp to N lines with an ellipsis. */
  lines?: number;
  as?: ElementType;
  className?: string;
  style?: CSSProperties;
  id?: string;
};

/** Text primitive of the phone UI — mirrors the app's <AppText>. Block-level by default. */
export function AppText({
  children,
  size = 14,
  weight = 'regular',
  color = 'text',
  align,
  lineHeight,
  letterSpacing,
  family = 'sans',
  strike,
  underline,
  lines,
  as: Tag = 'div',
  className,
  style,
  id,
}: AppTextProps) {
  const clamp: CSSProperties | undefined = lines
    ? lines === 1
      ? { whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }
      : { display: '-webkit-box', WebkitLineClamp: lines, WebkitBoxOrient: 'vertical', overflow: 'hidden' }
    : undefined;
  return (
    <Tag
      id={id}
      className={className}
      style={{
        margin: 0,
        fontFamily: app.fonts[family],
        fontSize: size,
        fontWeight: family === 'script' ? 400 : WEIGHT[weight],
        color: appColor(color),
        textAlign: align,
        lineHeight: lineHeight ? `${lineHeight}px` : 1.3,
        letterSpacing,
        textDecoration: strike ? 'line-through' : underline ? 'underline' : undefined,
        minWidth: 0,
        ...clamp,
        ...style,
      }}
    >
      {children}
    </Tag>
  );
}
