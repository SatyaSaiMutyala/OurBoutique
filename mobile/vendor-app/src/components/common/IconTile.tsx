import type { ReactNode } from 'react';
import { Image, View, type ImageSourcePropType, type StyleProp, type ViewStyle } from 'react-native';
import { colors, createStyles, type ColorToken } from '../../theme';
import { useResponsive } from '../../hooks/useResponsive';
import { Icon, type IconName } from './Icon';
import { AppText } from './AppText';

export type IconTileProps = {
  icon?: IconName;
  image?: ImageSourcePropType;
  /** Emoji / custom glyph */
  glyph?: ReactNode;
  /** Design size in px (square). */
  size?: number;
  radius?: number;
  iconSize?: number;
  tint?: ColorToken | (string & {});
  iconColor?: ColorToken | (string & {});
  strokeWidth?: number;
  /** Small count badge at the top-right corner. */
  badge?: string | number;
  style?: StyleProp<ViewStyle>;
};

const resolve = (c: string) => (colors as Record<string, string>)[c] ?? c;

/** Rounded square holding an icon, photo or emoji — the design's most repeated element. */
export function IconTile({
  icon,
  image,
  glyph,
  size = 50,
  radius = 16,
  iconSize,
  tint = 'tintPink',
  iconColor = 'primary',
  strokeWidth = 1.9,
  badge,
  style,
}: IconTileProps) {
  const { s } = useResponsive();
  const styles = useStyles();
  const box = { width: s(size), height: s(size), borderRadius: s(radius), backgroundColor: resolve(tint) };
  return (
    <View style={[styles.tile, box, style]}>
      {image ? (
        <Image source={image} style={[{ width: s(size), height: s(size), borderRadius: s(radius) }]} resizeMode="cover" />
      ) : icon ? (
        <Icon name={icon} size={iconSize ?? Math.round(size * 0.48)} color={iconColor} strokeWidth={strokeWidth} />
      ) : (
        glyph
      )}
      {badge !== undefined && (
        <View style={styles.badge}>
          <View style={styles.badgeInner}>
            <AppText size={9.5} weight="bold" color="white">
              {badge}
            </AppText>
          </View>
        </View>
      )}
    </View>
  );
}

const useStyles = createStyles(({ s }) => ({
  tile: { alignItems: 'center', justifyContent: 'center' },
  badge: { position: 'absolute', top: -s(6), right: -s(8) },
  badgeInner: { backgroundColor: colors.accent, borderRadius: s(8), paddingHorizontal: s(6), paddingVertical: s(1) },
}));
