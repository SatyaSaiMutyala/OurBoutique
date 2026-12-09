import { View } from 'react-native';
import type { BottomTabBarProps } from '@react-navigation/bottom-tabs';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { colors, createStyles } from '../theme';
import { AppText, GradientView, Icon, PressableScale, type IconName } from '../components/common';
import { Shine } from '../components/animations';
import { Routes } from './routes';

const TAB_META: Record<string, { label: string; icon: IconName }> = {
  Home: { label: 'Home', icon: 'home' },
  Orders: { label: 'Orders', icon: 'clipboard' },
  Rewards: { label: 'Rewards', icon: 'gift' },
  Account: { label: 'Account', icon: 'user' },
};

/** Custom tab bar with the raised gradient "Book" button in the middle. */
export function BottomTabBar({ state, navigation }: BottomTabBarProps) {
  const styles = useStyles();
  const insets = useSafeAreaInsets();

  const renderTab = (index: number) => {
    const route = state.routes[index];
    const meta = TAB_META[route.name];
    const focused = state.index === index;
    const color = focused ? colors.primary : colors.textSubtle;
    return (
      <PressableScale
        key={route.key}
        style={styles.tab}
        accessibilityRole="tab"
        accessibilityState={{ selected: focused }}
        accessibilityLabel={meta.label}
        onPress={() => {
          const event = navigation.emit({ type: 'tabPress', target: route.key, canPreventDefault: true });
          if (!focused && !event.defaultPrevented) navigation.navigate(route.name);
        }}
      >
        {focused && <View style={styles.indicator} />}
        <Icon name={meta.icon} size={23} color={color} />
        <AppText size={11.5} weight={focused ? 'bold' : 'medium'} color={color}>
          {meta.label}
        </AppText>
      </PressableScale>
    );
  };

  return (
    <View style={[styles.bar, { paddingBottom: Math.max(insets.bottom, styles.minBottom.height) }]}>
      {renderTab(0)}
      {renderTab(1)}
      <PressableScale
        style={styles.bookWrap}
        accessibilityLabel="Book stitching"
        onPress={() => navigation.getParent()?.navigate(Routes.Boutiques)}
      >
        <GradientView gradient="button" style={styles.fab}>
          <Icon name="scissors" size={26} color="white" strokeWidth={2} />
          <Shine />
        </GradientView>
        <AppText size={11.5} weight="bold" color="primary">
          Book
        </AppText>
      </PressableScale>
      {renderTab(2)}
      {renderTab(3)}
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
  bookWrap: { flex: 1, alignItems: 'center', gap: s(3), marginTop: -s(26) },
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
