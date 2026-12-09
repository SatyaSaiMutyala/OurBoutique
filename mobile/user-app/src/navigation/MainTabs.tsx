import { createBottomTabNavigator } from '@react-navigation/bottom-tabs';
import HomeScreen from '../screens/Home';
import OrdersScreen from '../screens/Orders';
import RewardsScreen from '../screens/Rewards';
import AccountScreen from '../screens/Account';
import { BottomTabBar } from './BottomTabBar';
import { Routes } from './routes';
import type { MainTabParamList } from './types';
import type { BottomTabBarProps } from '@react-navigation/bottom-tabs';

const Tab = createBottomTabNavigator<MainTabParamList>();

const renderTabBar = (props: BottomTabBarProps) => <BottomTabBar {...props} />;

export function MainTabs() {
  return (
    <Tab.Navigator screenOptions={{ headerShown: false }} tabBar={renderTabBar}>
      <Tab.Screen name={Routes.Home} component={HomeScreen} />
      <Tab.Screen name={Routes.Orders} component={OrdersScreen} />
      <Tab.Screen name={Routes.Rewards} component={RewardsScreen} />
      <Tab.Screen name={Routes.Account} component={AccountScreen} />
    </Tab.Navigator>
  );
}
