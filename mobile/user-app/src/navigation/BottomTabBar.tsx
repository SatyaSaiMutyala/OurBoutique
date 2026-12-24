import type { BottomTabBarProps } from '@react-navigation/bottom-tabs';
import { AppTabBar } from '../components/layout';
import type { TabName } from './goToTab';

/** Connects the tab navigator to the shared tab bar. */
export function BottomTabBar({ state, navigation }: BottomTabBarProps) {
  const current = state.routes[state.index];
  return (
    <AppTabBar
      active={current.name as TabName}
      onPressTab={name => {
        const route = state.routes.find(r => r.name === name);
        if (!route) return;
        const event = navigation.emit({ type: 'tabPress', target: route.key, canPreventDefault: true });
        if (route.key !== current.key && !event.defaultPrevented) navigation.navigate(route.name);
      }}
    />
  );
}
