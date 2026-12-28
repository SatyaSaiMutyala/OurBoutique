/**
 * Live updates (WebSocket): while she is logged in the server says what changed and the app loads it
 * again — her order moving, the admin's new prices. Only her own kinds of change; nothing on a timer.
 */
import { act } from '@testing-library/react-native';
import { LIVE_SPREAD_MS } from '../src/contract';
import { fakeApi } from './helpers/fakeApi';
import { fakeSockets, liveRefuse, liveSend, liveToken } from './helpers/fakeSocket';
import { renderApp, settle, tabState } from './helpers/renderApp';

jest.useFakeTimers();

const count = (call: string) => fakeApi.calls.filter(c => c === call).length;
const server = async (fn: () => void) => {
  await act(async () => fn());
  await settle();
};

describe('live updates', () => {
  it('logs the socket in with her token; an order change reloads her orders at once', async () => {
    const view = await renderApp(tabState('Home'));
    const socket = fakeSockets.find(s => !s.closed)!;
    expect(liveToken(socket)).toBeTruthy();
    const before = count('GET /me/orders');
    await server(() => liveSend({ tags: ['orders'], id: 'MB1039' }));
    expect(count('GET /me/orders')).toBe(before + 1);
    await view.unmount();
    expect(socket.closed).toBe(true);
  });

  it('ignores what isn’t hers (a boutique’s wallet) and anything it can’t read', async () => {
    const view = await renderApp(tabState('Home'));
    const calls = fakeApi.calls.length;
    await server(() => liveSend({ tags: ['wallet'] }));
    await server(() => liveSend({ nonsense: true }));
    expect(fakeApi.calls.length).toBe(calls);
    await view.unmount();
  });

  it('the admin’s new settings: every phone reloads them, each within a few seconds', async () => {
    const view = await renderApp(tabState('Home'));
    const before = count('GET /config');
    await server(() => liveSend({ tags: ['config'], everyone: true }));
    await act(async () => {
      jest.advanceTimersByTime(LIVE_SPREAD_MS);
    });
    await settle();
    expect(count('GET /config')).toBe(before + 1);
    await view.unmount();
  });

  it('an expired token is renewed once; a login that can’t be renewed doesn’t connect again', async () => {
    const view = await renderApp(tabState('Home'));
    const refreshes = count('POST /auth/refresh');
    const orders = count('GET /me/orders');
    // (This fake server refuses every renewal: her session has ended.)
    await server(() => liveRefuse());
    expect(count('POST /auth/refresh')).toBe(refreshes + 1);
    expect(count('GET /me/orders')).toBe(orders);
    // Refused for another reason (blocked): no renewal is tried at all.
    await server(() => liveRefuse('account_blocked'));
    expect(count('POST /auth/refresh')).toBe(refreshes + 1);
    await view.unmount();
  });
});
