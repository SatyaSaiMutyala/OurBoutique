/**
 * Phase 8: push on her phone. After login the app asks permission and saves this phone's token; a push
 * while the app is open shows in the snackbar ("View" opens the order) and loads that order again;
 * tapping one in the background opens it; logout removes the phone; the Account switch is saved.
 */
import { act, screen } from '@testing-library/react-native';
import { fakeApi } from './helpers/fakeApi';
import { renderApp, settle, tabState } from './helpers/renderApp';
import { seen, tap } from './helpers/ui';

jest.useFakeTimers();

type Listener = (m: unknown) => void;
const push = (globalThis as unknown as { __push: { configured: boolean; permission: number; token: string; initial: unknown; listeners: { message: Listener[]; opened: Listener[]; token: ((t: string) => void)[] } } }).__push;
const remote = (title: string, body: string, data: Record<string, string>) => ({ notification: { title, body }, data });
const send = async (list: Listener[], m: unknown) => {
  await act(async () => list.forEach(fn => fn(m)));
  await settle();
};
const routeName = () => {
  const { navigationRef } = require('../src/navigation/navigationRef');
  return navigationRef.getCurrentRoute()?.name as string | undefined;
};

describe('push notifications', () => {
  beforeEach(() => {
    push.configured = true;
    push.permission = 1;
    push.token = 'fcm-test-token-1';
    push.initial = null;
  });
  afterAll(() => {
    push.configured = false;
  });

  it('saves the phone after login; a push while open shows with "View", reloads her orders and opens the order', async () => {
    const view = await renderApp(tabState('Home'));
    expect(fakeApi.devices).toEqual([{ token: 'fcm-test-token-1', platform: 'ios', customerId: 'cus-priya' }]);
    const before = fakeApi.calls.filter(c => c === 'GET /me/orders').length;
    await send(push.listeners.message, remote('Your order is on the way', '#MB1039 · Blouse', { kind: 'order', id: 'MB1039' }));
    seen('Your order is on the way · #MB1039 · Blouse');
    expect(fakeApi.calls.filter(c => c === 'GET /me/orders').length).toBe(before + 1);
    await tap('View');
    expect(routeName()).toBe('TrackOrder');
    await view.unmount();
  });

  it('a renewed token is saved again; tapping a push in the background opens the dress order', async () => {
    const view = await renderApp(tabState('Home'));
    await act(async () => push.listeners.token.forEach(fn => fn('fcm-test-token-2')));
    await settle();
    expect(fakeApi.devices.map(d => d.token)).toEqual(['fcm-test-token-1', 'fcm-test-token-2']);
    await send(push.listeners.opened, remote('Your order is packed', '#SO2043', { kind: 'dressOrder', id: 'SO2043' }));
    expect(routeName()).toBe('ShopOrder');
    await view.unmount();
  });

  it('no permission: nothing is saved and the app works as before', async () => {
    push.permission = 0;
    const view = await renderApp(tabState('Home'));
    expect(fakeApi.devices).toEqual([]);
    expect(fakeApi.calls).not.toContain('POST /devices');
    await view.unmount();
  });

  it('logout removes this phone; the Account switch turns order updates off on the server', async () => {
    const view = await renderApp(tabState('Account'));
    expect(fakeApi.devices).toHaveLength(1);
    await tap('Notifications, on');
    seen('Order updates turned off · you still see them in the app.');
    expect(fakeApi.customers[0]!.pushOn).toBe(false);
    screen.getAllByLabelText('Notifications, off');
    await tap('Logout');
    await tap('Log out');
    expect(fakeApi.devices).toEqual([]);
    await view.unmount();
  });
});
