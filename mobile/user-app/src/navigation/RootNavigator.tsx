import { createNativeStackNavigator } from '@react-navigation/native-stack';
import { loadSession } from '../services/api/session';
import SplashScreenBase from '../screens/Splash';
import LoginScreenBase from '../screens/Login';
import VerifyOtpScreenBase from '../screens/VerifyOtp';
import SetLocationScreenBase from '../screens/SetLocation';
import BoutiqueDetailScreenBase from '../screens/BoutiqueDetail';
import ChooseDesignScreenBase from '../screens/ChooseDesign';
import ScheduleVisitScreenBase from '../screens/ScheduleVisit';
import ReviewBookingScreenBase from '../screens/ReviewBooking';
import PaymentScreenBase from '../screens/Payment';
import BookingConfirmedScreenBase from '../screens/BookingConfirmed';
import TrackOrderScreenBase from '../screens/TrackOrder';
import ConfirmDeliveryScreenBase from '../screens/ConfirmDelivery';
import DeliveredRateScreenBase from '../screens/DeliveredRate';
import MyMeasurementsScreenBase from '../screens/MyMeasurements';
import AddressesScreenBase from '../screens/Addresses';
import EditProfileScreenBase from '../screens/EditProfile';
import PaymentMethodsScreenBase from '../screens/PaymentMethods';
import HelpScreenBase from '../screens/Help';
import OrdersScreenBase from '../screens/Orders';
import RewardsScreenBase from '../screens/Rewards';
import SearchScreenBase from '../screens/Search';
import SavedScreenBase from '../screens/Saved';
import ShopCategoryScreenBase from '../screens/ShopCategory';
import ProductScreenBase from '../screens/Product';
import CartScreenBase from '../screens/Cart';
import CheckoutScreenBase from '../screens/Checkout';
import ShopOrderScreenBase from '../screens/ShopOrder';
import { MainTabs } from './MainTabs';
import { live } from '../services/config/liveConfig';
import { Routes } from './routes';
import type { RootStackParamList } from './types';

/* Every screen re-renders (keeping its state) when the admin's settings or services change. */
const SplashScreen = live(SplashScreenBase);
const LoginScreen = live(LoginScreenBase);
const VerifyOtpScreen = live(VerifyOtpScreenBase);
const SetLocationScreen = live(SetLocationScreenBase);
const BoutiqueDetailScreen = live(BoutiqueDetailScreenBase);
const ChooseDesignScreen = live(ChooseDesignScreenBase);
const ScheduleVisitScreen = live(ScheduleVisitScreenBase);
const ReviewBookingScreen = live(ReviewBookingScreenBase);
const PaymentScreen = live(PaymentScreenBase);
const BookingConfirmedScreen = live(BookingConfirmedScreenBase);
const TrackOrderScreen = live(TrackOrderScreenBase);
const ConfirmDeliveryScreen = live(ConfirmDeliveryScreenBase);
const DeliveredRateScreen = live(DeliveredRateScreenBase);
const MyMeasurementsScreen = live(MyMeasurementsScreenBase);
const AddressesScreen = live(AddressesScreenBase);
const EditProfileScreen = live(EditProfileScreenBase);
const PaymentMethodsScreen = live(PaymentMethodsScreenBase);
const HelpScreen = live(HelpScreenBase);
const OrdersScreen = live(OrdersScreenBase);
const RewardsScreen = live(RewardsScreenBase);
const SearchScreen = live(SearchScreenBase);
const SavedScreen = live(SavedScreenBase);
const ShopCategoryScreen = live(ShopCategoryScreenBase);
const ProductScreen = live(ProductScreenBase);
const CartScreen = live(CartScreenBase);
const CheckoutScreen = live(CheckoutScreenBase);
const ShopOrderScreen = live(ShopOrderScreenBase);

const Stack = createNativeStackNavigator<RootStackParamList>();

/** Logged in (login restored from secure storage) → Home; otherwise the splash and login. */
export function RootNavigator() {
  return (
    <Stack.Navigator initialRouteName={loadSession() ? Routes.MainTabs : Routes.Splash} screenOptions={{ headerShown: false, animation: 'slide_from_right' }}>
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
