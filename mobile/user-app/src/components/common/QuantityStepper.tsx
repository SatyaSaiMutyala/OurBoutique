import { View } from 'react-native';
import { colors, createStyles } from '../../theme';
import { AppText } from './AppText';
import { GradientView } from './GradientView';
import { PressableScale } from './PressableScale';

export type QuantityStepperProps = {
  value: number;
  onChange: (value: number) => void;
  min?: number;
  max?: number;
  step?: number;
  /** Formats the displayed value, e.g. v => `${v}"`. */
  format?: (value: number) => string;
  /** solid = brand gradient (cart qty), soft = pink outline (measurements). */
  variant?: 'solid' | 'soft';
  accessibilityLabel?: string;
};

/** − value + control. */
export function QuantityStepper({
  value,
  onChange,
  min = 0,
  max = 99,
  step = 1,
  format = v => String(v),
  variant = 'soft',
  accessibilityLabel,
}: QuantityStepperProps) {
  const styles = useStyles();
  const dec = () => onChange(Math.max(min, value - step));
  const inc = () => onChange(Math.min(max, value + step));
  const solid = variant === 'solid';
  const fg = solid ? colors.white : colors.primary;

  const body = (
    <View style={styles.row}>
      <PressableScale onPress={dec} accessibilityLabel={`Decrease ${accessibilityLabel ?? ''}`} style={[styles.btn, !solid && styles.softBtn]} hitSlop={4}>
        <AppText size={16} weight="bold" color={fg}>−</AppText>
      </PressableScale>
      <View style={[styles.value, !solid && styles.softValue]}>
        <AppText size={solid ? 15 : 15} weight="bold" color={solid ? 'white' : 'text'}>
          {format(value)}
        </AppText>
      </View>
      <PressableScale onPress={inc} accessibilityLabel={`Increase ${accessibilityLabel ?? ''}`} style={[styles.btn, !solid && styles.softBtn]} hitSlop={4}>
        <AppText size={16} weight="bold" color={fg}>+</AppText>
      </PressableScale>
    </View>
  );

  return solid ? (
    <GradientView gradient="button" style={styles.solidWrap}>
      {body}
    </GradientView>
  ) : (
    <View style={styles.softWrap}>{body}</View>
  );
}

const useStyles = createStyles(({ s }) => ({
  row: { flexDirection: 'row', alignItems: 'center' },
  solidWrap: { borderRadius: s(10), height: s(34), justifyContent: 'center', paddingHorizontal: s(4) },
  softWrap: { borderRadius: s(10), borderWidth: 1, borderColor: colors.border, overflow: 'hidden', height: s(34) },
  btn: { width: s(28), height: s(34), alignItems: 'center', justifyContent: 'center' },
  softBtn: { backgroundColor: colors.surfaceSelected, width: s(32) },
  value: { minWidth: s(24), alignItems: 'center', justifyContent: 'center', paddingHorizontal: s(4) },
  softValue: { minWidth: s(56), height: s(34), backgroundColor: colors.white },
}));
