import { useState } from 'react';
import { TextInput, View } from 'react-native';
import { brand, colors, createStyles } from '../../theme';
import { AppText, Icon, PressableScale } from '../common';

type Props = {
  value: string;
  onChange: (text: string) => void;
  placeholder: string;
  label: string;
  onOpenFilters: () => void;
  /** Ticked filters (badge on the pill). */
  activeCount?: number;
};

/** Rounded search field + outline "Filters" pill (Tailoring and Boutiques). */
export function SearchFilterBar({ value, onChange, placeholder, label, onOpenFilters, activeCount = 0 }: Props) {
  const styles = useStyles();
  const [focused, setFocused] = useState(false);
  return (
    <View style={styles.row}>
      <View style={[styles.field, focused && styles.fieldFocused]}>
        <Icon name="search" size={21} color={brand.text} strokeWidth={1.9} />
        <TextInput
          value={value}
          onChangeText={onChange}
          onFocus={() => setFocused(true)}
          onBlur={() => setFocused(false)}
          placeholder={placeholder}
          placeholderTextColor={colors.textSubtle}
          accessibilityLabel={label}
          returnKeyType="search"
          autoCorrect={false}
          selectionColor={brand.magenta}
          maxFontSizeMultiplier={1.2}
          style={styles.input}
        />
      </View>
      <PressableScale onPress={onOpenFilters} accessibilityLabel={activeCount ? `Filters, ${activeCount} applied` : 'Filters'} style={styles.filters}>
        <Icon name="filter" size={18} color={brand.plum} strokeWidth={2} />
        <AppText size={15} weight="bold" color={brand.plum}>
          Filters
        </AppText>
        {activeCount > 0 ? (
          <View style={styles.badge}>
            <AppText size={11} weight="bold" color="white" maxFontSizeMultiplier={1}>
              {activeCount}
            </AppText>
          </View>
        ) : null}
      </PressableScale>
    </View>
  );
}

const useStyles = createStyles(({ s, fs, fonts }) => ({
  row: { flexDirection: 'row', alignItems: 'center', gap: s(9) },
  field: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    gap: s(10),
    height: s(44),
    paddingHorizontal: s(14),
    borderRadius: 999,
    borderWidth: 1.3,
    borderColor: '#E2DAE6',
    backgroundColor: colors.surface,
  },
  fieldFocused: { borderColor: brand.magenta },
  input: { flex: 1, height: '100%', padding: 0, fontFamily: fonts.regular, fontSize: fs(14), color: brand.text },
  filters: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: s(6),
    height: s(44),
    paddingHorizontal: s(15),
    borderRadius: 999,
    borderWidth: 1.3,
    borderColor: '#E7B9D6',
    backgroundColor: colors.surface,
  },
  badge: {
    position: 'absolute',
    top: -s(5),
    right: -s(3),
    minWidth: s(18),
    height: s(18),
    paddingHorizontal: s(4),
    borderRadius: s(9),
    backgroundColor: brand.badge,
    borderWidth: 1.5,
    borderColor: colors.white,
    alignItems: 'center',
    justifyContent: 'center',
  },
}));
