import { View } from 'react-native';
import { colors, createStyles } from '../../theme';
import { AppText, PressableScale, Radio } from '../common';

/** Selected row background from the design (#FFF7FA — slightly lighter than surfaceSelected). */
const SELECTED_ROW_BG = colors.surfaceSelectedSoft;

export type PaymentMethodOptionProps = {
  label: string;
  subtitle: string;
  /** Short brand glyph shown in the logo tile ("Pe", "G", "₹"). */
  glyph: string;
  tint: string;
  glyphColor: string;
  selected: boolean;
  onPress: () => void;
  /** Radio colour (design uses purple on the pay screen). */
  accentColor?: string;
};

/** Selectable payment method row: logo tile · name/subtitle · radio. */
export function PaymentMethodOption({
  label,
  subtitle,
  glyph,
  tint,
  glyphColor,
  selected,
  onPress,
  accentColor = colors.purple,
}: PaymentMethodOptionProps) {
  const styles = useStyles();
  return (
    <PressableScale
      onPress={onPress}
      activeScale={0.99}
      accessibilityRole="radio"
      accessibilityState={{ selected }}
      accessibilityLabel={`${label}, ${subtitle}`}
      style={[styles.row, selected && styles.selected]}
    >
      <View style={[styles.tile, { backgroundColor: tint }]}>
        <AppText size={13} weight="extrabold" color={glyphColor}>
          {glyph}
        </AppText>
      </View>
      <View style={styles.text}>
        <AppText size={15} weight="bold" numberOfLines={1}>
          {label}
        </AppText>
        <AppText size={12} color="textMuted" numberOfLines={1}>
          {subtitle}
        </AppText>
      </View>
      <Radio selected={selected} color={accentColor} />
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
    borderTopWidth: 1,
    borderTopColor: colors.border,
    backgroundColor: colors.surface,
  },
  selected: { backgroundColor: SELECTED_ROW_BG },
  tile: { width: s(40), height: s(40), borderRadius: s(12), alignItems: 'center', justifyContent: 'center' },
  text: { flex: 1 },
}));
