import type { ReactNode } from 'react';
import type { ImageSourcePropType, StyleProp, ViewStyle } from 'react-native';
import { createStyles } from '../../theme';
import { AppText } from './AppText';
import { IconTile, type IconTileProps } from './IconTile';
import { PressableScale } from './PressableScale';
import type { IconName } from './Icon';

export type ActionTileProps = {
  label: string;
  onPress?: () => void;
  icon?: IconName;
  image?: ImageSourcePropType;
  glyph?: ReactNode;
  tileSize?: number;
  tileRadius?: number;
  tint?: IconTileProps['tint'];
  iconColor?: IconTileProps['iconColor'];
  badge?: string | number;
  labelSize?: number;
  style?: StyleProp<ViewStyle>;
};

/** Tile + caption underneath (categories, quick actions, account shortcuts, share actions). */
export function ActionTile({
  label,
  onPress,
  icon,
  image,
  glyph,
  tileSize = 50,
  tileRadius = 16,
  tint,
  iconColor,
  badge,
  labelSize = 12,
  style,
}: ActionTileProps) {
  const styles = useStyles();
  return (
    <PressableScale onPress={onPress} disabled={!onPress} accessibilityLabel={label} style={[styles.base, style]}>
      <IconTile
        icon={icon}
        image={image}
        glyph={glyph}
        size={tileSize}
        radius={tileRadius}
        tint={tint}
        iconColor={iconColor}
        badge={badge}
      />
      <AppText size={labelSize} weight="semibold" align="center" lineHeight={labelSize * 1.2}>
        {label}
      </AppText>
    </PressableScale>
  );
}

const useStyles = createStyles(({ s }) => ({
  base: { alignItems: 'center', gap: s(7) },
}));
