import { useMemo, useReducer, type ReactNode } from 'react';
import { StoreContext } from './context';
import { DemoPartnerAcceptance } from './DemoPartnerAcceptance';
import { ShopProvider } from './ShopProvider';
import { initialState, reducer } from './state';

/**
 * In-memory app state (dummy data until the backend is wired): auth, orders and the booking draft.
 * Must sit inside SnackbarProvider (the demo boutique announces accepted bookings).
 */
export function AppStoreProvider({ children }: { children: ReactNode }) {
  const [state, dispatch] = useReducer(reducer, initialState);
  const value = useMemo(() => ({ state, dispatch }), [state]);
  return (
    <StoreContext.Provider value={value}>
      <DemoPartnerAcceptance />
      <ShopProvider>{children}</ShopProvider>
    </StoreContext.Provider>
  );
}
