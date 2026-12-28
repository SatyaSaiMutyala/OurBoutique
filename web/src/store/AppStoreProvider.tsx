import { useMemo, useReducer, type ReactNode } from 'react';
import { StoreContext } from './context';
import { ShopProvider } from './ShopProvider';
import { loadSession } from '../services/api/session';
import { initialState, reducer, type State } from './state';

/** Signed in when this browser still has the customer's login. */
const startState = (): State => ({ ...initialState, signedIn: loadSession() !== null });

/**
 * App state: whether the customer is logged in and the booking draft.
 * Her profile, addresses, saved boutiques and orders come from the API (store/account.ts, store/hooks.ts).
 * Must sit inside SnackbarProvider (order actions show the server's sentence when refused).
 */
export function AppStoreProvider({ children }: { children: ReactNode }) {
  const [state, dispatch] = useReducer(reducer, undefined, startState);
  const value = useMemo(() => ({ state, dispatch }), [state]);
  return (
    <StoreContext.Provider value={value}>
      <ShopProvider>{children}</ShopProvider>
    </StoreContext.Provider>
  );
}
