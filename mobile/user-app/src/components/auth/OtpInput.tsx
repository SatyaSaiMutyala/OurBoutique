import { View, type StyleProp, type ViewStyle } from 'react-native';
import { colors, createStyles } from '../../theme';
import { AppText } from '../common';

/** Border of a filled OTP box (design #E7A6BE) — not in theme/colors.ts. */
const FILLED_BORDER = colors.borderAccent;

export type OtpInputProps = {
  /** Digits entered so far. */
  value: string;
  /** Number of boxes (default 4). */
  length?: number;
  /** Highlight the next empty box (default true). */
  showActive?: boolean;
  style?: StyleProp<ViewStyle>;
};

/**
 * Row of OTP digit boxes driven by an external value (typed on <NumericKeypad/>).
 * Active box = brand border, filled = pink tint, empty = soft border.
 */
export function OtpInput({ value, length = 4, showActive = true, style }: OtpInputProps) {
  const styles = useStyles();
  return (
    <View
      style={[styles.row, style]}
      accessible
      accessibilityLabel={`One-time password, ${value.length} of ${length} digits entered`}
    >
      {Array.from({ length }, (_, i) => {
        const digit = value[i] ?? '';
        const active = showActive && i === value.length;
        return (
          <View key={i} style={[styles.box, digit ? styles.filled : null, active ? styles.active : null]}>
            <AppText size={26} weight="bold">
              {digit}
            </AppText>
          </View>
        );
      })}
    </View>
  );
}

const useStyles = createStyles(({ s }) => ({
  row: { flexDirection: 'row', gap: s(12) },
  box: {
    flex: 1,
    height: s(60),
    borderRadius: s(12),
    borderWidth: 2,
    borderColor: colors.borderStrong,
    backgroundColor: colors.white,
    alignItems: 'center',
    justifyContent: 'center',
  },
  filled: { borderColor: FILLED_BORDER, backgroundColor: colors.surfaceSelected },
  active: { borderColor: colors.primary },
}));
