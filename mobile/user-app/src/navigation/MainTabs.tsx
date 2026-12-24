import { createBottomTabNavigator, type BottomTabBarProps } from '@react-navigation/bottom-tabs';
import HomeScreen from '../screens/Home';
import TailoringScreen from '../screens/Tailoring';
import ShopScreen from '../screens/Shop';
import BoutiquesScreen from '../screens/Boutiques';
import AccountScreen from '../screens/Account';
import { BottomTabBar } from './BottomTabBar';
import { Routes } from './routes';
import type { MainTabParamList } from './types';

const Tab = createBottomTabNavigator<MainTabParamList>();

const renderTabBar = (props: BottomTabBarProps) => <BottomTabBar {...props} />;

export function MainTabs() {
  return (
    <Tab.Navigator screenOptions={{ headerShown: false }} tabBar={renderTabBar}>
      <Tab.Screen name={Routes.Home} component={HomeScreen} />
      <Tab.Screen name={Routes.Tailoring} component={TailoringScreen} />
      <Tab.Screen name={Routes.Shop} component={ShopScreen} />
      <Tab.Screen name={Routes.Boutiques} component={BoutiquesScreen} />
      <Tab.Screen name={Routes.Account} component={AccountScreen} />
    </Tab.Navigator>
  );
}
