import { View } from 'react-native';
import { brand, colors, createStyles } from '../../theme';
import { AppText, PressableScale } from '../common';

export type PaymentMethodOptionProps = {
  label: string;
  subtitle: string;
  /** Short brand glyph shown in the logo tile ("Pe", "G", "₹"). */
  glyph: string;
  tint: string;
  glyphColor: string;
  selected: boolean;
  onPress: () => void;
};

/** Selectable payment method card: logo tile · name / subtitle · plum radio. Selected = magenta border on lavender. */
export function PaymentMethodOption({ label, subtitle, glyph, tint, glyphColor, selected, onPress }: PaymentMethodOptionProps) {
  const styles = useStyles();
  return (
    <PressableScale
      onPress={onPress}
      activeScale={0.99}
      accessibilityRole="radio"
      accessibilityState={{ checked: selected, selected }}
      accessibilityLabel={`${label}, ${subtitle}`}
      style={[styles.row, selected && styles.selected]}
    >
      <View style={[styles.tile, { backgroundColor: tint }]}>
        <AppText size={14} weight="extrabold" color={glyphColor}>
          {glyph}
        </AppText>
      </View>
      <View style={styles.text}>
        <AppText size={15} weight="semibold" color={brand.text} numberOfLines={1}>
          {label}
        </AppText>
        <AppText size={12.5} color={brand.textMuted} numberOfLines={1}>
          {subtitle}
        </AppText>
      </View>
      <View style={[styles.radio, selected && styles.radioOn]}>{selected ? <View style={styles.dot} /> : null}</View>
    </PressableScale>
  );
}

const useStyles = createStyles(({ s, shadows }) => ({
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: s(14),
    paddingVertical: s(12),
    paddingHorizontal: s(14),
    borderRadius: s(14),
    borderWidth: 1.5,
    borderColor: brand.cardBorder,
    backgroundColor: colors.surface,
  },
  selected: { borderColor: brand.magenta, backgroundColor: brand.lavenderCard, ...shadows.brandCard },
  tile: { width: s(42), height: s(42), borderRadius: s(12), alignItems: 'center', justifyContent: 'center' },
  text: { flex: 1, minWidth: 0 },
  radio: { width: s(22), height: s(22), borderRadius: s(11), borderWidth: 2, borderColor: brand.stepIdle, alignItems: 'center', justifyContent: 'center' },
  radioOn: { borderColor: brand.plum },
  dot: { width: s(11), height: s(11), borderRadius: s(6), backgroundColor: brand.plum },
}));
