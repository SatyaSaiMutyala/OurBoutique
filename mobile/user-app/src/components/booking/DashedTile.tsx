import { View, type StyleProp, type ViewStyle } from 'react-native';
import { AppText, Icon, PressableScale, type IconName } from '../common';
import { Bounce } from '../animations';
import { brand, colors, createStyles } from '../../theme';

export type DashedTileProps = {
  icon: IconName;
  label?: string;
  accessibilityLabel?: string;
  onPress?: () => void;
  iconSize?: number;
  strokeWidth?: number;
  /** Gentle bounce of the icon (design class "bounce"). */
  animateIcon?: boolean;
  style?: StyleProp<ViewStyle>;
};

/** Dashed pink outline tile for "add" / "upload" affordances. Size it with `style`. */
export function DashedTile({
  icon,
  label,
  accessibilityLabel,
  onPress,
  iconSize = 22,
  strokeWidth = 2.2,
  animateIcon,
  style,
}: DashedTileProps) {
  const styles = useStyles();
  const glyph = <Icon name={icon} size={iconSize} color={brand.plum} strokeWidth={strokeWidth} />;
  return (
    <PressableScale onPress={onPress} accessibilityLabel={accessibilityLabel ?? label} style={[styles.tile, style]}>
      {animateIcon ? <Bounce>{glyph}</Bounce> : <View>{glyph}</View>}
      {label ? (
        <AppText size={12} weight="bold" color={brand.plum}>
          {label}
        </AppText>
      ) : null}
    </PressableScale>
  );
}

const useStyles = createStyles(({ s }) => ({
  tile: {
    alignItems: 'center',
    justifyContent: 'center',
    gap: s(4),
    borderRadius: s(14),
    borderWidth: 1.5,
    borderStyle: 'dashed',
    borderColor: '#E7A6CB',
    backgroundColor: colors.white,
  },
}));
