/**
 * The live trip in the partner app: Start trip on the order → the phone shares its location (on iPhone
 * over the socket, as `trip:send`) → the trip map → Reached, only within 200 m of her pin. The fake API
 * (helpers/fakeOrders.ts) applies the backend's rules and sentences; the phone's GPS is
 * global.__geo (jest.setup.js); jest runs as an iPhone.
 */
import { act, fireEvent, screen } from '@testing-library/react-native';
import { Alert, Linking } from 'react-native';
import { setDevice } from './helpers/device';
import { fakeApi, fakeGoogle } from './helpers/fakeApi';
import { fakeOrders } from './helpers/fakeOrders';
import { emittedOf, fakeSockets, socketAnswers } from './helpers/fakeSocket';
import { renderApp, settle, stackState } from './helpers/renderApp';

jest.useFakeTimers();

type Geo = { move: (lat: number, lng: number, accuracy?: number) => void; deny: () => void; config: { enableBackgroundLocationUpdates?: boolean } | null };
const geo = (globalThis as unknown as { __geo: Geo }).__geo;
const settings = () => (globalThis as unknown as { __testConfig: { settings: { mapsKey: string } } }).__testConfig.settings;

async function tap(matcher: string | RegExp) {
  const byLabel = screen.queryAllByLabelText(matcher);
  const nodes = byLabel.length ? byLabel : screen.getAllByText(matcher);
  await fireEvent.press(nodes[nodes.length - 1]);
  await settle();
}
const seen = (matcher: string | RegExp) => expect(screen.getAllByText(matcher).length).toBeGreaterThan(0);
const order = (id: string) => fakeOrders.list.find(o => o.id === id)!;
const moveTo = async (lat: number, lng: number, accuracy = 8) => {
  await act(async () => geo.move(lat, lng, accuracy));
  await settle(100);
};
const tripSockets = () => fakeSockets.filter(s => s.emitted.some(e => e.event === 'trip:send'));

/** Priya's door in Jubilee Hills, and two places on the way. */
const DOOR = { lat: 17.4326, lng: 78.4071 };
const FAR = { lat: 17.4426, lng: 78.4071 }; // ~1.1 km north
const NEAR = { lat: 17.4338, lng: 78.4071 }; // ~130 m

let alerts: string[] = [];
beforeEach(() => {
  setDevice('phone');
  alerts = [];
  // The confirm dialogs: the partner taps the last (yes) button.
  jest.spyOn(Alert, 'alert').mockImplementation((title, _message, buttons) => {
    alerts.push(String(title));
    buttons?.[buttons.length - 1]?.onPress?.();
  });
  jest.spyOn(Linking, 'openSettings').mockResolvedValue(undefined);
  const o = order('MB1024');
  o.status = 'accepted';
  o.visit.pin = DOOR;
});

afterEach(() => jest.restoreAllMocks());

it('Start trip → her map follows the phone → Reached only within 200 m → the visit code', async () => {
  const view = await renderApp(stackState('OrderDetails', { orderId: 'MB1024' }));
  seen('Live location');
  await tap('Start trip to the customer');
  seen('Trip started · Priya can see you on the map. Tap Reached at her door.');
  expect(order('MB1024').trip).toMatchObject({ kind: 'visit', endedAt: null });
  seen('On the way for the visit'); // the trip map

  // Far away: Reached waits, and says how far.
  await moveTo(FAR.lat, FAR.lng);
  seen('1.1 km from Priya');
  expect(screen.getByRole('button', { name: 'Reached' })).toBeDisabled();
  // The iPhone shares the point over the socket, with background location on.
  expect(emittedOf('trip:send')).toContainEqual({ orderId: 'MB1024', lat: FAR.lat, lng: FAR.lng, accuracy: 8 });
  expect(geo.config?.enableBackgroundLocationUpdates).toBe(true);

  // At the door: Reached → asked first → the server's sentence → check her visit code.
  await moveTo(NEAR.lat, NEAR.lng);
  seen('You’re at the address');
  await tap('Reached');
  expect(alerts).toContain('Have you reached?');
  seen('Reached · Priya knows you’re at the door.');
  expect(order('MB1024').trip).toMatchObject({ reachedAt: expect.any(String), endedAt: expect.any(String) });
  seen('Verify at doorstep');
  // Sharing stopped: the trip's socket is closed and background location is off again.
  await settle();
  expect(tripSockets().every(s => s.closed)).toBe(true);
  expect(geo.config?.enableBackgroundLocationUpdates).toBe(false);
  await view.unmount();
});

it('standing still at a signal: the last point is repeated after 12–15 s of quiet, not sooner', async () => {
  const view = await renderApp(stackState('OrderDetails', { orderId: 'MB1024' }));
  await tap('Start trip to the customer');
  await moveTo(FAR.lat, FAR.lng);
  const before = emittedOf('trip:send').length;
  await settle(6000); // nothing new for 6 s: nothing sent
  expect(emittedOf('trip:send').length).toBe(before);
  await settle(9000); // 15 s quiet: the heartbeat (checked every 3 s) has repeated the point once
  expect(emittedOf('trip:send').length).toBe(before + 1);
  expect(emittedOf('trip:send').at(-1)).toEqual({ orderId: 'MB1024', lat: FAR.lat, lng: FAR.lng, accuracy: 8 });
  await view.unmount();
});

