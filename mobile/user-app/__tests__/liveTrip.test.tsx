/**
 * The boutique's live trip on Track order: she sees the scooter on a map while the trip is open. The
 * points come over the live socket (`trip:watch`, then `trip:point`), never from a timed request; the
 * road comes from Google's Routes API when the map opens, then only when due (contract/route.ts).
 */
import { act, screen } from '@testing-library/react-native';
import type { OrderView, TripView } from '../src/contract';
import { fakeApi, fakeGoogle } from './helpers/fakeApi';
import { fakeOrders } from './helpers/fakeOrders';
import { emittedOf, liveSend, socketAnswers } from './helpers/fakeSocket';
import { renderApp, settle, stackState } from './helpers/renderApp';

jest.useFakeTimers();

const settings = () => (globalThis as unknown as { __testConfig: { settings: { mapsKey: string } } }).__testConfig.settings;
const order = (id: string) => fakeOrders.byCustomer.get('cus-priya')!.find(o => o.id === id) as OrderView;
const count = (call: string) => fakeApi.calls.filter(c => c === call).length;
const seen = (matcher: string | RegExp) => expect(screen.getAllByText(matcher).length).toBeGreaterThan(0);

/** Priya's door in Jubilee Hills, the boutique ~1.1 km north, then halfway along the road. */
const DOOR = { lat: 17.4326, lng: 78.4071 };
const FAR = { lat: 17.4426, lng: 78.4071 };
const HALF = { lat: 17.4376, lng: 78.4071 };

const pointAt = (p: { lat: number; lng: number }) => ({ ...p, accuracy: 8, at: new Date().toISOString() });
const openTrip = (kind: TripView['kind']): TripView => ({ id: 'trip-1', kind, startedAt: new Date().toISOString(), reachedAt: null, endedAt: null, last: pointAt(FAR) });

function startTrip(id: string, kind: TripView['kind']) {
  const o = order(id);
  const trip = openTrip(kind);
  o.trip = trip;
  o.visit.pin = DOOR;
  socketAnswers['trip:watch'] = { ok: true, trip, pin: DOOR };
  return trip;
}

beforeEach(() => {
  settings().mapsKey = 'AIzaSyTestKey_1234567890abcd';
});
afterEach(() => {
  settings().mapsKey = '';
});

it('the visit trip: the map, the arrival time off the road, points over the socket, "last seen" when quiet', async () => {
  startTrip('MB1031', 'visit');
  const view = await renderApp(stackState('TrackOrder', { orderId: 'MB1031' }));
  expect(screen.getByTestId('map')).toBeTruthy();
  expect(emittedOf('trip:watch')).toEqual([{ orderId: 'MB1031' }]);
  seen(/^Arriving in \d+ mins?$/);
  seen(/is on the way to you/);
  expect(fakeGoogle.routeCalls).toBe(1);

  // The boutique moves along the road: the scooter follows; the road isn't asked for again.
  await act(async () => liveSend({ orderId: 'MB1031', ...pointAt(HALF) }, 'trip:point'));
  await settle(5000);
  seen(/^Arriving in \d+ mins?$/);
  expect(fakeGoogle.routeCalls).toBe(1);

  // Their phone goes quiet: after 35 s the banner says when it last heard, then counts the minutes.
  await settle(31_000);
  seen('Last seen under a minute ago');
  await settle(30_000);
  seen('Last seen 1 min ago');
  // A point again: live once more.
  await act(async () => liveSend({ orderId: 'MB1031', ...pointAt(HALF) }, 'trip:point'));
  await settle(100);
  seen(/^Arriving in \d+ mins?$/);

  // Another order's points are not hers to see.
  await act(async () => liveSend({ orderId: 'MB1024', ...pointAt(DOOR) }, 'trip:point'));
  await settle(100);
  seen(/^Arriving in \d+ mins?$/);

  // Reached / ended: her order reloads and the map goes.
  const orders = count('GET /me/orders');
  order('MB1031').trip = { ...order('MB1031').trip!, reachedAt: new Date().toISOString(), endedAt: new Date().toISOString() };
  await act(async () => liveSend({ orderId: 'MB1031' }, 'trip:changed'));
  await settle();
  expect(count('GET /me/orders')).toBe(orders + 1);
  expect(screen.queryByTestId('map')).toBeNull();
  expect(emittedOf('trip:unwatch')).toEqual([{ orderId: 'MB1031' }]);
  await view.unmount();
});

it('the delivery trip says the order is on the way; without a maps key the scooter shows with no road', async () => {
  settings().mapsKey = '';
  startTrip('MB1024', 'delivery');
  const view = await renderApp(stackState('TrackOrder', { orderId: 'MB1024' }));
  expect(screen.getByTestId('map')).toBeTruthy();
  seen('On the way');
  seen('Your order is on the way');
  expect(fakeGoogle.routeCalls).toBe(0);
  await view.unmount();
});

it('no trip open: no map, nothing watched', async () => {
  const watched = emittedOf('trip:watch').length;
  const view = await renderApp(stackState('TrackOrder', { orderId: 'MB1031' }));
  expect(screen.queryByTestId('map')).toBeNull();
  expect(emittedOf('trip:watch').length).toBe(watched);
  await view.unmount();
});
