import type { NavigatorScreenParams } from '@react-navigation/native';
import type { NativeStackScreenProps } from '@react-navigation/native-stack';
import type { BottomTabScreenProps } from '@react-navigation/bottom-tabs';
import type { CompositeScreenProps } from '@react-navigation/native';

export type MainTabParamList = {
  Home: undefined;
  Orders: undefined;
  Rewards: undefined;
  Account: undefined;
};

export type RootStackParamList = {
  Splash: undefined;
  Login: undefined;
  VerifyOtp: { phone: string };
  SetLocation: undefined;
  MainTabs: NavigatorScreenParams<MainTabParamList> | undefined;
  Boutiques: { category?: string } | undefined;
  BoutiqueDetail: { boutiqueId: string };
  /** Booking: BoutiqueDetail → ChooseDesign → ScheduleVisit → BookingConfirmed (no measurements step). */
  ChooseDesign: undefined;
  ScheduleVisit: undefined;
  /** Pay after the tailor has taken measurements. */
  Payment: { orderId: string };
  BookingConfirmed: { orderId: string };
  TrackOrder: { orderId: string } | undefined;
  ConfirmDelivery: { orderId: string } | undefined;
  DeliveredRate: { orderId: string } | undefined;
  /** Read-only measurements the tailors took at home visits (Account → My measurements). */
  MyMeasurements: undefined;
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
