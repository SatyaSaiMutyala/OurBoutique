import { useState } from 'react';
import { TextInput, View } from 'react-native';
import { brand, colors, createStyles } from '../../theme';
import { formatPhone } from '../../utils/format';
import { PopIn } from '../animations';
import { AppText, Icon } from '../common';

export type PhoneNumberFieldProps = {
  /** Raw digits. */
  value: string;
  onChange: (digits: string) => void;
  onSubmit: () => void;
  countryCode: string;
  /** Emoji flag shown before the country code. */
  flag: string;
  /** Digits required for a valid number. */
  length: number;
};

/** Rounded mobile-number field: flag + code | 98765 43210 ✓, typed on the phone's own keypad (autofill works). */
export function PhoneNumberField({ value, onChange, onSubmit, countryCode, flag, length }: PhoneNumberFieldProps) {
  const styles = useStyles();
  const [focused, setFocused] = useState(false);
  return (
    <View>
      <AppText size={13.5} weight="semibold" color={brand.textMuted} style={styles.label}>
        Mobile number
      </AppText>
      <View style={[styles.box, focused && styles.focused]}>
        <AppText size={17} weight="semibold" color={brand.text}>
          {`${flag} ${countryCode}`}
        </AppText>
        <View style={styles.divider} />
        <TextInput
          value={formatPhone(value)}
          onChangeText={text => {
            const digits = text.replace(/\D/g, '');
            // Autofill gives "+91 98765 43210".
            onChange(digits.length > length && digits.startsWith('91') ? digits.slice(2, 2 + length) : digits.slice(0, length));
          }}
          onFocus={() => setFocused(true)}
          onBlur={() => setFocused(false)}
          onSubmitEditing={onSubmit}
          autoFocus
          keyboardType="number-pad"
          textContentType="telephoneNumber"
          autoComplete="tel"
          returnKeyType="done"
          placeholder="98765 43210"
          placeholderTextColor={colors.textPlaceholder}
          selectionColor={brand.plum}
          maxFontSizeMultiplier={1.2}
          accessibilityLabel="Mobile number"
          style={styles.input}
        />
        {value.length === length ? (
          <PopIn style={styles.check}>
            <Icon name="check" size={13} color="white" strokeWidth={3} />
          </PopIn>
        ) : null}
      </View>
    </View>
  );
}

const useStyles = createStyles(({ s, fs, fonts }) => ({
  label: { marginBottom: s(8) },
  box: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: s(12),
    height: s(56),
    paddingHorizontal: s(16),
    borderRadius: s(16),
    borderWidth: 1.5,
    borderColor: brand.cardBorder,
    backgroundColor: brand.lavenderCard,
  },
  focused: { borderColor: brand.plum, backgroundColor: colors.surface },
  divider: { width: 1, height: s(24), backgroundColor: brand.cardBorder },
  input: { flex: 1, minWidth: 0, alignSelf: 'stretch', padding: 0, fontFamily: fonts.semibold, fontSize: fs(19), letterSpacing: 0.8, color: brand.text },
  check: { width: s(22), height: s(22), borderRadius: s(11), backgroundColor: colors.success, alignItems: 'center', justifyContent: 'center' },
}));
