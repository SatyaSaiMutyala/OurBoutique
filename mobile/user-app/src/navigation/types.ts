import type { Size } from '../contract';
import type { BoutiqueTab } from '../data/booking';
import type { NavigatorScreenParams } from '@react-navigation/native';
import type { NativeStackScreenProps } from '@react-navigation/native-stack';
import type { BottomTabScreenProps } from '@react-navigation/bottom-tabs';
import type { CompositeScreenProps } from '@react-navigation/native';

export type MainTabParamList = {
  Home: undefined;
  /** Book Tailor; `style` pre-selects a category tile ("blouse", "kurti-set"…). */
  Tailoring: { style?: string } | undefined;
  /** Shop Now. */
  Shop: undefined;
  Boutiques: { style?: string } | undefined;
  Account: undefined;
};

export type RootStackParamList = {
  Splash: undefined;
  Login: undefined;
  /** What the API said when it sent the code: the resend wait, and the test code on test servers. */
  VerifyOtp: { phone: string; resendInSeconds?: number; testOtp?: string };
  /**
   * onboarding (default): after OTP → confirm resets to Home.
   * add / edit: from Saved addresses / booking → saves the address and goes back.
   * `keepDefault`: save it without making it the visit address (Saved addresses).
   */
  SetLocation: { mode?: 'onboarding' | 'add' | 'edit'; addressId?: string; keepDefault?: boolean } | undefined;
  MainTabs: NavigatorScreenParams<MainTabParamList> | undefined;
  /** My orders — Tailoring / Shop tabs. */
  Orders: { tab?: 'tailoring' | 'shop' } | undefined;
  Rewards: undefined;
  Search: { q?: string } | undefined;
  /** Hearted dresses and boutiques. */
  Saved: undefined;
  /** `categoryId: 'all'` = every dress. */
  ShopCategory: { categoryId: string };
  Product: { productId: string };
  Cart: undefined;
  /** `buyNow` checks out just that dress — the bag is left alone. */
  Checkout: { buyNow?: { productId: string; size: Size; qty: number } } | undefined;
  ShopOrder: { orderId: string };
  /** `tab` opens that tab; `serviceId` (a style picked on Book Tailor) puts that service in the cart and highlights it. */
  BoutiqueDetail: { boutiqueId: string; serviceId?: string; tab?: BoutiqueTab };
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
  Addresses: undefined;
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
