import type { InitialState } from '@react-navigation/native';
import { RefreshControl } from 'react-native';
import { act, render } from '@testing-library/react-native';
import type { TabName } from '../../src/navigation/goToTab';
import App from '../../src/app/App';

/** Renders the whole app, then lets entry animations / timers settle. */
export async function renderApp(initialState?: InitialState) {
  const view = await render(<App initialState={initialState} />);
  // Settings and boutiques load first, then the saved login and the account.
  await settle();
  await settle();
  return view;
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
export const tabState = (tab: TabName, params?: object): InitialState => ({
  routes: [{ name: 'MainTabs', state: { routes: [{ name: tab, params }] } }],
});

/**
 * Pull-to-refresh on the screen showing (React Native's test mock keeps the last mounted
 * RefreshControl): the app loads settings, boutiques and her orders again — what she does to see
 * what the boutique changed in the partner app (no polling).
 */
export async function pullToRefresh() {
  const pull = (RefreshControl as unknown as { latestRef: { props: { onRefresh: () => Promise<void> } } }).latestRef;
  await act(async () => {
    await pull.props.onRefresh();
  });
  await settle(100);
}
