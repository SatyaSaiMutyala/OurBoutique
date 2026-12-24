import { useState } from 'react';
import { TextInput, View } from 'react-native';
import { brand, colors, createStyles } from '../../theme';
import { AppText } from '../common';

export type OtpInputProps = { value: string; onChange: (digits: string) => void; onSubmit: () => void; length?: number };

/**
 * Row of OTP digit boxes driven by one real one-time-code input laid over them, so SMS autofill
 * (iOS + Android) and the phone's numeric keypad work.
 * Active box = plum border, filled = pink tint, empty = soft lavender.
 */
export function OtpInput({ value, onChange, onSubmit, length = 4 }: OtpInputProps) {
  const styles = useStyles();
  const [focused, setFocused] = useState(false);
  return (
    <View>
      <View style={styles.row} accessibilityElementsHidden importantForAccessibility="no-hide-descendants">
        {Array.from({ length }, (_, i) => {
          const digit = value[i] ?? '';
          return (
            <View key={i} style={[styles.box, !!digit && styles.filled, focused && i === value.length && styles.active]}>
              <AppText size={26} weight="bold" color={brand.plum}>
                {digit}
              </AppText>
            </View>
          );
        })}
      </View>
      <TextInput
        value={value}
        onChangeText={text => onChange(text.replace(/\D/g, '').slice(0, length))}
        onFocus={() => setFocused(true)}
        onBlur={() => setFocused(false)}
        onSubmitEditing={onSubmit}
        autoFocus
        caretHidden
        keyboardType="number-pad"
        textContentType="oneTimeCode"
        autoComplete="one-time-code"
        returnKeyType="done"
        maxLength={length}
        accessibilityLabel={`${length}-digit one-time password`}
        style={styles.input}
      />
    </View>
  );
}

const useStyles = createStyles(({ s }) => ({
  row: { flexDirection: 'row', gap: s(12) },
  box: {
    flex: 1,
    height: s(60),
    borderRadius: s(16),
    borderWidth: 1.5,
    borderColor: brand.cardBorder,
    backgroundColor: brand.lavenderCard,
    alignItems: 'center',
    justifyContent: 'center',
  },
  filled: { borderColor: colors.borderAccent, backgroundColor: brand.pinkCard },
  active: { borderWidth: 2, borderColor: brand.plum, backgroundColor: colors.surface },
  /** Invisible but touchable (opacity 0 would block touches on iOS). */
  input: { position: 'absolute', top: 0, right: 0, bottom: 0, left: 0, padding: 0, opacity: 0.02, color: colors.transparent },
}));
