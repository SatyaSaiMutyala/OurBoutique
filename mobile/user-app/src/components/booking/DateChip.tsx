import { type StyleProp, type ViewStyle } from 'react-native';
import { AppText, PressableScale } from '../common';
import { brand, colors, createStyles } from '../../theme';

export type DateChipProps = {
  weekday: string;
  day: number | string;
  caption: string;
  selected?: boolean;
  onPress?: () => void;
  style?: StyleProp<ViewStyle>;
};

/** Mon / 1 / Today date pill — filled brand colour when selected. */
export function DateChip({ weekday, day, caption, selected, onPress, style }: DateChipProps) {
  const styles = useStyles();
  const fg = selected ? 'white' : brand.text;
  return (
    <PressableScale
      onPress={onPress}
      accessibilityRole="radio"
      accessibilityLabel={`${weekday} ${day} ${caption}`}
      accessibilityState={{ selected: !!selected }}
      style={[styles.chip, selected && styles.selected, style]}
    >
      <AppText size={11.5} color={fg}>
        {weekday}
      </AppText>
      <AppText size={18} weight="bold" color={fg}>
        {day}
      </AppText>
      <AppText size={10} color={fg}>
        {caption}
      </AppText>
    </PressableScale>
  );
}

const useStyles = createStyles(({ s, shadows }) => ({
  chip: {
    alignItems: 'center',
    gap: 1,
    paddingVertical: s(10),
    borderRadius: s(14),
    borderWidth: 1.5,
    borderColor: brand.cardBorder,
    backgroundColor: colors.surface,
  },
  selected: { borderColor: brand.plum, backgroundColor: brand.plum, ...shadows.button },
}));
