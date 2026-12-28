import { configureStore } from '@reduxjs/toolkit';
import { api } from '../api';
import { setSessionEndHandler } from '../api/baseQuery';
import { clearSession } from '../api/session';
import { apiFeedback } from './apiFeedback';
import boutiques from './slices/boutiques';
import customers from './slices/customers';
import orders from './slices/orders';
import services from './slices/services';
import settings from './slices/settings';
import ui, { notify, signOut } from './slices/ui';

export const makeStore = () => {
  const store = configureStore({
    reducer: { ui, settings, customers, boutiques, services, orders, [api.reducerPath]: api.reducer },
    middleware: getDefault => getDefault().prepend(apiFeedback.middleware).concat(api.middleware),
  });
  // Logged out elsewhere, turned off by a super admin, or 30 days unused: back to the login page.
  setSessionEndHandler(message => {
    if (!store.getState().ui.signedIn) return;
    clearSession();
    store.dispatch(signOut());
    store.dispatch(api.util.resetApiState());
    store.dispatch(notify({ message, severity: 'warning' }));
  });
  return store;
};

export type AppStore = ReturnType<typeof makeStore>;
export type RootState = ReturnType<AppStore['getState']>;
export type AppDispatch = AppStore['dispatch'];
