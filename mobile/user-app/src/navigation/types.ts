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
  /**
   * onboarding (default): after OTP → confirm resets to Home.
   * add / edit: from Saved addresses / booking → saves the address and goes back.
   */
  SetLocation: { mode?: 'onboarding' | 'add' | 'edit'; addressId?: string } | undefined;
  MainTabs: NavigatorScreenParams<MainTabParamList> | undefined;
  /** `category` from Home's category tiles; `saved` lists the boutiques saved with the heart. */
  Boutiques: { category?: string; saved?: boolean } | undefined;
  /** `serviceId` (from a category) opens the Services tab with that service in the cart. */
  BoutiqueDetail: { boutiqueId: string; serviceId?: string };
  /** Booking: BoutiqueDetail → ChooseDesign → ScheduleVisit → ReviewBooking → BookingConfirmed (no measurements step). */
  ChooseDesign: undefined;
  ScheduleVisit: undefined;
  /** Summary, coupon and estimated bill (no platform fee); confirming is free. */
  ReviewBooking: undefined;
  /** Pay after the tailor has taken measurements. */
  Payment: { orderId: string };
  BookingConfirmed: { orderId: string };
  TrackOrder: { orderId: string } | undefined;
  ConfirmDelivery: { orderId: string } | undefined;
  DeliveredRate: { orderId: string } | undefined;
  /** Read-only measurements the tailors took at home visits (Account → My measurements). */
  MyMeasurements: undefined;
  /** `pick`: choosing the visit address (booking / Home) — tapping one selects it and goes back. */
  Addresses: { pick?: boolean } | undefined;
  EditProfile: undefined;
  PaymentMethods: undefined;
  Help: { orderId?: string } | undefined;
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
