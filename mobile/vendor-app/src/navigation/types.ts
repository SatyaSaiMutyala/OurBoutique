import type { CompositeScreenProps, NavigatorScreenParams } from '@react-navigation/native';
import type { NativeStackScreenProps } from '@react-navigation/native-stack';
import type { BottomTabScreenProps } from '@react-navigation/bottom-tabs';

export type MainTabParamList = {
  Home: undefined;
  Work: undefined;
  Orders: undefined;
  Money: undefined;
  Store: undefined;
};

type OrderParams = { orderId: string };

export type RootStackParamList = {
  Splash: undefined;
  Login: undefined;
  VerifyOtp: { phone: string };
  Onboarding: undefined;
  KycDocuments: undefined;
  PricesBank: undefined;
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
