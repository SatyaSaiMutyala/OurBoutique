import type { CompositeScreenProps, NavigatorScreenParams } from '@react-navigation/native';
import type { NativeStackScreenProps } from '@react-navigation/native-stack';
import type { BottomTabScreenProps } from '@react-navigation/bottom-tabs';

/** Orders-tab segment to open ("New" requests, "Active" orders, "Completed"). */
export type OrdersTabKey = 'new' | 'active' | 'completed';

/** "My products" segment: the dresses, or customers' orders for them. */
export type ProductsTabKey = 'products' | 'orders';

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
  VerifyOtp: { phone: string; mode?: AuthMode; resendInSeconds?: number; testOtp?: string };
  /** Boutique name, owner and shop address: the sign-up form (or editing it while waiting for approval). */
  BusinessDetails: undefined;
  Onboarding: undefined;
  KycDocuments: SetupParams;
  PricesBank: SetupParams;
  BankAccount: undefined;
  Approved: undefined;
  MainTabs: NavigatorScreenParams<MainTabParamList> | undefined;
  IncomingOrder: OrderParams;
  OrderDetails: OrderParams;
  VerifyVisitCode: OrderParams;
  /** The live trip map (Start trip → Reached). */
  Trip: OrderParams;
  /** Take measurements + collect fabric at the visit → asks the customer to pay. */
  /** `code`: the visit code the customer showed at the door (checked on Verify). */
  CollectFabric: OrderParams & { code?: string };
  UpdateStage: OrderParams;
  DeliveryHandover: OrderParams;
  OrderDelivered: OrderParams;
  /** Shop photos customers see. */
  ShopGallery: undefined;
  /** Customer reviews of the boutique. */
  Reviews: undefined;
  /** Ready-made dresses the partner sells + customers' orders for them. */
  MyProducts: { tab?: ProductsTabKey } | undefined;
  /** Add a dress, or edit the one with `productId`. */
  ProductForm: { productId?: string } | undefined;
  ProductOrder: OrderParams;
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
