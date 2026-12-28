/**
 * The address pin (Set Location): a real map under the design's pin. The phone's position, a search
 * suggestion or her own drag puts the pin at her door; Google tells the address under it; the pin is
 * saved with the address, so the tailor's trip map shows her door. Google is asked only when she does
 * something (helpers/fakeApi.ts counts every call).
 */
import { act, fireEvent, screen } from '@testing-library/react-native';
import { setDevice } from './helpers/device';
import { fakeApi, fakeGoogle } from './helpers/fakeApi';
import { renderApp, settle, stackState } from './helpers/renderApp';
import { type } from './helpers/ui';

jest.useFakeTimers();

type Geo = { move: (lat: number, lng: number, accuracy?: number) => void; deny: () => void };
const geo = (globalThis as unknown as { __geo: Geo }).__geo;
const settings = () => (globalThis as unknown as { __testConfig: { settings: { mapsKey: string } } }).__testConfig.settings;
const KEY = 'AIzaSyTestKey_1234567890abcd';

async function tap(matcher: string | RegExp) {
  const byLabel = screen.queryAllByLabelText(matcher);
  const nodes = byLabel.length ? byLabel : screen.getAllByText(matcher);
  await fireEvent.press(nodes[nodes.length - 1]);
  await settle();
}
const seen = (matcher: string | RegExp) => expect(screen.getAllByText(matcher).length).toBeGreaterThan(0);
const priya = () => fakeApi.customers.find(c => c.phone === '+919876543210') ?? fakeApi.customers[0]!;
const newest = () => priya().addresses[priya().addresses.length - 1]!;

/** Her finger moves the map; it stops with this spot under the pin. */
async function dragMapTo(lat: number, lng: number) {
  const map = screen.getByTestId('map');
  await act(async () => map.props.onRegionChangeComplete({ latitude: lat, longitude: lng, latitudeDelta: 0.005, longitudeDelta: 0.005 }, { isGesture: true }));
  await settle(100);
}

/** Her name and flat (the screen opened straight away, before her profile loaded). */
async function fillIn(flat: string) {
  await type('Your name', 'Priya Sharma');
  await type('Flat / Floor', flat);
}

beforeEach(() => {
  setDevice('phone');
  settings().mapsKey = KEY;
});

it('a new address starts where the phone is, with the address under the pin, and saves the pin', async () => {
  geo.move(17.4156, 78.4347);
  const view = await renderApp(stackState('SetLocation', { mode: 'add' }));
  seen('Banjara Hills');
  seen('8-2-120, Road No. 2, Hyderabad 500034');
  expect(fakeGoogle.geocodeCalls).toBe(1);
  await fillIn('Flat 7');
  await tap('Save Address');
  expect(newest()).toMatchObject({ area: 'Banjara Hills', line1: '8-2-120, Road No. 2', pincode: '500034', flat: 'Flat 7', latitude: 17.4156, longitude: 78.4347 });
  await view.unmount();
});

it('search: suggestions after a pause in typing (one request), the picked place fills the address', async () => {
  const view = await renderApp(stackState('SetLocation', { mode: 'add' }));
  const search = screen.getByLabelText('Search area or street name');
  await fireEvent.changeText(search, 'Ino');
  await fireEvent.changeText(search, 'Inor');
  await fireEvent.changeText(search, 'Inorbit');
  await settle(100);
  expect(fakeGoogle.suggestCalls).toBe(0); // still typing
  await settle(400);
  expect(fakeGoogle.suggestCalls).toBe(1);
  await tap('Inorbit Mall, Madhapur, Hyderabad, Telangana');
  seen('Madhapur');
  seen('Inorbit Mall, Hyderabad 500081');
  await fillIn('Shop 12');
  await tap('Save Address');
  expect(newest()).toMatchObject({ area: 'Madhapur', line1: 'Inorbit Mall', latitude: 17.4344, longitude: 78.3866 });
  await view.unmount();
});

it('her own drag looks the spot up once it stops; the same spot is not asked again', async () => {
  const view = await renderApp(stackState('SetLocation', { mode: 'add' }));
  const before = fakeGoogle.geocodeCalls;
  await dragMapTo(17.4156, 78.4347);
  expect(fakeGoogle.geocodeCalls).toBe(before + 1);
  seen('Banjara Hills');
  await dragMapTo(17.41561, 78.43471); // a metre: the same spot
  expect(fakeGoogle.geocodeCalls).toBe(before + 1);
  // Nothing more while the screen sits open.
  await settle(5 * 60 * 1000);
  expect(fakeGoogle.geocodeCalls + fakeGoogle.suggestCalls + fakeGoogle.detailCalls).toBe(before + 1);
  await view.unmount();
});

it('without the admin’s maps key: no Google at all, the pin still saves with the typed address', async () => {
  settings().mapsKey = '';
  const view = await renderApp(stackState('SetLocation', { mode: 'add' }));
  await dragMapTo(17.44, 78.39);
  await fireEvent.changeText(screen.getByLabelText('Search area or street name'), 'Inorbit');
  await settle(500);
  expect(fakeGoogle).toEqual({ suggestCalls: 0, detailCalls: 0, geocodeCalls: 0, routeCalls: 0 });
  await fillIn('Flat 9');
  await tap('Save Address');
  expect(newest()).toMatchObject({ flat: 'Flat 9', latitude: 17.44, longitude: 78.39 });
  await view.unmount();
});

it('location refused: she is told to allow it or move the map', async () => {
  geo.deny();
  const view = await renderApp(stackState('SetLocation', { mode: 'add' }));
  await tap('Use current location');
  seen('Allow location for OurBoutique in Settings, or move the map to your door');
  await view.unmount();
});

it('editing a saved address opens on its pin, without asking the phone', async () => {
  const home = priya().addresses[0]!;
  Object.assign(home, { latitude: 17.4326, longitude: 78.4071 });
  geo.move(17.5, 78.5);
  const view = await renderApp(stackState('SetLocation', { mode: 'edit', addressId: home.id }));
  // Saved pin, not the phone's position, and nothing looked up.
  expect(fakeGoogle.geocodeCalls).toBe(0);
  await type('Your name', 'Priya Sharma');
  await tap('Save Address');
  expect(priya().addresses.find(a => a.id === home.id)).toMatchObject({ latitude: 17.4326, longitude: 78.4071 });
  await view.unmount();
});
