import { ScrollView, View } from 'react-native';
import { brand, colors, createStyles } from '../../theme';
import { AppText, GradientView, PressableScale, type TabItem } from '../common';

export type AppTabsProps<K extends string> = {
  tabs: TabItem<K>[];
  value: K;
  onChange: (key: K) => void;
  accessibilityLabel: string;
  /** segmented = tinted track with a plum pill (Tailoring | Shop) · chips = small filter pills. */
  variant?: 'segmented' | 'chips';
};

/** Tabs of the redesign: segmented pill control or filter chips. */
export function AppTabs<K extends string>({ tabs, value, onChange, accessibilityLabel, variant = 'chips' }: AppTabsProps<K>) {
  const styles = useStyles();
  const segmented = variant === 'segmented';
  const items = tabs.map(tab => {
    const selected = tab.key === value;
    const label = (
      <AppText size={segmented ? 14.5 : 13.5} weight={selected ? 'bold' : 'medium'} color={selected ? colors.white : brand.text} numberOfLines={1}>
        {tab.label}
      </AppText>
    );
    const pill = [styles.pill, segmented ? styles.segment : styles.chip];
    return (
      <PressableScale
        key={tab.key}
        onPress={() => onChange(tab.key)}
        accessibilityRole="tab"
        accessibilityLabel={tab.label}
        accessibilityState={{ selected }}
        style={segmented ? [styles.grow, selected && styles.shadow] : undefined}
      >
        {selected ? (
          <GradientView gradient="button" style={[...pill, !segmented && styles.chipSelected]}>
            {label}
          </GradientView>
        ) : (
          <View style={[...pill, !segmented && styles.chipIdle]}>{label}</View>
        )}
      </PressableScale>
    );
  });
  return segmented ? (
    <View accessibilityRole="tablist" accessibilityLabel={accessibilityLabel} style={styles.track}>
      {items}
    </View>
  ) : (
    <ScrollView
      horizontal
      showsHorizontalScrollIndicator={false}
      accessibilityRole="tablist"
      accessibilityLabel={accessibilityLabel}
      contentContainerStyle={styles.chips}
    >
      {items}
    </ScrollView>
  );
}

const useStyles = createStyles(({ s, shadows }) => ({
  track: { flexDirection: 'row', gap: s(4), padding: s(4), borderRadius: 999, borderWidth: 1, borderColor: brand.cardBorder, backgroundColor: brand.chipTile },
  grow: { flex: 1, borderRadius: 999 },
  shadow: { ...shadows.button },
  chips: { gap: s(8) },
  pill: { alignItems: 'center', justifyContent: 'center', borderRadius: 999 },
  segment: { height: s(38), paddingHorizontal: s(10) },
  chip: { height: s(32), paddingHorizontal: s(14), borderWidth: 1 },
  chipIdle: { borderColor: brand.cardBorder, backgroundColor: colors.surface },
  chipSelected: { borderColor: brand.plum },
}));
