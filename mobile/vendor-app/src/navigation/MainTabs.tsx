import { createBottomTabNavigator, type BottomTabBarProps } from '@react-navigation/bottom-tabs';
import HomeScreen from '../screens/Home';
import WorkBoardScreen from '../screens/WorkBoard';
import OrdersScreen from '../screens/Orders';
import MoneyScreen from '../screens/Money';
import StoreScreen from '../screens/Store';
import { BottomTabBar } from './BottomTabBar';
import { Routes } from './routes';
import type { MainTabParamList } from './types';

const Tab = createBottomTabNavigator<MainTabParamList>();

const renderTabBar = (props: BottomTabBarProps) => <BottomTabBar {...props} />;

export function MainTabs() {
  return (
    <Tab.Navigator screenOptions={{ headerShown: false }} tabBar={renderTabBar}>
      <Tab.Screen name={Routes.Home} component={HomeScreen} />
      <Tab.Screen name={Routes.Work} component={WorkBoardScreen} />
      <Tab.Screen name={Routes.Orders} component={OrdersScreen} />
      <Tab.Screen name={Routes.Money} component={MoneyScreen} />
      <Tab.Screen name={Routes.Store} component={StoreScreen} />
    </Tab.Navigator>
  );
}
