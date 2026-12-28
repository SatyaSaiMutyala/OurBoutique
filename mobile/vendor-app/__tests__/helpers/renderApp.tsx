import type { InitialState } from '@react-navigation/native';
import { act, render } from '@testing-library/react-native';
import { RefreshControl } from 'react-native';
import App from '../../src/app/App';
import { loadSession } from '../../src/services/api/session';
import { logInSriVani } from './fakeApi';

/**
 * Renders the whole app, then lets entry animations / timers settle. Opening a screen directly
 * (`initialState`) starts logged in as Sri Vani, so her boutique and orders load from the fake API.
 */
export async function renderApp(initialState?: InitialState) {
  if (initialState && !loadSession()) logInSriVani();
  const view = await render(<App initialState={initialState} />);
  // The saved login is read, then the boutique, then its orders.
  await settle();
  await settle();
  return view;
}

/**
 * Pull-to-refresh on the screen showing (React Native's test mock keeps the last mounted
 * RefreshControl): the app loads the boutique and its orders again — how the partner sees what the
 * customer did in her app (no polling).
 */
export async function pullToRefresh() {
  const pull = (RefreshControl as unknown as { latestRef: { props: { onRefresh: () => Promise<void> } } }).latestRef;
  await act(async () => {
    await pull.props.onRefresh();
  });
  await settle(100);
}

/** Advances fake timers inside act so animations and delayed effects flush. */
export async function settle(ms = 1500) {
  await act(async () => {
    jest.advanceTimersByTime(ms);
  });
}

/** Navigation state that opens a stack screen directly (with MainTabs underneath for "back"). */
export const stackState = (name: string, params?: object): InitialState => ({
  routes: [{ name: 'MainTabs' }, { name, params }],
  index: 1,
});

/** Navigation state that opens a bottom-tab screen. */
export const tabState = (tab: 'Home' | 'Work' | 'Orders' | 'Money' | 'Store'): InitialState => ({
  routes: [{ name: 'MainTabs', state: { routes: [{ name: tab }] } }],
});
