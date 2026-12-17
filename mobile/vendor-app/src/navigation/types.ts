import type { CompositeScreenProps, NavigatorScreenParams } from '@react-navigation/native';
import type { NativeStackScreenProps } from '@react-navigation/native-stack';
import type { BottomTabScreenProps } from '@react-navigation/bottom-tabs';

/** Orders-tab segment to open ("New" requests, "Active" orders, "Completed"). */
export type OrdersTabKey = 'new' | 'active' | 'completed';

/** Sign-in path: a new boutique registers (→ onboarding); an existing partner logs in (→ home). */
export type AuthMode = 'register' | 'login';

/**
 * Onboarding screens (KYC, Services & prices) are reused from the Store / Home once the partner
 * is live: `manage` shows them as settings (save → back) instead of sign-up steps.
 */
type SetupParams = { mode?: 'onboarding' | 'manage' } | undefined;

export type MainTabParamList = {
  Home: undefined;
  Work: undefined;
  Orders: { tab?: OrdersTabKey } | undefined;
  Money: undefined;
  Store: undefined;
};

type OrderParams = { orderId: string };

export type RootStackParamList = {
  Splash: undefined;
  Login: { mode?: AuthMode } | undefined;
  VerifyOtp: { phone: string; mode?: AuthMode };
  Onboarding: undefined;
  KycDocuments: SetupParams;
  PricesBank: SetupParams;
  Approved: undefined;
  MainTabs: NavigatorScreenParams<MainTabParamList> | undefined;
  IncomingOrder: OrderParams;
  OrderDetails: OrderParams;
  VerifyVisitCode: OrderParams;
  /** Take measurements + collect fabric at the visit → asks the customer to pay. */
  CollectFabric: OrderParams;
  UpdateStage: OrderParams;
  DeliveryHandover: OrderParams;
  OrderDelivered: OrderParams;
  /** Shop photos customers see (read-only until the backend lands). */
  ShopGallery: undefined;
  /** Customer reviews of the boutique. */
  Reviews: undefined;
};

export type RootStackScreenProps<T extends keyof RootStackParamList> = NativeStackScreenProps<RootStackParamList, T>;

export type MainTabScreenProps<T extends keyof MainTabParamList> = CompositeScreenProps<
  BottomTabScreenProps<MainTabParamList, T>,
  NativeStackScreenProps<RootStackParamList>
>;

declare global {
  namespace ReactNavigation {
    interface RootParamList extends RootStackParamList {}
  }
}
