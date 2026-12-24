import type { ReactNode } from 'react';
import { View } from 'react-native';
import { brand, colors, createStyles } from '../../theme';
import { PressableScale } from '../common/PressableScale';

type Props = {
  checked: boolean;
  onSelect: () => void;
  /** Accessible name ("Home", "PhonePe"). */
  label: string;
  /** Leading tile (icon / logo). */
  leading?: ReactNode;
  children: ReactNode;
};

/** Selectable card with a radio (address / payment method). Selected = pink tint + plum ring. */
export function RadioCard({ checked, onSelect, label, leading, children }: Props) {
  const styles = useStyles();
  return (
    <PressableScale onPress={onSelect} accessibilityRole="radio" accessibilityState={{ checked }} accessibilityLabel={label} style={[styles.card, checked && styles.cardOn]}>
      {leading}
      <View style={styles.body}>{children}</View>
      <View style={[styles.radio, checked && styles.radioOn]}>{checked ? <View style={styles.dot} /> : null}</View>
    </PressableScale>
  );
}

const useStyles = createStyles(({ s, shadows }) => ({
  card: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: s(12),
    paddingVertical: s(12),
    paddingHorizontal: s(14),
    borderRadius: s(16),
    borderWidth: 1.5,
    borderColor: brand.cardBorder,
    backgroundColor: colors.surface,
    ...shadows.brandCard,
  },
  cardOn: { borderColor: brand.plum, backgroundColor: colors.surfaceSelected },
  body: { flex: 1, minWidth: 0 },
  radio: { width: s(20), height: s(20), borderRadius: s(10), borderWidth: 2, borderColor: brand.stepIdle, alignItems: 'center', justifyContent: 'center' },
  radioOn: { borderColor: brand.plum },
  dot: { width: s(10), height: s(10), borderRadius: s(5), backgroundColor: brand.plum },
}));