it('the server says the trip is over (the customer cancelled): sharing stops and the order reloads', async () => {
  const view = await renderApp(stackState('Trip', { orderId: 'MB1024' }));
  await tap('Start trip to the customer');
  // Meanwhile the order was cancelled on the server: its trip ended there.
  order('MB1024').status = 'cancelled';
  order('MB1024').trip = { ...order('MB1024').trip!, endedAt: new Date().toISOString() };
  socketAnswers['trip:send'] = { ok: true, active: false };
  const loads = fakeApi.calls.filter(c => c === 'GET /partner/orders').length;
  await moveTo(FAR.lat, FAR.lng);
  await settle();
  expect(fakeApi.calls.filter(c => c === 'GET /partner/orders').length).toBeGreaterThan(loads);
  seen('This trip has ended');
  expect(tripSockets().every(s => s.closed)).toBe(true);
  await view.unmount();
});

it('a tap on Reached too far away is refused by the server too (same 200 m rule)', async () => {
  const view = await renderApp(stackState('Trip', { orderId: 'MB1024' }));
  await tap('Start trip to the customer');
  await moveTo(FAR.lat, FAR.lng);
  // GPS jumps near for a moment, then the server checks the position sent with Reached.
  await moveTo(NEAR.lat, NEAR.lng);
  order('MB1024').visit.pin = { lat: 17.45, lng: 78.4071 }; // the server's pin is ~1.8 km further
  await tap('Reached');
  seen('You are 1.8 km from the customer. Tap Reached within 200 m of the address.');
  expect(order('MB1024').trip?.endedAt).toBeNull();
  await view.unmount();
});

it('End trip without reaching: sharing stops and the order page offers Start again', async () => {
  const view = await renderApp(stackState('OrderDetails', { orderId: 'MB1024' }));
  await tap('Start trip to the customer');
  await tap('End trip');
  expect(alerts).toContain('End this trip?');
  seen('Trip ended · location sharing stopped.');
  expect(order('MB1024').trip?.endedAt).toEqual(expect.any(String));
  seen('Start trip to the customer'); // back on the order
  await view.unmount();
});

it('an address without a map pin: Reached works at the door, no distance check', async () => {
  order('MB1024').visit.pin = null;
  const view = await renderApp(stackState('Trip', { orderId: 'MB1024' }));
  await tap('Start trip to the customer');
  seen('No map pin for this address');
  await tap('Reached');
  seen('Reached · Priya knows you’re at the door.');
  await view.unmount();
});

it('location refused: the trip map says how to allow it', async () => {
  geo.deny();
  const view = await renderApp(stackState('Trip', { orderId: 'MB1024' }));
  await tap('Start trip to the customer');
  seen('Allow location to mark Reached');
  expect(alerts).toContain('Location permission needed');
  await view.unmount();
});

it('the delivery trip: only once the boutique hands the order over to deliver it itself', async () => {
  const view = await renderApp(stackState('OrderDetails', { orderId: 'MB1028' }));
  expect(screen.queryByText('Live location')).toBeNull(); // ready: no trip yet
  await view.unmount();
  Object.assign(order('MB1028'), { status: 'outForDelivery', delivery: { by: 'self', agent: null, at: new Date().toISOString() } });
  const again = await renderApp(stackState('OrderDetails', { orderId: 'MB1028' }));
  await tap('Start delivery trip');
  seen(/^Delivery trip started · .+ can see you on the map\.$/);
  expect(order('MB1028').trip).toMatchObject({ kind: 'delivery' });
  await again.unmount();
});

it('the route line: Google is asked once when the map opens and again only after 3 minutes', async () => {
  settings().mapsKey = 'AIzaSyTestKey_1234567890abcd';
  const view = await renderApp(stackState('Trip', { orderId: 'MB1024' }));
  await tap('Start trip to the customer');
  await moveTo(FAR.lat, FAR.lng);
  expect(fakeGoogle.routeCalls).toBe(1);
  seen(/^Arriving in \d+ mins?$/);
  // New points on the road within 3 minutes: no new request.
  await moveTo(17.442, 78.4071);
  await moveTo(17.441, 78.4071);
  expect(fakeGoogle.routeCalls).toBe(1);
  await settle(3 * 60 * 1000);
  await moveTo(17.44, 78.4071);
  expect(fakeGoogle.routeCalls).toBe(2);
  await view.unmount();
});

it('the app reopened mid-trip: sharing picks up by itself, the customer is not told twice', async () => {
  // The trip was started before the app closed (the token is gone with it). An order no other test
  // started, so no token is held in memory either.
  Object.assign(order('MB1035'), { status: 'accepted', visit: { ...order('MB1035').visit, pin: DOOR } });
  order('MB1035').trip = { id: 'trip-MB1035-visit', kind: 'visit', startedAt: new Date().toISOString(), reachedAt: null, endedAt: null, last: null };
  const view = await renderApp(stackState('MainTabs'));
  await moveTo(FAR.lat, FAR.lng);
  expect(fakeApi.calls).toContain('POST /partner/orders/MB1035/trip');
  expect(fakeOrders.tripsStarted).toBe(0); // the same trip, no new one
  expect(emittedOf('trip:send')).toContainEqual({ orderId: 'MB1035', lat: FAR.lat, lng: FAR.lng, accuracy: 8 });
  expect(screen.queryByText(/^Trip started/)).toBeNull(); // no snackbar for a trip already under way
  await view.unmount();
});
