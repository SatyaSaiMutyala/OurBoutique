import { act, screen } from '@testing-library/react-native';
import { RefreshControl } from 'react-native';
import { ADVANCE_PCT, APP_SETTINGS, COUPONS, DEFAULT_CONTENT, DEFAULT_SERVICES, PLATFORM_SETTINGS, applyAppConfig, type AppConfig } from '../src/contract';
import { renderApp, settle, stackState } from './helpers/renderApp';

/** Settings and services come from the API (admin → Settings / Services & designs). */
declare global {
  var __testConfig: AppConfig;
}

const defaults = (): AppConfig => ({ settings: JSON.parse(JSON.stringify(APP_SETTINGS)), services: JSON.parse(JSON.stringify(DEFAULT_SERVICES)), coupons: JSON.parse(JSON.stringify(COUPONS)), content: JSON.parse(JSON.stringify(DEFAULT_CONTENT)) });

beforeEach(() => {
  jest.useFakeTimers();
  globalThis.__testConfig = defaults();
});
afterEach(() => {
  globalThis.__testConfig = defaults();
  applyAppConfig(defaults());
  jest.useRealTimers();
});

it('shows the admin’s advance %, visit slots and new service once the app has loaded them', async () => {
  globalThis.__testConfig.settings.advancePct = 50;
  globalThis.__testConfig.settings.visitSlots = ['11:00 AM', '8:00 PM'];
  globalThis.__testConfig.services.push({ id: 'salwar-suit', name: 'Salwar Suit', active: true, subServices: [], designLevels: [] });
  await renderApp(stackState('PaymentMethods'));
  expect(await screen.findByText(/Nothing is paid at booking: 50% after the tailor measures you/)).toBeTruthy();
  expect(ADVANCE_PCT).toBe(50);
  expect(PLATFORM_SETTINGS.visitSlots).toEqual(['11:00 AM', '8:00 PM']);
});

it('pull-to-refresh loads the admin’s change — no polling', async () => {
  await renderApp(stackState('PaymentMethods'));
  expect(await screen.findByText(/Nothing is paid at booking: 40%/)).toBeTruthy();
  globalThis.__testConfig.settings.advancePct = 50;
  // React Native's test mock keeps the last mounted RefreshControl: pull it.
  const pull = (RefreshControl as unknown as { latestRef: { props: { onRefresh: () => Promise<void> } } }).latestRef;
  await act(async () => {
    await pull.props.onRefresh();
  });
  await settle(100);
  expect(await screen.findByText(/Nothing is paid at booking: 50%/)).toBeTruthy();
});

it('keeps the built-in values and says so when the server can’t be reached', async () => {
  const realFetch = globalThis.fetch;
  globalThis.fetch = jest.fn(async () => {
    throw new TypeError('Network request failed');
  }) as unknown as typeof fetch;
  try {
    await renderApp(stackState('PaymentMethods'));
    expect(await screen.findByText('We can’t reach our servers right now. Please try again in a moment.')).toBeTruthy();
    expect(screen.getByText(/Nothing is paid at booking: 40%/)).toBeTruthy();
  } finally {
    globalThis.fetch = realFetch;
  }
});

it('uses the admin’s photos for services and types (a type without one shows its service’s)', () => {
  const config = defaults();
  const blouse = config.services.find(s => s.id === 'blouse')!;
  blouse.image = 'https://cdn.test/uploads/service-photo/blouse.jpg';
  const kurthi = config.services.find(s => s.id === 'kurthi')!;
  kurthi.image = 'https://cdn.test/uploads/service-photo/kurthi.jpg';
  kurthi.subServices[0]!.image = 'https://cdn.test/uploads/service-photo/anarkali.jpg';
  applyAppConfig(config);
  const { servicesFor } = jest.requireActual('../src/data/booking') as typeof import('../src/data/booking');
  const byItem = Object.fromEntries(servicesFor('sri-vani').map(s => [s.itemId, s.image]));
  expect(byItem.blouse).toEqual({ uri: 'https://cdn.test/uploads/service-photo/blouse.jpg' });
  expect(byItem[kurthi.subServices[0]!.id]).toEqual({ uri: 'https://cdn.test/uploads/service-photo/anarkali.jpg' });
  const otherType = kurthi.subServices[1];
  if (otherType && byItem[otherType.id]) expect(byItem[otherType.id]).toEqual({ uri: 'https://cdn.test/uploads/service-photo/kurthi.jpg' });
  expect(byItem.gown).not.toHaveProperty('uri'); // no photo: the app's own picture
});
