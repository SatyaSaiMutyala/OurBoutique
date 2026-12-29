import { View } from 'react-native';
import type { BottomTabBarProps } from '@react-navigation/bottom-tabs';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { colors, createStyles } from '../theme';
import { AppText, GradientView, Icon, PressableScale, type IconName } from '../components/common';
import { Shine } from '../components/animations';
import { Routes } from './routes';

const TAB_META: Record<string, { label: string; icon: IconName }> = {
  [Routes.Home]: { label: 'Home', icon: 'home' },
  [Routes.Work]: { label: 'Work', icon: 'scissors' },
  [Routes.Orders]: { label: 'Orders', icon: 'clipboard' },
  [Routes.Money]: { label: 'Money', icon: 'wallet' },
  [Routes.Store]: { label: 'Store', icon: 'store' },
};

/** The five tabs, in order. */
export const TAB_ORDER = [Routes.Home, Routes.Work, Routes.Orders, Routes.Money, Routes.Store] as const;

/** Partner tab bar (design): Home · Work · raised gradient Orders button · Money · Store. */
export function BottomTabBar({ state, navigation }: BottomTabBarProps) {
  const press = (index: number) => {
    const route = state.routes[index];
    const focused = state.index === index;
    const event = navigation.emit({ type: 'tabPress', target: route.key, canPreventDefault: true });
    if (!focused && !event.defaultPrevented) navigation.navigate(route.name);
  };
  return <TabBarView routes={state.routes.map(r => r.name)} activeIndex={state.index} onPressTab={press} />;
}

/**
 * The bar itself. Without `onPressTab` (the startup screen, before the app has loaded) the tabs
 * are drawn the same but can't be pressed yet.
 */
export function TabBarView({ routes, activeIndex, onPressTab }: { routes: readonly string[]; activeIndex: number; onPressTab?: (index: number) => void }) {
  const styles = useStyles();
  const insets = useSafeAreaInsets();
  const press = onPressTab ? (index: number) => () => onPressTab(index) : () => undefined;

  return (
    <View style={[styles.bar, { paddingBottom: Math.max(insets.bottom, styles.minBottom.height) }]}>
      {routes.map((name, index) => {
        const meta = TAB_META[name];
        const focused = activeIndex === index;

        if (name === Routes.Orders) {
          return (
            <PressableScale
              key={name}
              style={styles.fabWrap}
              accessibilityRole="tab"
              accessibilityState={{ selected: focused, disabled: !onPressTab }}
              accessibilityLabel={meta.label}
              disabled={!onPressTab}
              onPress={press(index)}
            >
              <GradientView gradient="button" style={styles.fab}>
                <Icon name={meta.icon} size={26} color="white" strokeWidth={2} />
                <Shine />
              </GradientView>
              <AppText size={11.5} weight="bold" color="primary">
                {meta.label}
              </AppText>
            </PressableScale>
          );
        }

        const color = focused ? colors.primary : colors.textSubtle;
        return (
          <PressableScale
            key={name}
            style={styles.tab}
            accessibilityRole="tab"
            accessibilityState={{ selected: focused, disabled: !onPressTab }}
            accessibilityLabel={meta.label}
            disabled={!onPressTab}
            onPress={press(index)}
          >
            {focused && <View style={styles.indicator} />}
            <Icon name={meta.icon} size={23} color={color} fill={focused ? 'tintPinkStrong' : undefined} />
            <AppText size={11.5} weight={focused ? 'bold' : 'medium'} color={color}>
              {meta.label}
            </AppText>
          </PressableScale>
        );
      })}
    </View>
  );
}

const useStyles = createStyles(({ s, shadows: sh }) => ({
  bar: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    backgroundColor: colors.surface,
    borderTopWidth: 1,
    borderTopColor: colors.border,
    paddingHorizontal: s(6),
    ...sh.tabBar,
  },
  minBottom: { height: s(12) },
  tab: { flex: 1, alignItems: 'center', gap: s(4), paddingTop: s(8) },
  indicator: {
    position: 'absolute',
    top: 0,
    width: s(28),
    height: 3,
    borderBottomLeftRadius: 3,
    borderBottomRightRadius: 3,
    backgroundColor: colors.primary,
  },
  fabWrap: { flex: 1, alignItems: 'center', gap: s(3), marginTop: -s(26) },
  fab: {
    width: s(58),
    height: s(58),
    borderRadius: s(29),
    borderWidth: 4,
    borderColor: colors.white,
    alignItems: 'center',
    justifyContent: 'center',
    overflow: 'hidden',
    ...sh.fab,
  },
}));
