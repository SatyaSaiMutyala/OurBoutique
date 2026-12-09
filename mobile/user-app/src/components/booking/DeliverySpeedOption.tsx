import { View, type StyleProp, type ViewStyle } from 'react-native';
import { AppText, IconTile, PressableScale, Radio } from '../common';
import { colors, createStyles } from '../../theme';
import type { DeliverySpeed } from '../../data/booking';

export type DeliverySpeedOptionProps = {
  option: DeliverySpeed;
  selected: boolean;
  onPress: () => void;
  /** Hairline above the row (default true — design separates every option). */
  divider?: boolean;
  style?: StyleProp<ViewStyle>;
};

/** Radio row: emoji tile · name & ETA · price · radio (Standard / Fastrack). */
export function DeliverySpeedOption({ option, selected, onPress, divider = true, style }: DeliverySpeedOptionProps) {
  const styles = useStyles();
  return (
    <PressableScale
      onPress={onPress}
      activeScale={0.99}
      accessibilityRole="radio"
      accessibilityLabel={`${option.label}, ${option.subtitle}, ${option.price}`}
      accessibilityState={{ selected }}
      style={[styles.row, divider && styles.divider, style]}
    >
      <IconTile
        size={40}
        radius={12}
        tint={option.tint}
        glyph={<AppText size={18}>{option.emoji}</AppText>}
      />
      <View style={styles.text}>
        <AppText size={15} weight="bold">
          {option.label}
        </AppText>
        <AppText size={12.5} color="textMuted">
          {option.subtitle}
        </AppText>
      </View>
      <AppText size={14} weight="bold" color={option.priceColor}>
        {option.price}
      </AppText>
      <Radio selected={selected} />
    </PressableScale>
  );
}

const useStyles = createStyles(({ s }) => ({
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: s(14),
    paddingVertical: s(12),
    paddingHorizontal: s(16),
    backgroundColor: colors.surface,
  },
  divider: { borderTopWidth: 1, borderTopColor: colors.border },
  text: { flex: 1 },
}));
