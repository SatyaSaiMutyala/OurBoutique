import { View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { useGoToTab, type TabName } from '../../navigation/goToTab';
import { Routes } from '../../navigation/routes';
import { brand, colors, createStyles } from '../../theme';
import { AppText } from '../common/AppText';
import { Icon, type IconName } from '../common/Icon';
import { PressableScale } from '../common/PressableScale';

const TABS: { name: TabName; label: string; icon: IconName }[] = [
  { name: Routes.Home, label: 'Home', icon: 'homeFilled' },
  { name: Routes.Tailoring, label: 'Tailoring', icon: 'scissors' },
  { name: Routes.Shop, label: 'Shop Now', icon: 'bag' },
  { name: Routes.Boutiques, label: 'Boutiques', icon: 'shopFront' },
  { name: Routes.Account, label: 'My Account', icon: 'user' },
];

/**
 * Bottom tab bar — same as the website's phone view: Home · Tailoring · Shop Now (always on a pink pill) ·
 * Boutiques · My Account. Used by the tab navigator and (via `<Screen tabBar>`) by pushed screens.
 */
export function AppTabBar({ active, onPressTab }: { active: TabName; onPressTab?: (tab: TabName) => void }) {
  const goToTab = useGoToTab();
  return <TabBarView active={active} onPressTab={onPressTab ?? goToTab} />;
}

/**
 * The bar itself, without navigation — also drawn on the startup shimmer before the screens exist
 * (no `onPressTab` there: the tabs don't react yet).
 */
export function TabBarView({ active, onPressTab }: { active: TabName; onPressTab?: (tab: TabName) => void }) {
  const styles = useStyles();
  const insets = useSafeAreaInsets();

  return (
    <View testID="bottom-tab-bar" accessibilityRole="tablist" style={[styles.bar, { paddingBottom: Math.max(insets.bottom, styles.minBottom.height) }]}>
      {TABS.map(tab => {
        const focused = tab.name === active;
        const color = focused ? brand.navActive : brand.navInactive;
        return (
          <PressableScale
            key={tab.name}
            style={[styles.tab, tab.name === Routes.Shop && styles.pill]}
            accessibilityRole="tab"
            accessibilityState={{ selected: focused }}
            accessibilityLabel={tab.label}
            onPress={onPressTab ? () => onPressTab(tab.name) : undefined}
            disabled={!onPressTab}
          >
            <Icon
              name={tab.icon}
              size={24}
              color={color}
              fill={focused && tab.name === Routes.Home ? brand.navActive : undefined}
              strokeWidth={1.8}
            />
            <AppText size={12} weight={focused ? 'bold' : 'medium'} color={color} numberOfLines={1} maxFontSizeMultiplier={1.1}>
              {tab.label}
            </AppText>
            {focused && <View style={styles.indicator} />}
          </PressableScale>
        );
      })}
    </View>
  );
}

const useStyles = createStyles(({ s, shadows: sh }) => ({
  bar: {
    flexDirection: 'row',
    alignItems: 'stretch',
    backgroundColor: colors.surface,
    borderTopWidth: 1,
    borderTopColor: brand.divider,
    paddingTop: s(2),
    paddingHorizontal: s(4),
    ...sh.tabBar,
  },
  minBottom: { height: s(6) },
  tab: { flex: 1, alignItems: 'center', justifyContent: 'center', gap: s(3), minHeight: s(52), borderRadius: s(14) },
  pill: { flex: 1.25, backgroundColor: brand.navPill, marginVertical: s(4), marginHorizontal: s(2) },
  indicator: { position: 'absolute', bottom: -s(4), left: '18%', right: '18%', height: 3, borderRadius: 3, backgroundColor: brand.navActive },
}));
