/**
 * The address pin in the address dialog (the apps' Set Location, on Google's web map): the map moves
 * under a fixed pin. Three ways to move it:
 *  1. she drags the map → when it stops, the spot under the pin is looked up (Geocoding);
 *  2. she types → suggestions (Places, after a 300 ms pause, 3 letters or more) → she picks one → the
 *     map flies there with that place's address;
 *  3. "Use my location" → the browser's position (once) → looked up.
 * Every Google request answers something she did; nothing runs on a timer. Without the admin's maps
 * key nothing shows: the dialog is the typed address, as before.
 */
import { useEffect, useRef, useState } from 'react';
import { Box, ButtonBase, CircularProgress, List, ListItemButton, ListItemText, Paper, TextField, Typography } from '@mui/material';
import { Icon } from '../../../components/common';
import { addressAt, newMapsSession, placeDetails, placeSuggestions, PLATFORM_SETTINGS, type PlacePick, type PlaceSuggestion } from '../../../contract';
import { useGoogleMaps } from '../../../services/maps/useGoogleMaps';
import { brand, colors, shadows } from '../../../theme/tokens';

/** Hyderabad, until the pin or the browser says otherwise. */
const CITY = { lat: 17.385, lng: 78.4867 };
const TYPING_PAUSE_MS = 300;
/** Moved less than this (≈ 20 m) since the last look-up: the same spot. */
const SAME_SPOT = 0.0002;

export type Pin = { lat: number; lng: number };

type Props = {
  start: Pin | null;
  /** She placed the pin (dragged, picked a place, used her location). */
  onMove: (p: Pin) => void;
  /** The address under the pin, when Google knows it. */
  onPick: (pick: PlacePick) => void;
  onError: (message: string) => void;
};

const browserPosition = () =>
  new Promise<Pin>((resolve, reject) => {
    if (!navigator.geolocation) return reject(new Error('unavailable'));
    navigator.geolocation.getCurrentPosition(
      p => resolve({ lat: p.coords.latitude, lng: p.coords.longitude }),
      e => reject(new Error(e.code === 1 ? 'denied' : 'failed')),
      { enableHighAccuracy: true, timeout: 15000, maximumAge: 60000 },
    );
  });

