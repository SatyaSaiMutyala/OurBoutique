import { useState, type Ref } from 'react';
import { TextInput, View, type StyleProp, type TextInputInstance, type TextInputProps, type ViewStyle } from 'react-native';
import { brand, colors, createStyles, fontFamilies } from '../../theme';
import { AppText } from './AppText';

export type TextFieldProps = TextInputProps & {
  label?: string;
  containerStyle?: StyleProp<ViewStyle>;
  /** Lets screens move focus between fields (keyboard "Next"). */
  ref?: Ref<TextInputInstance>;
};

/** Boxed input with a small label above (design: "Your name", "Flat / Floor", tailor instructions). */
export function TextField({ ref, label, containerStyle, style, multiline, onFocus, onBlur, ...rest }: TextFieldProps) {
  const styles = useStyles();
  const [focused, setFocused] = useState(false);
  return (
    <View style={[styles.container, containerStyle]}>
      {label ? (
        <AppText size={12.5} color="textMuted">
          {label}
        </AppText>
      ) : null}
      <TextInput
        ref={ref}
        placeholderTextColor={colors.textPlaceholder}
        selectionColor={brand.plum}
        multiline={multiline}
        onFocus={e => {
          setFocused(true);
          onFocus?.(e);
        }}
        onBlur={e => {
          setFocused(false);
          onBlur?.(e);
        }}
        style={[styles.input, multiline && styles.multiline, focused && styles.focused, style]}
        maxFontSizeMultiplier={1.3}
        accessibilityLabel={label}
        {...rest}
      />
    </View>
  );
}

const useStyles = createStyles(({ s, fs }) => ({
  container: { gap: s(6) },
  input: {
    height: s(44),
    borderRadius: s(12),
    borderWidth: 1,
    borderColor: brand.cardBorder,
    paddingHorizontal: s(12),
    fontFamily: fontFamilies.medium,
    fontSize: fs(15),
    color: colors.text,
    backgroundColor: colors.white,
  },
  multiline: { height: undefined, minHeight: s(60), paddingTop: s(12), paddingBottom: s(12), textAlignVertical: 'top', lineHeight: fs(21) },
  focused: { borderColor: brand.plum },
}));
