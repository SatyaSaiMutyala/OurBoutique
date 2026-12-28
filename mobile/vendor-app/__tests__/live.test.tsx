/**
 * Live updates (WebSocket): while the boutique is logged in the server says what changed and the app
 * loads it again — a new booking, a payment, the admin's new settings. Nothing on a timer.
 */
import { act } from '@testing-library/react-native';
import { LIVE_SPREAD_MS } from '../src/contract';
import { fakeApi } from './helpers/fakeApi';
import { fakeSockets, liveReconnect, liveSend, liveToken } from './helpers/fakeSocket';
import { renderApp, settle, tabState } from './helpers/renderApp';

jest.useFakeTimers();

const count = (call: string) => fakeApi.calls.filter(c => c === call).length;
const server = async (fn: () => void) => {
  await act(async () => fn());
  await settle();
};

describe('live updates', () => {
  it('logs the socket in with the boutique’s token; a new booking reloads its orders at once', async () => {
    const view = await renderApp(tabState('Home'));
    const socket = fakeSockets.find(s => !s.closed)!;
    expect(liveToken(socket)).toBeTruthy();
    const before = count('GET /partner/orders');
    await server(() => liveSend({ tags: ['notifications', 'orders'], id: 'MB1046' }));
    expect(count('GET /partner/orders')).toBe(before + 1);
    await view.unmount();
    expect(socket.closed).toBe(true);
  });

  it('a paid withdrawal reloads the wallet; something it can’t read changes nothing', async () => {
    const view = await renderApp(tabState('Home'));
    const before = count('GET /partner/wallet');
    await server(() => liveSend({ tags: ['wallet'] }));
    expect(count('GET /partner/wallet')).toBe(before + 1);
    const calls = fakeApi.calls.length;
    await server(() => liveSend('garbage'));
    expect(fakeApi.calls.length).toBe(calls);
    await view.unmount();
  });

  it('the admin’s new settings: each phone reloads them within a few seconds', async () => {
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

  it('back after the connection dropped: catches up on its orders', async () => {
    const view = await renderApp(tabState('Home'));
    const before = count('GET /partner/orders');
    await server(() => liveReconnect());
    expect(count('GET /partner/orders')).toBe(before + 1);
    await view.unmount();
  });
});
