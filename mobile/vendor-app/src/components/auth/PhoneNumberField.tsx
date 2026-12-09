import { View, type StyleProp, type ViewStyle } from 'react-native';
import { colors, createStyles } from '../../theme';
import { formatPhone } from '../../utils/format';
import { AppText, Icon } from '../common';
import { BlinkingCaret, PopIn } from '../animations';

export type PhoneNumberFieldProps = {
  /** Raw digits (typed on <NumericKeypad/>). */
  value: string;
  countryCode?: string;
  /** Emoji flag shown before the country code. */
  flag?: string;
  /** Digits required for a valid number (default 10). */
  maxLength?: number;
  /** Show the blinking caret (default true). */
  focused?: boolean;
  style?: StyleProp<ViewStyle>;
};

/**
 * Underlined mobile-number display: flag + code | 98765 43210▍ ✓
 * The green check pops in once the number is complete.
 */
export function PhoneNumberField({
  value,
  countryCode = '+91',
  flag = '🇮🇳',
  maxLength = 10,
  focused = true,
  style,
}: PhoneNumberFieldProps) {
  const styles = useStyles();
  const valid = value.length === maxLength;

  return (
    <View
      style={[styles.row, style]}
      accessible
      accessibilityLabel={`Mobile number ${countryCode} ${value || 'empty'}`}
    >
      <View style={styles.code}>
        <AppText size={20} weight="semibold">
          {`${flag} ${countryCode}`}
        </AppText>
      </View>
      <View style={styles.divider} />
      <View style={styles.number}>
        <AppText size={22} weight="semibold" letterSpacing={1} numberOfLines={1}>
          {formatPhone(value)}
        </AppText>
        {focused && <BlinkingCaret height={22} style={styles.caret} />}
      </View>
      {valid && (
        <PopIn style={styles.check}>
          <Icon name="check" size={13} color="white" strokeWidth={3} />
        </PopIn>
      )}
    </View>
  );
}

const useStyles = createStyles(({ s }) => ({
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: s(12),
    borderBottomWidth: 2,
    borderBottomColor: colors.primary,
    paddingBottom: s(10),
  },
  code: { flexDirection: 'row', alignItems: 'center' },
  divider: { width: 1, height: s(26), backgroundColor: colors.border },
  number: { flex: 1, flexDirection: 'row', alignItems: 'center', minHeight: s(28) },
  caret: { marginLeft: s(2) },
  check: {
    width: s(22),
    height: s(22),
    borderRadius: s(11),
    backgroundColor: colors.success,
    alignItems: 'center',
    justifyContent: 'center',
  },
}));
