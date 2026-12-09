import { View, type StyleProp, type ViewStyle } from 'react-native';
import { colors, createStyles } from '../../theme';
import { AppText } from './AppText';
import { PressableScale } from './PressableScale';
import { ResponsiveContainer } from '../layout/ResponsiveContainer';

export type TabItem<K extends string = string> = { key: K; label: string };

export type TabsProps<K extends string> = {
  tabs: TabItem<K>[];
  value: K;
  onChange: (key: K) => void;
  style?: StyleProp<ViewStyle>;
};

/** Equal-width underline tabs ("All / Active (1) / Completed", "Services · Reviews · Photos · About"). */
export function Tabs<K extends string>({ tabs, value, onChange, style }: TabsProps<K>) {
  const styles = useStyles();
  return (
    <View style={[styles.bar, style]} accessibilityRole="tablist">
      <ResponsiveContainer style={styles.row}>
        {tabs.map(tab => {
          const selected = tab.key === value;
          return (
            <PressableScale
              key={tab.key}
              onPress={() => onChange(tab.key)}
              activeScale={0.98}
              accessibilityRole="tab"
              accessibilityLabel={tab.label}
              accessibilityState={{ selected }}
              style={[styles.tab, selected && styles.tabSelected]}
            >
              <AppText size={14} weight={selected ? 'bold' : 'medium'} color={selected ? 'primary' : 'textBody'} align="center" numberOfLines={1}>
                {tab.label}
              </AppText>
            </PressableScale>
          );
        })}
      </ResponsiveContainer>
    </View>
  );
}

const useStyles = createStyles(({ s }) => ({
  bar: { backgroundColor: colors.surface, borderBottomWidth: 1, borderBottomColor: colors.border },
  row: { flexDirection: 'row' },
  tab: { flex: 1, alignItems: 'center', paddingVertical: s(12), borderBottomWidth: 3, borderBottomColor: colors.transparent },
  tabSelected: { borderBottomColor: colors.primary },
}));
