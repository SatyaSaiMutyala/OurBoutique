import { NavigationContainer, DefaultTheme, type InitialState } from '@react-navigation/native';
import { KeyboardProvider } from 'react-native-keyboard-controller';
import { SafeAreaProvider } from 'react-native-safe-area-context';
import { RootNavigator } from '../navigation';
import { SnackbarProvider } from '../components/feedback';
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
    <SafeAreaProvider>
      {/* Same keyboard behaviour on iOS & Android (incl. Android edge-to-edge). */}
      <KeyboardProvider>
        <SnackbarProvider>
          {/* Inside the snackbar provider: order events (customer paid, delivery confirmed) show snackbars. */}
          <OrdersProvider>
            <PartnerProvider>
              {/* Dress sales are credited to the wallet in OrdersProvider. */}
              <ProductsProvider>
                <NavigationContainer theme={navTheme} initialState={initialState}>
                  <RootNavigator />
                </NavigationContainer>
              </ProductsProvider>
            </PartnerProvider>
          </OrdersProvider>
        </SnackbarProvider>
      </KeyboardProvider>
    </SafeAreaProvider>
  );
}
