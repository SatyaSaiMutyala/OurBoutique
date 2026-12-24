import { NavigationContainer, DefaultTheme, type InitialState } from '@react-navigation/native';
import { KeyboardProvider } from 'react-native-keyboard-controller';
import { SafeAreaProvider } from 'react-native-safe-area-context';
import { RootNavigator } from '../navigation';
import { SnackbarProvider } from '../components/feedback';
import { AccountProvider, BookingProvider, OrdersProvider, ShopProvider } from '../store';
import { colors } from '../theme';

const navTheme = {
  ...DefaultTheme,
  colors: { ...DefaultTheme.colors, background: colors.background, primary: colors.primary, card: colors.surface, text: colors.text, border: colors.border },
};

export type AppProps = {
  /** Optional navigation state to start from (deep links, tests). */
  initialState?: InitialState;
};

export default function App({ initialState }: AppProps) {
  return (
    <SafeAreaProvider>
      {/* Same keyboard behaviour on iOS & Android (incl. Android edge-to-edge, which adjustResize alone can't handle). */}
      <KeyboardProvider>
        <SnackbarProvider>
          {/* Orders need the snackbar (demo "boutique accepted" toasts); the booking draft creates orders
              for the account's selected address. */}
          <AccountProvider>
            <OrdersProvider>
              <BookingProvider>
                <ShopProvider>
                  <NavigationContainer theme={navTheme} initialState={initialState}>
                    <RootNavigator />
                  </NavigationContainer>
                </ShopProvider>
              </BookingProvider>
            </OrdersProvider>
          </AccountProvider>
        </SnackbarProvider>
      </KeyboardProvider>
    </SafeAreaProvider>
  );
}
