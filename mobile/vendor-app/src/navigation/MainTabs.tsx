import { createBottomTabNavigator, type BottomTabBarProps } from '@react-navigation/bottom-tabs';
import HomeScreenBase from '../screens/Home';
import WorkBoardScreenBase from '../screens/WorkBoard';
import OrdersScreenBase from '../screens/Orders';
import MoneyScreenBase from '../screens/Money';
import StoreScreenBase from '../screens/Store';
import { BottomTabBar } from './BottomTabBar';
import { live } from '../services/config/liveConfig';
import { Routes } from './routes';
import type { MainTabParamList } from './types';

/* Every screen re-renders (keeping its state) when the admin's settings or services change. */
const HomeScreen = live(HomeScreenBase);
const WorkBoardScreen = live(WorkBoardScreenBase);
const OrdersScreen = live(OrdersScreenBase);
const MoneyScreen = live(MoneyScreenBase);
const StoreScreen = live(StoreScreenBase);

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
