import { View, type StyleProp, type ViewStyle } from 'react-native';
import { AppText, IconTile, PressableScale, Radio } from '../common';
import { brand, createStyles } from '../../theme';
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
      style={[styles.row, divider && styles.divider, selected && styles.selected, style]}
    >
      <IconTile
        size={40}
        radius={12}
        tint={option.tint}
        glyph={<AppText size={18}>{option.emoji}</AppText>}
      />
      <View style={styles.text}>
        <AppText size={15} weight="bold" color={brand.heading}>
          {option.label}
        </AppText>
        <AppText size={12.5} color="textMuted">
          {option.subtitle}
        </AppText>
      </View>
      <AppText size={14} weight="bold" color={option.priceColor}>
        {option.price}
      </AppText>
      <Radio selected={selected} color={brand.plum} />
    </PressableScale>
  );
}

const useStyles = createStyles(({ s }) => ({
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: s(14),
    paddingVertical: s(12),
    paddingHorizontal: s(14),
  },
  divider: { borderTopWidth: 1, borderTopColor: brand.cardBorder },
  selected: { backgroundColor: brand.pinkCard },
  text: { flex: 1 },
}));
