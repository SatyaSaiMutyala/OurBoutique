import { ScrollView, View } from 'react-native';
import { AppText, PressableScale } from '../../../components/common';
import { ResponsiveContainer } from '../../../components/layout';
import { colors, createStyles } from '../../../theme';

/** `count` is left out while the orders load (the chip shows just its name). */
export type FilterChip<K extends string> = { key: K; label: string; count?: number };

type Props<K extends string> = {
  chips: FilterChip<K>[];
  value: K;
  onChange: (key: K) => void;
};

/** White filter band under the header: "All 11 · Due today 2 · Fastrack 1 · Late 0". */
export function FilterChips<K extends string>({ chips, value, onChange }: Props<K>) {
  const styles = useStyles();
  return (
    <View style={styles.band}>
      <ResponsiveContainer>
        <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={styles.row}>
          {chips.map(chip => {
            const selected = chip.key === value;
            const label = chip.count === undefined ? chip.label : `${chip.label} ${chip.count}`;
            return (
              <PressableScale
                key={chip.key}
                onPress={() => onChange(chip.key)}
                accessibilityLabel={label}
                accessibilityState={{ selected }}
                style={[styles.chip, selected && styles.selected]}
              >
                <AppText size={12.5} weight="bold" color={selected ? 'white' : 'text'}>
                  {label}
                </AppText>
              </PressableScale>
            );
          })}
        </ScrollView>
      </ResponsiveContainer>
    </View>
  );
}

const useStyles = createStyles(({ s }) => ({
  band: { backgroundColor: colors.surface, borderBottomWidth: 1, borderBottomColor: colors.border },
  row: { gap: s(8), paddingVertical: s(10), paddingHorizontal: s(16) },
  chip: {
    paddingVertical: s(7),
    paddingHorizontal: s(12),
    borderRadius: s(18),
    borderWidth: 1.5,
    borderColor: colors.borderStrong,
    backgroundColor: colors.surface,
  },
  selected: { backgroundColor: colors.primary, borderColor: colors.primary },
}));
