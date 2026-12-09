import { TextInput, View } from 'react-native';
import { Icon } from '../../../components/common';
import { colors, createStyles } from '../../../theme';

type Props = {
  value: string;
  onChangeText: (text: string) => void;
  placeholder?: string;
};

/** White search field sitting inside the gradient header. */
export function BoutiqueSearchBar({ value, onChangeText, placeholder = 'Search boutiques or styles' }: Props) {
  const styles = useStyles();
  return (
    <View style={styles.wrap}>
      <View style={styles.field}>
        <Icon name="search" size={18} color="primary" strokeWidth={2} />
        <TextInput
          value={value}
          onChangeText={onChangeText}
          placeholder={placeholder}
          placeholderTextColor={colors.textSubtle}
          selectionColor={colors.accent}
          accessibilityLabel="Search boutiques"
          returnKeyType="search"
          autoCorrect={false}
          clearButtonMode="while-editing"
          maxFontSizeMultiplier={1.3}
          style={styles.input}
        />
      </View>
    </View>
  );
}

const useStyles = createStyles(({ s, fs, fonts }) => ({
  wrap: { paddingHorizontal: s(16), paddingBottom: s(14) },
  field: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: s(10),
    height: s(44),
    paddingHorizontal: s(14),
    borderRadius: s(12),
    backgroundColor: colors.surface,
  },
  input: { flex: 1, height: '100%', padding: 0, fontFamily: fonts.regular, fontSize: fs(14), color: colors.text },
}));
