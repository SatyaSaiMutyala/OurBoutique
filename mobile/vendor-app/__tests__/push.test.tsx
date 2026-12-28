/**
 * Phase 8: push on the partner's phone. After login the app saves this phone's token; a push while the
 * app is open shows in the snackbar ("View" opens it) and loads that data again; tapping one in the
 * background opens the right screen; logout removes the phone.
 */
import { act, fireEvent, screen } from '@testing-library/react-native';
import { navigationRef } from '../src/navigation/navigationRef';
import { setDevice } from './helpers/device';
import { fakeApi } from './helpers/fakeApi';
import { renderApp, settle, tabState } from './helpers/renderApp';

jest.useFakeTimers();

type Listener = (m: unknown) => void;
const push = (globalThis as unknown as { __push: { configured: boolean; permission: number; token: string; initial: unknown; listeners: { message: Listener[]; opened: Listener[]; token: ((t: string) => void)[] } } }).__push;
const remote = (title: string, body: string, data: Record<string, string>) => ({ notification: { title, body }, data });
const send = async (list: Listener[], m: unknown) => {
  await act(async () => list.forEach(fn => fn(m)));
  await settle();
};
async function tap(matcher: string | RegExp) {
  const byLabel = screen.queryAllByLabelText(matcher);
  const nodes = byLabel.length ? byLabel : screen.getAllByText(matcher);
  await fireEvent.press(nodes[nodes.length - 1]);
  await settle();
}
const route = () => navigationRef.getCurrentRoute();

describe('push notifications', () => {
  beforeEach(() => {
    setDevice('phone');
    push.configured = true;
    push.permission = 1;
    push.token = 'fcm-partner-token-1';
    push.initial = null;
  });
  afterAll(() => {
    push.configured = false;
  });

  it('saves the phone; a new booking while open shows with "View", reloads the orders and opens the order', async () => {
    const view = await renderApp(tabState('Home'));
    expect(fakeApi.devices.map(d => d.token)).toEqual(['fcm-partner-token-1']);
    const before = fakeApi.calls.filter(c => c.startsWith('GET /partner/orders')).length;
    await send(push.listeners.message, remote('New booking · #MB1024', 'Priya · Blouse × 2. Accept or decline it now.', { kind: 'order', id: 'MB1024' }));
    expect(screen.getAllByText('New booking · #MB1024 · Priya · Blouse × 2. Accept or decline it now.').length).toBeGreaterThan(0);
    expect(fakeApi.calls.filter(c => c.startsWith('GET /partner/orders')).length).toBeGreaterThan(before);
    await tap('View');
    expect(route()?.name).toBe('OrderDetails');
    expect(route()?.params).toEqual({ orderId: 'MB1024' });
    await view.unmount();
  });

  it('tapping pushes in the background opens a dress order to pack, then Money for a paid withdrawal', async () => {
    const view = await renderApp(tabState('Home'));
    await send(push.listeners.opened, remote('New dress order · #SO2036', 'Pink kurti · pack it for our delivery partner.', { kind: 'dressOrder', id: 'SO2036' }));
    expect(route()?.name).toBe('ProductOrder');
    await send(push.listeners.opened, remote('Withdrawal paid', '₹5,000 is on its way to your bank.', { kind: 'wallet' }));
    expect(route()?.name).toBe('Money');
    await view.unmount();
  });

  it('logout removes this phone', async () => {
    const view = await renderApp(tabState('Store'));
    expect(fakeApi.devices).toHaveLength(1);
    await tap('Logout');
    expect(fakeApi.devices).toEqual([]);
    expect(fakeApi.calls).toContain('POST /auth/logout');
    await view.unmount();
  });
});
