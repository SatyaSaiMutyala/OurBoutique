import { type StyleProp, type ViewStyle } from 'react-native';
import { AppText, PressableScale } from '../common';
import { brand, colors, createStyles } from '../../theme';

export type PillChipProps = {
  label: string;
  selected?: boolean;
  onPress?: () => void;
  /** bold = size presets (Custom · S · M · L); regular = suggestion chips (+ Add lining). */
  weight?: 'regular' | 'bold';
  style?: StyleProp<ViewStyle>;
};

/** Small outline pill on the lavender cards; solid plum when selected. */
export function PillChip({ label, selected, onPress, weight = 'bold', style }: PillChipProps) {
  const styles = useStyles();
  return (
    <PressableScale
      onPress={onPress}
      disabled={!onPress}
      accessibilityLabel={label}
      accessibilityState={{ selected: !!selected }}
      style={[styles.pill, weight === 'regular' && styles.regular, selected && styles.selected, style]}
    >
      <AppText size={12} weight={weight} color={selected ? 'white' : brand.plum}>
        {label}
      </AppText>
    </PressableScale>
  );
}

const useStyles = createStyles(({ s }) => ({
  pill: {
    paddingVertical: s(4),
    paddingHorizontal: s(11),
    borderRadius: 999,
    borderWidth: 1,
    borderColor: brand.cardBorder,
    backgroundColor: colors.white,
  },
  regular: { paddingVertical: s(5) },
  selected: { borderColor: brand.plum, backgroundColor: brand.plum },
}));
