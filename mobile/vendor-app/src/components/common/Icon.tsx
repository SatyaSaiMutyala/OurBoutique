import Svg, { Path } from 'react-native-svg';
import { colors, type ColorToken } from '../../theme';
import { useResponsive } from '../../hooks/useResponsive';
import { iconPaths, type IconName } from './iconPaths';

export type { IconName };

export type IconProps = {
  name: IconName;
  /** Design size in px (scaled responsively). */
  size?: number;
  color?: ColorToken | (string & {});
  /** Fill colour; defaults to none (outline icon). */
  fill?: ColorToken | (string & {});
  strokeWidth?: number;
  /** Disable responsive scaling (e.g. inside an already-scaled box). */
  fixedSize?: boolean;
};

const resolve = (c?: string) => (c ? ((colors as Record<string, string>)[c] ?? c) : undefined);

export function Icon({ name, size = 22, color = 'primary', fill, strokeWidth = 1.9, fixedSize }: IconProps) {
  const { s } = useResponsive();
  const px = fixedSize ? size : s(size);
  return (
    <Svg width={px} height={px} viewBox="0 0 24 24">
      <Path
        d={iconPaths[name]}
        stroke={resolve(color)}
        strokeWidth={strokeWidth}
        strokeLinecap="round"
        strokeLinejoin="round"
        fill={resolve(fill) ?? 'none'}
      />
    </Svg>
  );
}
