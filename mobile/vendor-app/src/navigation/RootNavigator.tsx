import { createNativeStackNavigator } from '@react-navigation/native-stack';
import SplashScreen from '../screens/Splash';
import LoginScreen from '../screens/Login';
import VerifyOtpScreen from '../screens/VerifyOtp';
import OnboardingScreen from '../screens/Onboarding';
import KycDocumentsScreen from '../screens/KycDocuments';
import PricesBankScreen from '../screens/PricesBank';
import ApprovedScreen from '../screens/Approved';
import IncomingOrderScreen from '../screens/IncomingOrder';
import OrderDetailsScreen from '../screens/OrderDetails';
import VerifyVisitCodeScreen from '../screens/VerifyVisitCode';
import CollectFabricScreen from '../screens/CollectFabric';
import UpdateStageScreen from '../screens/UpdateStage';
import DeliveryHandoverScreen from '../screens/DeliveryHandover';
import OrderDeliveredScreen from '../screens/OrderDelivered';
import ShopGalleryScreen from '../screens/ShopGallery';
import ReviewsScreen from '../screens/Reviews';
import MyProductsScreen from '../screens/MyProducts';
import ProductFormScreen from '../screens/ProductForm';
import ProductOrderScreen from '../screens/ProductOrder';
import { MainTabs } from './MainTabs';
import { Routes } from './routes';
import type { RootStackParamList } from './types';

const Stack = createNativeStackNavigator<RootStackParamList>();

export function RootNavigator() {
  return (
    <Stack.Navigator initialRouteName={Routes.Splash} screenOptions={{ headerShown: false, animation: 'slide_from_right' }}>
      {/* Sign-in & onboarding */}
      <Stack.Screen name={Routes.Splash} component={SplashScreen} options={{ animation: 'fade' }} />
      <Stack.Screen name={Routes.Login} component={LoginScreen} />
      <Stack.Screen name={Routes.VerifyOtp} component={VerifyOtpScreen} />
      <Stack.Screen name={Routes.Onboarding} component={OnboardingScreen} />
      <Stack.Screen name={Routes.KycDocuments} component={KycDocumentsScreen} />
      <Stack.Screen name={Routes.PricesBank} component={PricesBankScreen} />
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
