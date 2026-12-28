/**
 * Maps on the website: the boutique's live trip on Track order (points over the live socket, the road
 * from Google's Routes API only when due) and the address pin in the address dialog (Places and
 * Geocoding only when she does something). Google's map itself is a fake (fakeGoogleMaps.ts); without
 * the admin's maps key nothing of Google's is loaded or asked.
 */
import { act, screen, waitFor, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import type { OrderView, TripView } from '../contract';
import { fakeApi, fakeGoogle } from './fakeApi';
import { dragMap, fakeMaps, lastMap, resetFakeMaps } from './fakeGoogleMaps';
import { fakeOrders } from './fakeOrders';
import { emittedOf, liveSend, socketAnswers } from './fakeSocket';
import { renderApp, setViewport, VIEWPORTS } from './renderApp';

vi.mock('../services/maps/googleMaps', () => import('./fakeGoogleMaps'));

const KEY = 'AIzaSyTestKey_1234567890abcd';
const order = (id: string) => fakeOrders.byCustomer.get('cus-priya')!.find(o => o.id === id) as OrderView;
const priya = () => fakeApi.customers.find(c => c.phone === '9876543210')!;

/** Priya's door in Jubilee Hills, the boutique ~1.1 km north, then halfway along the road. */
const DOOR = { lat: 17.4326, lng: 78.4071 };
const FAR = { lat: 17.4426, lng: 78.4071 };
const HALF = { lat: 17.4376, lng: 78.4071 };

const pointAt = (p: { lat: number; lng: number }, agoMs = 0) => ({ ...p, accuracy: 8, at: new Date(Date.now() - agoMs).toISOString() });

function startTrip(id: string, kind: TripView['kind'], last = pointAt(FAR)) {
  const trip: TripView = { id: 'trip-1', kind, startedAt: new Date().toISOString(), reachedAt: null, endedAt: null, last };
  const o = order(id);
  o.trip = trip;
  o.visit.pin = DOOR;
  socketAnswers['trip:watch'] = { ok: true, trip, pin: DOOR };
  return trip;
}
/** The live card (it is drawn again once Google's map has loaded). */
const card = () => screen.getByTestId('live-trip');
const rider = () => fakeMaps.markers.find(m => m.title === 'The boutique' && m.map);

beforeEach(() => {
  resetFakeMaps();
  fakeApi.config.settings.mapsKey = KEY;
});

describe('the live trip on Track order', () => {
  it('desktop: the map, the arrival time off the road, points over the socket; the map goes when the trip ends', async () => {
    setViewport(VIEWPORTS.desktop);
    startTrip('MB1031', 'visit');
    renderApp('/orders/MB1031');
    expect(await within(await screen.findByTestId('live-trip-map').then(() => card())).findByText(/^Arriving in \d+ mins?$/)).toBeInTheDocument();
    expect(within(card()).getByText(/is on the way to you$/)).toBeInTheDocument();
    expect(emittedOf('trip:watch')).toEqual([{ orderId: 'MB1031' }]);
    expect(fakeGoogle.routeCalls).toBe(1);
    expect(rider()?.position).toEqual(FAR);
    // Her door and the road on the map.
    expect(fakeMaps.markers.some(m => m.title === 'Your home' && m.map)).toBe(true);
    expect(fakeMaps.lines.some(l => l.map && l.path.length > 1)).toBe(true);

    // The boutique moves along the road: the road isn't asked for again.
    act(() => liveSend({ orderId: 'MB1031', ...pointAt(HALF) }, 'trip:point'));
    // (The site's clock stands still in tests: move it on so the scooter rides there.)
    vi.setSystemTime(new Date(Date.now() + 12_000));
    await waitFor(() => expect(rider()?.position?.lat).toBeCloseTo(HALF.lat, 3));
    expect(fakeGoogle.routeCalls).toBe(1);
    // Another order's points are not hers.
    act(() => liveSend({ orderId: 'MB1024', ...pointAt(DOOR) }, 'trip:point'));

    // Reached: her order reloads and the map goes.
    order('MB1031').trip = { ...order('MB1031').trip!, reachedAt: new Date().toISOString(), endedAt: new Date().toISOString() };
    act(() => liveSend({ orderId: 'MB1031' }, 'trip:changed'));
    await waitFor(() => expect(screen.queryByTestId('live-trip')).not.toBeInTheDocument());
    expect(emittedOf('trip:unwatch')).toEqual([{ orderId: 'MB1031' }]);
  });

  it('phone view: their phone has been quiet for a while → when it was last seen', async () => {
    setViewport(VIEWPORTS.phone);
    startTrip('MB1024', 'delivery', pointAt(FAR, 3 * 60_000));
    renderApp('/orders/MB1024');
    await screen.findByTestId('live-trip-map');
    expect(within(card()).getByText('Last seen 3 mins ago')).toBeInTheDocument();
    expect(within(card()).getByText(/out of signal/)).toBeInTheDocument();
  });

  it('without the admin’s maps key: the card says where the trip is, with no map and no Google', async () => {
    fakeApi.config.settings.mapsKey = '';
    setViewport(VIEWPORTS.desktop);
    startTrip('MB1024', 'delivery');
    renderApp('/orders/MB1024');
    await screen.findByTestId('live-trip');
    expect(within(card()).getByText('On the way')).toBeInTheDocument();
    expect(within(card()).getByText('Your order is on the way')).toBeInTheDocument();
    expect(screen.queryByTestId('live-trip-map')).not.toBeInTheDocument();
    expect(fakeMaps.loads).toBe(0);
    expect(fakeGoogle.routeCalls).toBe(0);
  });

  it('no trip open: no map, nothing watched', async () => {
    setViewport(VIEWPORTS.desktop);
    renderApp('/orders/MB1031');
    expect((await screen.findAllByText(/MB1031/)).length).toBeGreaterThan(0);
    expect(screen.queryByTestId('live-trip')).not.toBeInTheDocument();
    expect(emittedOf('trip:watch')).toEqual([]);
  });
});

describe('the address pin', () => {
  it('search a place → its address fills in; drag the pin → the address under it; the pin is saved with it', async () => {
    setViewport(VIEWPORTS.desktop);
    const user = userEvent.setup();
    renderApp('/account/addresses');
    await user.click(await screen.findByRole('button', { name: /Add address/ }));
    const dialog = await screen.findByRole('dialog');
    await within(dialog).findByTestId('address-pin-map');

    await user.type(within(dialog).getByLabelText('Search area or street name'), 'Inorbit');
    await user.click(await within(dialog).findByText('Inorbit Mall'));
    await waitFor(() => expect(within(dialog).getByLabelText('Area')).toHaveValue('Madhapur'));
    expect(within(dialog).getByLabelText('Pincode')).toHaveValue('500081');
    expect(fakeGoogle.detailCalls).toBe(1);
    const suggests = fakeGoogle.suggestCalls;

    // She drags the map to her door: the spot under the pin is looked up once.
    act(() => dragMap(lastMap()!, { lat: 17.4415, lng: 78.3899 }));
    await waitFor(() => expect(within(dialog).getByLabelText('Area')).toHaveValue('Banjara Hills'));
    expect(within(dialog).getByLabelText('Flat / house no., street')).toHaveValue('8-2-120, Road No. 2');
    expect(fakeGoogle.geocodeCalls).toBe(1);
    // A drag that ends where it started (≈ the same spot): no look-up.
    act(() => dragMap(lastMap()!, { lat: 17.44151, lng: 78.38991 }));
    expect(fakeGoogle.geocodeCalls).toBe(1);
    // Picking a place put its name in the box: that is not another search.
    expect(fakeGoogle.suggestCalls).toBe(suggests);

    // Her own street line stays when she moves the pin again.
    const street = within(dialog).getByLabelText('Flat / house no., street');
    await user.clear(street);
    await user.type(street, 'Villa 9, Lake View Road');
    act(() => dragMap(lastMap()!, { lat: 17.45, lng: 78.39 }));
    await waitFor(() => expect(fakeGoogle.geocodeCalls).toBe(2));
    expect(street).toHaveValue('Villa 9, Lake View Road');

    await user.click(within(dialog).getByRole('button', { name: 'Save address' }));
    expect(await screen.findByText('Address added')).toBeInTheDocument();
    expect(priya().addresses.at(-1)).toMatchObject({ line1: 'Villa 9, Lake View Road', area: 'Banjara Hills', pincode: '500034', latitude: 17.45, longitude: 78.39 });
  });

  it('without the admin’s maps key: the typed address, no map, nothing asked of Google', async () => {
    fakeApi.config.settings.mapsKey = '';
    setViewport(VIEWPORTS.desktop);
    const user = userEvent.setup();
    renderApp('/account/addresses');
    await user.click(await screen.findByRole('button', { name: /Add address/ }));
    const dialog = await screen.findByRole('dialog');
    expect(within(dialog).queryByTestId('address-pin-map')).not.toBeInTheDocument();
    await user.type(within(dialog).getByLabelText('Flat / house no., street'), 'Villa 9, Lake View Road');
    await user.type(within(dialog).getByLabelText('Area'), 'Kondapur');
    await user.type(within(dialog).getByLabelText('Pincode'), '500084');
    await user.click(within(dialog).getByRole('button', { name: 'Save address' }));
    expect(await screen.findByText('Address added')).toBeInTheDocument();
    expect(priya().addresses.at(-1)).toMatchObject({ area: 'Kondapur', latitude: null, longitude: null });
    expect(fakeMaps.loads).toBe(0);
    expect(fakeGoogle).toEqual({ suggestCalls: 0, detailCalls: 0, geocodeCalls: 0, routeCalls: 0 });
  });
});
