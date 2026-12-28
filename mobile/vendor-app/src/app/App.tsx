import { NavigationContainer, DefaultTheme, type InitialState } from '@react-navigation/native';
import { ApiProvider } from '@reduxjs/toolkit/query/react';
import { KeyboardProvider } from 'react-native-keyboard-controller';
import { SafeAreaProvider } from 'react-native-safe-area-context';
import { navigationRef, RootNavigator } from '../navigation';
import { SnackbarProvider } from '../components/feedback';
import { api } from '../services/api/api';
import { SessionRestore } from '../services/api/SessionRestore';
import { ConfigSync } from '../services/config/ConfigSync';
import { listenForForeground } from '../services/config/foreground';
import { openPendingPush, PushSync } from '../services/push';
import { LiveSync } from '../services/live/LiveSync';
import { TripBroadcaster } from '../services/trip/TripBroadcaster';
import { OrdersProvider, PartnerProvider, ProductsProvider } from '../store';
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
        {/* Same keyboard behaviour on iOS & Android (incl. Android edge-to-edge). */}
        <KeyboardProvider>
          <SnackbarProvider>
            <ConfigSync>
              {/* The saved login (secure storage) is read first, so a logged-in partner opens on their boutique. */}
              <SessionRestore>
              {/* The boutique first: its orders load once it is logged in and approved. */}
              <PartnerProvider>
                <OrdersProvider>
                  {/* Dress sales are credited to the wallet in OrdersProvider. */}
                  <ProductsProvider>
                    {/* Push on the partner's phone: token after login, snackbar while open, tap opens it. */}
                    <PushSync />
                    <LiveSync />
                    {/* The live trip: the phone shares its location from Start trip to Reached, whichever screen is open. */}
                    <TripBroadcaster />
                    <NavigationContainer ref={navigationRef} theme={navTheme} initialState={initialState} onReady={openPendingPush}>
                      <RootNavigator />
                    </NavigationContainer>
                  </ProductsProvider>
                </OrdersProvider>
              </PartnerProvider>
              </SessionRestore>
            </ConfigSync>
          </SnackbarProvider>
        </KeyboardProvider>
      </SafeAreaProvider>
    </ApiProvider>
  );
}
