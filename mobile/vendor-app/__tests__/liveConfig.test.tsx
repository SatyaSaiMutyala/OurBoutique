import { act, screen } from '@testing-library/react-native';
import { RefreshControl } from 'react-native';
import { APP_SETTINGS, COMMISSION_RATE, DEFAULT_SERVICES, applyAppConfig, type AppConfig } from '../src/contract';
import { renderApp, settle, stackState } from './helpers/renderApp';

/** Settings and services come from the API (admin → Settings / Services & designs). */
declare global {
  var __testConfig: AppConfig;
}

const defaults = (): AppConfig => ({ settings: JSON.parse(JSON.stringify(APP_SETTINGS)), services: JSON.parse(JSON.stringify(DEFAULT_SERVICES)) });
const salwar = { id: 'salwar-suit', name: 'Salwar Suit', active: true, subServices: [], designLevels: [] };

/** React Native's test mock keeps the last mounted RefreshControl: pull it. */
async function pullToRefresh() {
  const pull = (RefreshControl as unknown as { latestRef: { props: { onRefresh: () => Promise<void> } } }).latestRef;
  await act(async () => {
    await pull.props.onRefresh();
  });
  await settle(100);
}

beforeEach(() => {
  jest.useFakeTimers();
  globalThis.__testConfig = defaults();
});
afterEach(() => {
  globalThis.__testConfig = defaults();
  applyAppConfig(defaults());
  jest.useRealTimers();
});

it('shows the admin’s fees, commission and new service on Services & prices', async () => {
  globalThis.__testConfig.settings.fastrackFee = 350;
  globalThis.__testConfig.settings.commissionPct = 18;
  globalThis.__testConfig.services.push(salwar);
  await renderApp(stackState('PricesBank', { mode: 'manage' }));
  expect(await screen.findByText('₹350 extra')).toBeTruthy();
  expect(screen.getAllByText('Salwar Suit').length).toBeGreaterThan(0);
  expect(COMMISSION_RATE).toBe(0.18);
});

it('pull-to-refresh brings in a service the admin just added — no polling', async () => {
  await renderApp(stackState('PricesBank', { mode: 'manage' }));
  expect(await screen.findByText('Save prices')).toBeTruthy();
  expect(screen.queryByText('Salwar Suit')).toBeNull();
  globalThis.__testConfig.services.push(salwar);
  await pullToRefresh();
  expect((await screen.findAllByText('Salwar Suit')).length).toBeGreaterThan(0);
});

it('keeps the built-in values and says so when the server can’t be reached', async () => {
  const realFetch = globalThis.fetch;
  globalThis.fetch = jest.fn(async () => {
    throw new TypeError('Network request failed');
  }) as unknown as typeof fetch;
  try {
    await renderApp(stackState('PricesBank', { mode: 'manage' }));
    expect(await screen.findByText('We can’t reach our servers right now. Please try again in a moment.')).toBeTruthy();
    expect(screen.getByText('₹300 extra')).toBeTruthy();
  } finally {
    globalThis.fetch = realFetch;
  }
});

it('the Approved screen shows the admin’s free bookings and security deposit', async () => {
  await renderApp(stackState('Approved'));
  expect(await screen.findByText('Zero commission on your first 3 orders! · ₹2,000 security deposit after your first 3 orders')).toBeTruthy();
});

it('hides the offer when the admin takes commission on the first bookings and asks for no deposit', async () => {
  globalThis.__testConfig.settings.commissionOnFreeBookings = true;
  globalThis.__testConfig.settings.securityDeposit = 0;
  await renderApp(stackState('Approved'));
  expect(await screen.findByText('What happens next')).toBeTruthy();
  expect(screen.queryByText(/Zero commission|security deposit/)).toBeNull();
});
