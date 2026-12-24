import { createNativeStackNavigator } from '@react-navigation/native-stack';
import SplashScreen from '../screens/Splash';
import LoginScreen from '../screens/Login';
import VerifyOtpScreen from '../screens/VerifyOtp';
import SetLocationScreen from '../screens/SetLocation';
import BoutiqueDetailScreen from '../screens/BoutiqueDetail';
import ChooseDesignScreen from '../screens/ChooseDesign';
import ScheduleVisitScreen from '../screens/ScheduleVisit';
import ReviewBookingScreen from '../screens/ReviewBooking';
import PaymentScreen from '../screens/Payment';
import BookingConfirmedScreen from '../screens/BookingConfirmed';
import TrackOrderScreen from '../screens/TrackOrder';
import ConfirmDeliveryScreen from '../screens/ConfirmDelivery';
import DeliveredRateScreen from '../screens/DeliveredRate';
import MyMeasurementsScreen from '../screens/MyMeasurements';
import AddressesScreen from '../screens/Addresses';
import EditProfileScreen from '../screens/EditProfile';
import PaymentMethodsScreen from '../screens/PaymentMethods';
import HelpScreen from '../screens/Help';
import OrdersScreen from '../screens/Orders';
import RewardsScreen from '../screens/Rewards';
import SearchScreen from '../screens/Search';
import SavedScreen from '../screens/Saved';
import ShopCategoryScreen from '../screens/ShopCategory';
import ProductScreen from '../screens/Product';
import CartScreen from '../screens/Cart';
import CheckoutScreen from '../screens/Checkout';
import ShopOrderScreen from '../screens/ShopOrder';
import { MainTabs } from './MainTabs';
import { Routes } from './routes';
import type { RootStackParamList } from './types';

const Stack = createNativeStackNavigator<RootStackParamList>();

export function RootNavigator() {
  return (
    <Stack.Navigator initialRouteName={Routes.Splash} screenOptions={{ headerShown: false, animation: 'slide_from_right' }}>
      {/* Onboarding */}
      <Stack.Screen name={Routes.Splash} component={SplashScreen} options={{ animation: 'fade' }} />
      <Stack.Screen name={Routes.Login} component={LoginScreen} />
      <Stack.Screen name={Routes.VerifyOtp} component={VerifyOtpScreen} />
      <Stack.Screen name={Routes.SetLocation} component={SetLocationScreen} />

      {/* App */}
      <Stack.Screen name={Routes.MainTabs} component={MainTabs} options={{ animation: 'fade' }} />

      <Stack.Screen name={Routes.Search} component={SearchScreen} />
      <Stack.Screen name={Routes.Saved} component={SavedScreen} />

      {/* Shop Now — ready-made dresses from the boutiques */}
      <Stack.Screen name={Routes.ShopCategory} component={ShopCategoryScreen} />
      <Stack.Screen name={Routes.Product} component={ProductScreen} />
      <Stack.Screen name={Routes.Cart} component={CartScreen} />
      <Stack.Screen name={Routes.Checkout} component={CheckoutScreen} />
      <Stack.Screen name={Routes.ShopOrder} component={ShopOrderScreen} />

      {/* Booking flow */}
      <Stack.Screen name={Routes.BoutiqueDetail} component={BoutiqueDetailScreen} />
      <Stack.Screen name={Routes.ChooseDesign} component={ChooseDesignScreen} />
      <Stack.Screen name={Routes.ScheduleVisit} component={ScheduleVisitScreen} />
      <Stack.Screen name={Routes.ReviewBooking} component={ReviewBookingScreen} />
      <Stack.Screen name={Routes.BookingConfirmed} component={BookingConfirmedScreen} options={{ animation: 'fade', gestureEnabled: false }} />

      {/* Order lifecycle — payment happens after the tailor takes measurements */}
      <Stack.Screen name={Routes.Payment} component={PaymentScreen} />
      <Stack.Screen name={Routes.TrackOrder} component={TrackOrderScreen} />
      <Stack.Screen name={Routes.ConfirmDelivery} component={ConfirmDeliveryScreen} />
      <Stack.Screen name={Routes.DeliveredRate} component={DeliveredRateScreen} options={{ animation: 'fade', gestureEnabled: false }} />

      {/* Account */}
      <Stack.Screen name={Routes.Orders} component={OrdersScreen} />
      <Stack.Screen name={Routes.Rewards} component={RewardsScreen} />
      <Stack.Screen name={Routes.MyMeasurements} component={MyMeasurementsScreen} />
      <Stack.Screen name={Routes.Addresses} component={AddressesScreen} />
      <Stack.Screen name={Routes.EditProfile} component={EditProfileScreen} />
      <Stack.Screen name={Routes.PaymentMethods} component={PaymentMethodsScreen} />
      <Stack.Screen name={Routes.Help} component={HelpScreen} />
    </Stack.Navigator>
  );
}
