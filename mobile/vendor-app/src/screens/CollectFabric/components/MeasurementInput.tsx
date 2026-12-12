import { useState, type Ref } from 'react';
import { TextInput, View, type TextInputInstance } from 'react-native';
import { colors, createStyles, fontFamilies } from '../../../theme';
import { AppText, PressableScale } from '../../../components/common';
import { MEASUREMENT_UNIT } from '../../../contract';
import { isOutOfRange, sanitizeInches } from '../../../utils';

type Props = {
  label: string;
  /** "Priya" — used in accessibility labels. */
  person: string;
  value: string;
  onChange: (text: string) => void;
  /** −/+ by half an inch. */
  onStep: (direction: 1 | -1) => void;
  ref?: Ref<TextInputInstance>;
  /** Keyboard "Next" (Android) moves to the following field; the last one closes the keyboard. */
  onSubmit?: () => void;
  last?: boolean;
};

/** One measurement: label, then − [ 36.5 in ] + with a decimal keyboard. */
export function MeasurementInput({ ref, label, person, value, onChange, onStep, onSubmit, last }: Props) {
  const styles = useStyles();
  const [focused, setFocused] = useState(false);
  const invalid = isOutOfRange(value);

  return (
    <View style={styles.root}>
      <AppText size={12} color={invalid ? 'accentDark' : 'textMuted'} numberOfLines={1}>
        {label}
      </AppText>
      <View style={[styles.box, focused && styles.focused, invalid && styles.invalid]}>
        <PressableScale onPress={() => onStep(-1)} accessibilityLabel={`Decrease ${person} ${label}`} hitSlop={4} style={styles.btn}>
          <AppText size={17} weight="bold" color="primary">
            −
          </AppText>
        </PressableScale>
        <View style={styles.field}>
          <TextInput
            ref={ref}
            value={value}
            onChangeText={t => onChange(sanitizeInches(t))}
            keyboardType="decimal-pad"
            inputMode="decimal"
            returnKeyType={last ? 'done' : 'next'}
            submitBehavior={last ? 'blurAndSubmit' : 'submit'}
            onSubmitEditing={onSubmit}
            onFocus={() => setFocused(true)}
            onBlur={() => setFocused(false)}
            placeholder="–"
            placeholderTextColor={colors.textPlaceholder}
            selectionColor={colors.accent}
            maxLength={5}
            maxFontSizeMultiplier={1.3}
            accessibilityLabel={`${person} ${label} in inches`}
            style={styles.input}
          />
          <AppText size={12} color="textSubtle">
            {MEASUREMENT_UNIT}
          </AppText>
        </View>
        <PressableScale onPress={() => onStep(1)} accessibilityLabel={`Increase ${person} ${label}`} hitSlop={4} style={styles.btn}>
          <AppText size={17} weight="bold" color="primary">
            +
          </AppText>
        </PressableScale>
      </View>
    </View>
  );
}

const useStyles = createStyles(({ s, fs }) => ({
  root: { gap: s(6) },
  box: {
    flexDirection: 'row',
    alignItems: 'center',
    height: s(42),
    borderRadius: s(10),
    borderWidth: 1,
    borderColor: colors.border,
    backgroundColor: colors.white,
    overflow: 'hidden',
  },
  focused: { borderColor: colors.accent },
  invalid: { borderColor: colors.accentDark },
  btn: { width: s(36), height: '100%', alignItems: 'center', justifyContent: 'center', backgroundColor: colors.surfaceSelected },
  field: { flex: 1, flexDirection: 'row', alignItems: 'center', justifyContent: 'center', paddingHorizontal: s(4) },
  input: {
    minWidth: s(36),
    flexShrink: 1,
    paddingVertical: 0,
    paddingHorizontal: s(2),
    textAlign: 'center',
    fontFamily: fontFamilies.bold,
    fontSize: fs(15),
    color: colors.text,
  },
}));
