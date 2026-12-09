import { type StyleProp, type ViewStyle } from 'react-native';
import { AppText, PressableScale } from '../common';
import { colors, createStyles } from '../../theme';

export type PillChipProps = {
  label: string;
  selected?: boolean;
  onPress?: () => void;
  /** bold = size presets (Custom · S · M · L); regular = suggestion chips (+ Add lining). */
  weight?: 'regular' | 'bold';
  style?: StyleProp<ViewStyle>;
};

/** Small borderless pill: soft pink by default, solid brand colour when selected. */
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
      <AppText size={12} weight={weight} color={selected ? 'white' : 'text'}>
        {label}
      </AppText>
    </PressableScale>
  );
}

const useStyles = createStyles(({ s }) => ({
  pill: {
    paddingVertical: s(4),
    paddingHorizontal: s(10),
    borderRadius: s(14),
    backgroundColor: colors.tintPinkSoft,
  },
  regular: { paddingVertical: s(5) },
  selected: { backgroundColor: colors.primary },
}));
