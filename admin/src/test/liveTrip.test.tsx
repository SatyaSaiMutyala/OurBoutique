/**
 * The live trip on the admin's order page: the admin watches any order's trip over the live socket
 * (`trip:watch`), sees the boutique ride the road to the customer, and the map goes when the trip ends.
 * Google's map is a fake (fakeGoogleMaps.ts); without the key in Settings nothing of Google's is loaded.
 */
import { act, screen, waitFor, within } from '@testing-library/react';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import type { OrderView, TripView } from '../contract';
import { fakeGoogle, patchFakeOrder, setFakeSettings } from './fakeApi';
import { fakeMaps, resetFakeMaps } from './fakeGoogleMaps';
import { emittedOf, liveSend, socketAnswers } from './fakeSocket';
import { renderAdmin } from './renderAdmin';

vi.mock('../maps/googleMaps', () => import('./fakeGoogleMaps'));

const KEY = 'AIzaSyTestKey_1234567890abcd';
const DOOR = { lat: 17.4326, lng: 78.4071 };
const FAR = { lat: 17.4426, lng: 78.4071 };

function startTrip(id: string, kind: TripView['kind'], agoMs = 0): OrderView {
  const trip: TripView = { id: 'trip-1', kind, startedAt: new Date().toISOString(), reachedAt: null, endedAt: null, last: { ...FAR, accuracy: 8, at: new Date(Date.now() - agoMs).toISOString() } };
  const o = patchFakeOrder(id, { trip })!;
  o.visit.pin = DOOR;
  socketAnswers['trip:watch'] = { ok: true, trip, pin: DOOR };
  return o;
}
const card = () => screen.getByTestId('live-trip');

beforeEach(() => resetFakeMaps());

describe('live trip on the order page', () => {
  it('the map, the arrival time, the customer’s home; the map goes when the trip ends', async () => {
    setFakeSettings({ mapsKey: KEY });
    startTrip('MB1024', 'delivery');
    renderAdmin('/orders/MB1024');
    await screen.findByRole('heading', { name: /Order MB1024/ });
    await screen.findByTestId('live-trip-map');
    expect(await within(card()).findByText(/^Arriving in \d+ mins?$/)).toBeInTheDocument();
    expect(within(card()).getByText(/Sri Vani Boutique → Priya Sharma’s home · delivery/)).toBeInTheDocument();
    expect(screen.getByText(/Delivering the order · started/)).toBeInTheDocument();
    expect(emittedOf('trip:watch')).toEqual([{ orderId: 'MB1024' }]);
    expect(fakeGoogle.routeCalls).toBe(1);
    expect(fakeMaps.markers.some(m => m.title === 'Priya Sharma\'s home' && m.map)).toBe(true);
    expect(fakeMaps.markers.find(m => m.title === 'The boutique' && m.map)?.position).toEqual(FAR);

    patchFakeOrder('MB1024', { trip: null });
    act(() => liveSend({ orderId: 'MB1024' }, 'trip:changed'));
    await waitFor(() => expect(screen.queryByTestId('live-trip')).not.toBeInTheDocument());
    expect(emittedOf('trip:unwatch')).toEqual([{ orderId: 'MB1024' }]);
  });

  it('a quiet phone: when it was last seen', async () => {
    setFakeSettings({ mapsKey: KEY });
    startTrip('MB1031', 'visit', 2 * 60_000);
    renderAdmin('/orders/MB1031');
    await screen.findByTestId('live-trip-map');
    expect(within(card()).getByText('Last seen 2 mins ago')).toBeInTheDocument();
    expect(screen.getByText(/Going for the home visit · started/)).toBeInTheDocument();
  });

  it('without the maps key: where the trip is, no map, a pointer to Settings, no Google', async () => {
    setFakeSettings({ mapsKey: '' });
    startTrip('MB1024', 'delivery');
    renderAdmin('/orders/MB1024');
    await screen.findByTestId('live-trip');
    expect(await within(card()).findByText('Add the Google Maps key in Settings to see the map.')).toBeInTheDocument();
    expect(screen.queryByTestId('live-trip-map')).not.toBeInTheDocument();
    expect(fakeMaps.loads).toBe(0);
    expect(fakeGoogle.routeCalls).toBe(0);
  });

  it('no trip open: no map, nothing watched', async () => {
    renderAdmin('/orders/MB1024');
    await screen.findByRole('heading', { name: /Order MB1024/ });
    expect(screen.queryByTestId('live-trip')).not.toBeInTheDocument();
    expect(emittedOf('trip:watch')).toEqual([]);
  });
});
