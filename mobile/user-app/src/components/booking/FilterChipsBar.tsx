import { ScrollView, View, type StyleProp, type ViewStyle } from 'react-native';
import { AppText, PressableScale } from '../common';
import { ResponsiveContainer } from '../layout';
import { colors, createStyles } from '../../theme';

export type FilterChipItem<T extends string = string> = { id: T; label: string };

export type FilterChipsBarProps<T extends string = string> = {
  chips: FilterChipItem<T>[];
  /** Ids of the active chips (multi-select). */
  selected: T[];
  onToggle: (id: T) => void;
  style?: StyleProp<ViewStyle>;
};

/** Full-bleed white bar with a horizontally scrolling row of toggle chips (Sort, Fastrack, Rating…). */
export function FilterChipsBar<T extends string = string>({ chips, selected, onToggle, style }: FilterChipsBarProps<T>) {
  const styles = useStyles();
  return (
    <View style={[styles.bar, style]}>
      <ResponsiveContainer>
        <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={styles.content}>
          {chips.map(chip => {
            const on = selected.includes(chip.id);
            return (
              <PressableScale
                key={chip.id}
                onPress={() => onToggle(chip.id)}
                accessibilityLabel={chip.label}
                accessibilityState={{ selected: on }}
                style={[styles.chip, on && styles.chipOn]}
              >
                <AppText size={13} weight="semibold" color={on ? 'primary' : 'text'}>
                  {chip.label}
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
  bar: { backgroundColor: colors.surface, borderBottomWidth: 1, borderBottomColor: colors.border },
  content: { gap: s(8), paddingVertical: s(10), paddingHorizontal: s(16) },
  chip: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: s(4),
    paddingVertical: s(7),
    paddingHorizontal: s(12),
    borderRadius: s(18),
    borderWidth: 1.5,
    borderColor: colors.borderStrong,
    backgroundColor: colors.surface,
  },
  chipOn: { borderColor: colors.primary, backgroundColor: colors.surfaceSelected },
}));
