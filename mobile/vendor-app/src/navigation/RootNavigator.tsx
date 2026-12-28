import { useState } from 'react';
import { StyleSheet, View } from 'react-native';
import { createNativeStackNavigator } from '@react-navigation/native-stack';
import SplashScreenBase from '../screens/Splash';
import LoginScreenBase from '../screens/Login';
import VerifyOtpScreenBase from '../screens/VerifyOtp';
import BusinessDetailsScreenBase from '../screens/BusinessDetails';
import OnboardingScreenBase from '../screens/Onboarding';
import KycDocumentsScreenBase from '../screens/KycDocuments';
import PricesBankScreenBase from '../screens/PricesBank';
import BankAccountScreenBase from '../screens/BankAccount';
import ApprovedScreenBase from '../screens/Approved';
import IncomingOrderScreenBase from '../screens/IncomingOrder';
import OrderDetailsScreenBase from '../screens/OrderDetails';
import VerifyVisitCodeScreenBase from '../screens/VerifyVisitCode';
import CollectFabricScreenBase from '../screens/CollectFabric';
import UpdateStageScreenBase from '../screens/UpdateStage';
import DeliveryHandoverScreenBase from '../screens/DeliveryHandover';
import OrderDeliveredScreenBase from '../screens/OrderDelivered';
import TripScreenBase from '../screens/Trip';
import ShopGalleryScreenBase from '../screens/ShopGallery';
import ReviewsScreenBase from '../screens/Reviews';
import MyProductsScreenBase from '../screens/MyProducts';
import ProductFormScreenBase from '../screens/ProductForm';
import ProductOrderScreenBase from '../screens/ProductOrder';
import { MainTabs } from './MainTabs';
import type { MyAccount } from '../services/api/api';
import { live } from '../services/config/liveConfig';
import { usePartner } from '../store';
import { colors } from '../theme';
import { Routes } from './routes';
import type { RootStackParamList } from './types';

/* Every screen re-renders (keeping its state) when the admin's settings or services change. */
const SplashScreen = live(SplashScreenBase);
const LoginScreen = live(LoginScreenBase);
const VerifyOtpScreen = live(VerifyOtpScreenBase);
const BusinessDetailsScreen = live(BusinessDetailsScreenBase);
const OnboardingScreen = live(OnboardingScreenBase);
const KycDocumentsScreen = live(KycDocumentsScreenBase);
const PricesBankScreen = live(PricesBankScreenBase);
const BankAccountScreen = live(BankAccountScreenBase);
const ApprovedScreen = live(ApprovedScreenBase);
const IncomingOrderScreen = live(IncomingOrderScreenBase);
const OrderDetailsScreen = live(OrderDetailsScreenBase);
const VerifyVisitCodeScreen = live(VerifyVisitCodeScreenBase);
const CollectFabricScreen = live(CollectFabricScreenBase);
const UpdateStageScreen = live(UpdateStageScreenBase);
const DeliveryHandoverScreen = live(DeliveryHandoverScreenBase);
const OrderDeliveredScreen = live(OrderDeliveredScreenBase);
const TripScreen = live(TripScreenBase);
const ShopGalleryScreen = live(ShopGalleryScreenBase);
const ReviewsScreen = live(ReviewsScreenBase);
const MyProductsScreen = live(MyProductsScreenBase);
const ProductFormScreen = live(ProductFormScreenBase);
const ProductOrderScreen = live(ProductOrderScreenBase);

const Stack = createNativeStackNavigator<RootStackParamList>();

/** Where a signed-in partner lands: the sign-up form, the set-up checklist while waiting, or Home once approved. */
export function homeRouteFor(me: MyAccount | null): keyof RootStackParamList {
  if (!me) return Routes.MainTabs;
  if (!me.boutique) return Routes.BusinessDetails;
  return me.status === 'approved' ? Routes.MainTabs : Routes.Onboarding;
}

/** The first screen, chosen once: a saved login skips the splash (after the boutique has loaded). */
function useStartRoute(): keyof RootStackParamList | null {
  const { signedIn, loading, status, hasBoutique } = usePartner();
  const [start, setStart] = useState<keyof RootStackParamList | null>(() => (signedIn ? null : Routes.Splash));
  if (start === null && !loading) {
    const route = status === null ? Routes.MainTabs : !hasBoutique ? Routes.BusinessDetails : status === 'approved' ? Routes.MainTabs : Routes.Onboarding;
    setStart(route);
  }
  return start;
}

export function RootNavigator() {
  const start = useStartRoute();
  if (!start) return <View style={styles.blank} />;
  return (
    <Stack.Navigator initialRouteName={start} screenOptions={{ headerShown: false, animation: 'slide_from_right' }}>
      {/* Sign-in & onboarding */}
      <Stack.Screen name={Routes.Splash} component={SplashScreen} options={{ animation: 'fade' }} />
      <Stack.Screen name={Routes.Login} component={LoginScreen} />
      <Stack.Screen name={Routes.VerifyOtp} component={VerifyOtpScreen} />
      <Stack.Screen name={Routes.BusinessDetails} component={BusinessDetailsScreen} />
      <Stack.Screen name={Routes.Onboarding} component={OnboardingScreen} />
      <Stack.Screen name={Routes.KycDocuments} component={KycDocumentsScreen} />
      <Stack.Screen name={Routes.PricesBank} component={PricesBankScreen} />
      <Stack.Screen name={Routes.BankAccount} component={BankAccountScreen} />
      <Stack.Screen name={Routes.Approved} component={ApprovedScreen} options={{ animation: 'fade', gestureEnabled: false }} />

      {/* App */}
      <Stack.Screen name={Routes.MainTabs} component={MainTabs} options={{ animation: 'fade' }} />

      {/* Order lifecycle — customer pays after the tailor takes measurements */}
      <Stack.Screen name={Routes.IncomingOrder} component={IncomingOrderScreen} options={{ animation: 'slide_from_bottom' }} />
      <Stack.Screen name={Routes.OrderDetails} component={OrderDetailsScreen} />
      <Stack.Screen name={Routes.VerifyVisitCode} component={VerifyVisitCodeScreen} />
      <Stack.Screen name={Routes.CollectFabric} component={CollectFabricScreen} />
      <Stack.Screen name={Routes.UpdateStage} component={UpdateStageScreen} />
      <Stack.Screen name={Routes.DeliveryHandover} component={DeliveryHandoverScreen} />
      <Stack.Screen name={Routes.Trip} component={TripScreen} />
      <Stack.Screen name={Routes.OrderDelivered} component={OrderDeliveredScreen} options={{ animation: 'fade', gestureEnabled: false }} />

      {/* Store & profile */}
      <Stack.Screen name={Routes.ShopGallery} component={ShopGalleryScreen} />
      <Stack.Screen name={Routes.Reviews} component={ReviewsScreen} />

      {/* Ready-made dresses: partner uploads and packs, our delivery partner collects and delivers */}
      <Stack.Screen name={Routes.MyProducts} component={MyProductsScreen} />
      <Stack.Screen name={Routes.ProductForm} component={ProductFormScreen} />
      <Stack.Screen name={Routes.ProductOrder} component={ProductOrderScreen} />
    </Stack.Navigator>
  );
}

const styles = StyleSheet.create({ blank: { flex: 1, backgroundColor: colors.background } });
