/* GENERATED from shared/contract — do not edit here. Run `node scripts/sync-contract.mjs`. */
/**
 * GOOGLE ADDRESS LOOK-UPS for the address pin (customer app and website): search as she types, the
 * place she picks, and the address under the pin she moves. All with the key the admin sets in
 * Settings (`PLATFORM_SETTINGS.mapsKey`); without a key every one answers null / [] and the address
 * keeps what she typed.
 *
 *   placeSuggestions  Places API (New) Autocomplete — while she types (debounced by the caller, ≥ 3 letters)
 *   placeDetails      Places API (New) Place Details — the suggestion she taps
 *   addressAt         Geocoding API — the spot under the pin, when she stops moving the map
 *
 * Each is one billed request made because she did something; none runs on a timer. A session token
 * (newMapsSession) groups one search's suggestions and its Place Details into one billed session.
 */

/** A place on the map, in the shape of an address row. */
export type PlacePick = {
  lat: number;
  lng: number;
  /** "Jubilee Hills" */
  area: string;
  /** "123, Pearl Plaza, Road No. 36" */
  line1: string;
  city: string;
  pincode: string;
  /** Google's own one-line address. */
  formatted: string;
};

export type PlaceSuggestion = { placeId: string; main: string; secondary: string };

type Component = { long: string; short: string; types: string[] };

/** India only: we don't serve outside it. */
const REGION = 'in';

/** A random token for one search session (Places billing). */
export function newMapsSession(): string {
  const hex = () => Math.floor(Math.random() * 0x10000).toString(16).padStart(4, '0');
  return `${hex()}${hex()}-${hex()}-4${hex().slice(1)}-a${hex().slice(1)}-${hex()}${hex()}${hex()}`;
}

/** Google's address parts → our area / line1 / city / pincode. */
export function pickOf(lat: number, lng: number, parts: Component[], formatted: string, name = ''): PlacePick {
  const get = (...types: string[]) => {
    for (const t of types) {
      const c = parts.find(p => p.types.includes(t));
      if (c?.long) return c.long;
    }
    return '';
  };
  const city = get('locality', 'administrative_area_level_2');
  const area = get('sublocality_level_1', 'sublocality', 'neighborhood', 'administrative_area_level_3') || city;
  const pincode = get('postal_code');
  const street = [get('premise', 'subpremise', 'street_number'), get('route'), get('sublocality_level_2', 'sublocality_level_3')].filter(Boolean);
  // Without street parts, the start of Google's line (before the area), minus any plus code ("7JCM+2W").
  const fallback = formatted
    .split(',')
    .map(s => s.trim())
    .filter(s => s && !/^[23456789CFGHJMPQRVWX]{4,}\+[23456789CFGHJMPQRVWX]{2,}/.test(s))
    .filter(s => s !== area && s !== city && !(pincode && s.includes(pincode)) && s !== 'India')
    .slice(0, 2);
  const lead = name && !street.includes(name) && !fallback.includes(name) ? [name] : [];
  const line1 = [...lead, ...(street.length ? street : fallback)].join(', ');
  return { lat, lng, area, line1: line1 || area, city, pincode, formatted };
}

/** Suggestions for what she typed (up to 5), or [] (no key, no match, offline). */
export async function placeSuggestions(input: string, apiKey: string, sessionToken?: string, near?: { lat: number; lng: number }): Promise<PlaceSuggestion[]> {
  const text = input.trim();
  if (!apiKey || text.length < 3) return [];
  try {
    const res = await fetch('https://places.googleapis.com/v1/places:autocomplete', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', 'X-Goog-Api-Key': apiKey },
      body: JSON.stringify({
        input: text,
        includedRegionCodes: [REGION],
        ...(sessionToken ? { sessionToken } : {}),
        ...(near ? { locationBias: { circle: { center: { latitude: near.lat, longitude: near.lng }, radius: 30000 } } } : {}),
      }),
    });
    if (!res.ok) return [];
    const json = (await res.json()) as { suggestions?: Array<{ placePrediction?: { placeId?: string; text?: { text?: string }; structuredFormat?: { mainText?: { text?: string }; secondaryText?: { text?: string } } } }> };
    return (json.suggestions ?? [])
      .map(s => s.placePrediction)
      .filter((p): p is NonNullable<typeof p> => !!p?.placeId)
      .slice(0, 5)
      .map(p => ({ placeId: p.placeId as string, main: p.structuredFormat?.mainText?.text ?? p.text?.text ?? '', secondary: p.structuredFormat?.secondaryText?.text ?? '' }));
  } catch {
    return [];
  }
}

/** The place she tapped, or null. */
export async function placeDetails(placeId: string, apiKey: string, sessionToken?: string): Promise<PlacePick | null> {
  if (!apiKey || !placeId) return null;
  try {
    const q = sessionToken ? `?sessionToken=${encodeURIComponent(sessionToken)}` : '';
    const res = await fetch(`https://places.googleapis.com/v1/places/${encodeURIComponent(placeId)}${q}`, {
      headers: { 'X-Goog-Api-Key': apiKey, 'X-Goog-FieldMask': 'location,addressComponents,formattedAddress,displayName,types' },
    });
    if (!res.ok) return null;
    const p = (await res.json()) as {
      location?: { latitude?: number; longitude?: number };
      addressComponents?: Array<{ longText?: string; shortText?: string; types?: string[] }>;
      formattedAddress?: string;
      displayName?: { text?: string };
      types?: string[];
    };
    const lat = p.location?.latitude;
    const lng = p.location?.longitude;
    if (typeof lat !== 'number' || typeof lng !== 'number') return null;
    const parts = (p.addressComponents ?? []).map(c => ({ long: c.longText ?? '', short: c.shortText ?? '', types: c.types ?? [] }));
    // A shop or landmark's name leads ("Inorbit Mall"); a plain address's name is just its first line.
    const named = (p.types ?? []).some(t => t === 'establishment' || t === 'point_of_interest');
    return pickOf(lat, lng, parts, p.formattedAddress ?? '', named ? (p.displayName?.text ?? '') : '');
  } catch {
    return null;
  }
}

/** The address under the pin, or null (no key, nothing there, offline). */
export async function addressAt(lat: number, lng: number, apiKey: string): Promise<PlacePick | null> {
  if (!apiKey) return null;
  try {
    const res = await fetch(`https://maps.googleapis.com/maps/api/geocode/json?latlng=${lat},${lng}&region=${REGION}&key=${encodeURIComponent(apiKey)}`);
    if (!res.ok) return null;
    const json = (await res.json()) as { status?: string; results?: Array<{ formatted_address?: string; types?: string[]; address_components?: Array<{ long_name?: string; short_name?: string; types?: string[] }> }> };
    if (json.status !== 'OK' || !json.results?.length) return null;
    // A street address or building first; a plus code or the whole city says too little.
    const results = json.results;
    const best = results.find(r => (r.types ?? []).some(t => ['street_address', 'premise', 'subpremise', 'route'].includes(t))) ?? results.find(r => !(r.types ?? []).includes('plus_code')) ?? results[0];
    if (!best) return null;
    const parts = (best.address_components ?? []).map(c => ({ long: c.long_name ?? '', short: c.short_name ?? '', types: c.types ?? [] }));
    return pickOf(lat, lng, parts, best.formatted_address ?? '');
  } catch {
    return null;
  }
}
