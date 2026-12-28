/**
 * The address pin on Set Location: where the map's centre is, and the address under it.
 *
 * The map moves under a fixed pin (as in the Trustlab apps). Three ways to move it:
 *  1. she drags the map → when it stops, the spot under the pin is looked up (Geocoding);
 *  2. she types → suggestions (Places, after a 300 ms pause, 3 letters or more) → she taps one → the
 *     map flies there with that place's address;
 *  3. "Use current location" → the phone's position (once) → looked up.
 * Every Google request answers something she did; nothing runs on a timer. Without the admin's maps
 * key there are no look-ups: the pin still moves and is saved, and the typed address stays.
 */
import { useCallback, useEffect, useRef, useState } from 'react';
import { Keyboard } from 'react-native';
import { addressAt, newMapsSession, placeDetails, placeSuggestions, PLATFORM_SETTINGS, type PlacePick, type PlaceSuggestion } from '../../contract';
import { devicePosition } from '../../services/location/devicePosition';

/** Hyderabad, until the pin or the phone says otherwise. */
export const CITY_CENTRE = { lat: 17.385, lng: 78.4867 };
const TYPING_PAUSE_MS = 300;
/** Moved less than this (≈ 20 m) since the last look-up: the same spot. */
const SAME_SPOT = 0.0002;

export type Pin = { lat: number; lng: number };

export function useAddressPin(start: Pin | null, { locateOnOpen }: { locateOnOpen: boolean }) {
  const [center, setCenter] = useState<Pin>(start ?? CITY_CENTRE);
  /** Where the map should fly (a suggestion, the phone's position); the map animates when it changes. */
  const [target, setTarget] = useState<{ pin: Pin; seq: number } | null>(null);
  const [pick, setPick] = useState<PlacePick | null>(null);
  /** The pin was placed by her (or her phone): save it with the address. */
  const [moved, setMoved] = useState(false);
  const [resolving, setResolving] = useState(false);
  const [locating, setLocating] = useState(false);
  const [query, setQuery] = useState('');
  const [suggestions, setSuggestions] = useState<PlaceSuggestion[]>([]);
  const session = useRef(newMapsSession());
  const lookupSeq = useRef(0);
  const looked = useRef<Pin | null>(start);
  const flights = useRef(0);

  const lookup = useCallback(async (p: Pin) => {
    looked.current = p;
    const mine = ++lookupSeq.current;
    setResolving(true);
    const found = await addressAt(p.lat, p.lng, PLATFORM_SETTINGS.mapsKey);
    if (mine !== lookupSeq.current) return;
    setResolving(false);
    // No answer: keep the pin where she put it, with the address she has.
    setPick(found);
  }, []);

  const flyTo = useCallback((p: Pin) => {
    flights.current += 1;
    setTarget({ pin: p, seq: flights.current });
    setCenter(p);
  }, []);

  /** The map stopped moving. Only her own drags are looked up (a flight already knows its address). */
  const onMapIdle = useCallback(
    (p: Pin, byHand: boolean) => {
      setCenter(p);
      if (!byHand) return;
      const was = looked.current;
      if (was && Math.abs(was.lat - p.lat) < SAME_SPOT && Math.abs(was.lng - p.lng) < SAME_SPOT) return;
      setMoved(true);
      lookup(p);
    },
    [lookup],
  );

  const locateMe = useCallback(async (): Promise<'ok' | 'denied' | 'failed'> => {
    setLocating(true);
    try {
      const here = await devicePosition();
      const p = { lat: here.lat, lng: here.lng };
      flyTo(p);
      setMoved(true);
      await lookup(p);
      return 'ok';
    } catch (e) {
      return (e as { code?: number })?.code === 1 ? 'denied' : 'failed';
    } finally {
      setLocating(false);
    }
  }, [flyTo, lookup]);

  // Her saved pin arrived after the screen opened (her addresses were still loading): go there.
  const startLat = start?.lat;
  const startLng = start?.lng;
  useEffect(() => {
    if (startLat == null || startLng == null || moved) return;
    looked.current = { lat: startLat, lng: startLng };
    flyTo({ lat: startLat, lng: startLng });
    // Only when the saved pin itself changes.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [startLat, startLng]);

  // A new address with no pin yet: start where the phone is (once, on open).
  const opened = useRef(false);
  useEffect(() => {
    if (opened.current || !locateOnOpen) return;
    opened.current = true;
    locateMe();
  }, [locateOnOpen, locateMe]);

  // Suggestions after a pause in typing.
  useEffect(() => {
    const text = query.trim();
    if (text.length < 3) {
      setSuggestions([]);
      return undefined;
    }
    let gone = false;
    const timer = setTimeout(() => {
      placeSuggestions(text, PLATFORM_SETTINGS.mapsKey, session.current, center).then(rows => {
        if (!gone) setSuggestions(rows);
      });
    }, TYPING_PAUSE_MS);
    return () => {
      gone = true;
      clearTimeout(timer);
    };
    // The bias point is read when the pause ends; moving the map does not search again.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [query]);

  const choose = useCallback(
    async (s: PlaceSuggestion) => {
      Keyboard.dismiss();
      setQuery('');
      setSuggestions([]);
      const mine = ++lookupSeq.current;
      setResolving(true);
      const place = await placeDetails(s.placeId, PLATFORM_SETTINGS.mapsKey, session.current);
      // The session ends with the place she picked; the next search is a new one.
      session.current = newMapsSession();
      if (mine !== lookupSeq.current) return;
      setResolving(false);
      if (!place) return;
      looked.current = { lat: place.lat, lng: place.lng };
      setPick(place);
      setMoved(true);
      flyTo({ lat: place.lat, lng: place.lng });
    },
    [flyTo],
  );

  return { center, target, pick, moved, resolving, locating, query, setQuery, suggestions, choose, onMapIdle, locateMe };
}
