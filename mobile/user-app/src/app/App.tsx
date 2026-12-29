import { NavigationContainer, DefaultTheme, type InitialState } from '@react-navigation/native';
import { ApiProvider } from '@reduxjs/toolkit/query/react';
import { KeyboardProvider } from 'react-native-keyboard-controller';
import { SafeAreaProvider } from 'react-native-safe-area-context';
import { navigationRef, RootNavigator } from '../navigation';
import { SnackbarProvider } from '../components/feedback';
import { api } from '../services/api/api';
import { SessionRestore } from '../services/api/SessionRestore';
import { BoutiqueSync } from '../services/boutiques/BoutiqueSync';
import { ConfigSync } from '../services/config/ConfigSync';
import { listenForForeground } from '../services/config/foreground';
import { openPendingPush, PushSync } from '../services/push';
import { LiveSync } from '../services/live/LiveSync';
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
    // The admin's settings and services (Redux Toolkit Query): loaded at start, when the app returns
    // to the foreground and on pull-to-refresh — never on a timer.
    <ApiProvider api={api} setupListeners={listenForForeground}>
      <SafeAreaProvider>
        {/* Same keyboard behaviour on iOS & Android (incl. Android edge-to-edge, which adjustResize alone can't handle). */}
        <KeyboardProvider>
          <SnackbarProvider>
            <ConfigSync>
              {/* The saved login (secure storage) is read first, so a logged-in customer opens on Home — and the
                  loading shimmer below already shows Home (or the welcome screen when logged out). */}
              <SessionRestore>
              {/* The boutiques customers can book load while that shimmer shows. */}
              <BoutiqueSync>
                {/* Orders need the snackbar (demo "boutique accepted" toasts); the booking draft creates orders
                    for the account's selected address. */}
                <AccountProvider>
                  <OrdersProvider>
                    <BookingProvider>
                      <ShopProvider>
                        {/* Push on her phone: token after login, snackbar while open, tap opens the order. */}
                        <PushSync />
                        <LiveSync />
                        <NavigationContainer ref={navigationRef} theme={navTheme} initialState={initialState} onReady={openPendingPush}>
                          <RootNavigator />
                        </NavigationContainer>
                      </ShopProvider>
                    </BookingProvider>
                  </OrdersProvider>
                </AccountProvider>
              </BoutiqueSync>
              </SessionRestore>
            </ConfigSync>
          </SnackbarProvider>
        </KeyboardProvider>
      </SafeAreaProvider>
    </ApiProvider>
  );
}
