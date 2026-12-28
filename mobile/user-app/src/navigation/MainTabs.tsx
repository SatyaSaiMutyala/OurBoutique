import { createBottomTabNavigator, type BottomTabBarProps } from '@react-navigation/bottom-tabs';
import HomeScreenBase from '../screens/Home';
import TailoringScreenBase from '../screens/Tailoring';
import ShopScreenBase from '../screens/Shop';
import BoutiquesScreenBase from '../screens/Boutiques';
import AccountScreenBase from '../screens/Account';
import { BottomTabBar } from './BottomTabBar';
import { live } from '../services/config/liveConfig';
import { Routes } from './routes';
import type { MainTabParamList } from './types';

/* Every screen re-renders (keeping its state) when the admin's settings or services change. */
const HomeScreen = live(HomeScreenBase);
const TailoringScreen = live(TailoringScreenBase);
const ShopScreen = live(ShopScreenBase);
const BoutiquesScreen = live(BoutiquesScreenBase);
const AccountScreen = live(AccountScreenBase);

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