export function AddressPinMap({ start, onMove, onPick, onError }: Props) {
  const maps = useGoogleMaps();
  const box = useRef<HTMLDivElement>(null);
  const mapRef = useRef<google.maps.Map | null>(null);
  const [resolving, setResolving] = useState(false);
  const [locating, setLocating] = useState(false);
  const [query, setQuery] = useState('');
  const [suggestions, setSuggestions] = useState<PlaceSuggestion[]>([]);
  const session = useRef(newMapsSession());
  const lookupSeq = useRef(0);
  const looked = useRef<Pin | null>(start);
  const byHand = useRef(false);
  /** The place she picked: its name in the box is not a new search. */
  const picked = useRef<string | null>(null);
  const handlers = useRef({ onMove, onPick });

  const lookup = async (p: Pin) => {
    looked.current = p;
    const mine = ++lookupSeq.current;
    setResolving(true);
    const found = await addressAt(p.lat, p.lng, PLATFORM_SETTINGS.mapsKey);
    if (mine !== lookupSeq.current) return;
    setResolving(false);
    if (found) handlers.current.onPick(found);
  };
  const lookupRef = useRef(lookup);
  // The map's listeners are made once; they call the newest handlers.
  useEffect(() => {
    handlers.current = { onMove, onPick };
    lookupRef.current = lookup;
  });

  const flyTo = (p: Pin) => {
    byHand.current = false;
    mapRef.current?.panTo(p);
    mapRef.current?.setZoom(17);
  };

  useEffect(() => {
    if (!maps || !box.current) return undefined;
    const m = new maps.Map(box.current, {
      center: start ?? CITY,
      zoom: start ? 17 : 12,
      disableDefaultUI: true,
      zoomControl: true,
      clickableIcons: false,
      gestureHandling: 'greedy',
    });
    mapRef.current = m;
    const drag = m.addListener('dragstart', () => {
      byHand.current = true;
    });
    // The map stopped moving. Only her own drags are looked up (a flight already knows its address).
    const idle = m.addListener('idle', () => {
      const c = m.getCenter();
      if (!c || !byHand.current) return;
      byHand.current = false;
      const p = { lat: c.lat(), lng: c.lng() };
      const was = looked.current;
      if (was && Math.abs(was.lat - p.lat) < SAME_SPOT && Math.abs(was.lng - p.lng) < SAME_SPOT) return;
      handlers.current.onMove(p);
      void lookupRef.current(p);
    });
    return () => {
      drag.remove();
      idle.remove();
      mapRef.current = null;
    };
    // The map is made once; a later pin is flown to below.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [maps]);

  /* Suggestions while she types (after a pause; 3 letters or more). */
  useEffect(() => {
    const q = query.trim();
    if (!maps || q.length < 3 || q === picked.current) return undefined;
    let live = true;
    const near = mapRef.current?.getCenter();
    const timer = setTimeout(() => {
      void placeSuggestions(q, PLATFORM_SETTINGS.mapsKey, session.current, near ? { lat: near.lat(), lng: near.lng() } : undefined).then(list => {
        if (live) setSuggestions(list);
      });
    }, TYPING_PAUSE_MS);
    return () => {
      live = false;
      clearTimeout(timer);
    };
  }, [maps, query]);

  if (!maps) return null;
  // Fewer than 3 letters: no list (the last answer is not shown under a shorter query).
  const shown = query.trim().length >= 3 ? suggestions : [];

  const choose = async (s: PlaceSuggestion) => {
    setSuggestions([]);
    picked.current = s.main;
    setQuery(s.main);
    const pick = await placeDetails(s.placeId, PLATFORM_SETTINGS.mapsKey, session.current);
    // One session per search: the next search is billed as a new one.
    session.current = newMapsSession();
    if (!pick) return onError('We couldn’t open that place · move the map to your door');
    looked.current = { lat: pick.lat, lng: pick.lng };
    lookupSeq.current += 1;
    flyTo({ lat: pick.lat, lng: pick.lng });
    onMove({ lat: pick.lat, lng: pick.lng });
    onPick(pick);
  };

  const locateMe = async () => {
    setLocating(true);
    try {
      const p = await browserPosition();
      flyTo(p);
      onMove(p);
      await lookup(p);
    } catch (e) {
      onError(
        (e as Error).message === 'denied'
          ? 'Allow location for this site in your browser, or move the map to your door'
          : 'We couldn’t find you right now · move the map to your door',
      );
    } finally {
      setLocating(false);
    }
  };

  return (
    <Box sx={{ position: 'relative' }}>
      <TextField
        size="small"
        fullWidth
        placeholder="Search area or street name"
        value={query}
        onChange={e => setQuery(e.target.value)}
        slotProps={{ htmlInput: { 'aria-label': 'Search area or street name' } }}
      />
      {shown.length > 0 && (
        <Paper sx={{ position: 'absolute', top: 44, left: 0, right: 0, zIndex: 5, borderRadius: '12px', boxShadow: shadows.card }}>
          <List dense aria-label="Places">
            {shown.map(s => (
              <ListItemButton key={s.placeId} onClick={() => void choose(s)}>
                <ListItemText primary={s.main} secondary={s.secondary} />
              </ListItemButton>
            ))}
          </List>
        </Paper>
      )}
      <Box sx={{ position: 'relative', height: 240, mt: 1.5, borderRadius: '16px', overflow: 'hidden', border: `1px solid ${brand.cardBorder}`, bgcolor: brand.lavenderCard }}>
        <Box ref={box} data-testid="address-pin-map" sx={{ position: 'absolute', inset: 0 }} />
        {/* The fixed pin: its tip is the map's centre. */}
        <Box aria-hidden sx={{ position: 'absolute', left: '50%', top: '50%', transform: 'translate(-50%, -100%)', pointerEvents: 'none', zIndex: 2, lineHeight: 0 }}>
          <Icon name="mapPin" size={36} color={brand.magenta} fill={brand.magenta} strokeWidth={1.6} />
        </Box>
        <ButtonBase
          onClick={() => void locateMe()}
          disabled={locating}
          sx={{
            position: 'absolute',
            left: 10,
            bottom: 10,
            zIndex: 2,
            gap: 0.75,
            px: 1.5,
            py: 0.75,
            borderRadius: '100px',
            bgcolor: '#FFFFFF',
            color: brand.plum,
            boxShadow: shadows.card,
            fontSize: 13,
            fontWeight: 700,
          }}
        >
          {locating ? <CircularProgress size={14} /> : <Icon name="navigation" size={14} />}
          Use my location
        </ButtonBase>
      </Box>
      <Typography sx={{ mt: 0.75, fontSize: 12.5, color: colors.textMuted }}>
        {resolving ? 'Finding the address under the pin…' : 'Move the map so the pin sits on your door.'}
      </Typography>
    </Box>
  );
}
