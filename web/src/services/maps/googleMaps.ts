/**
 * Google's map for the website (Maps JavaScript API), with the key the admin sets in Settings
 * (`mapsKey`, the same key the apps use). Loaded once, only when a page shows a map; without a key
 * nothing is loaded and the pages work without the map (typed address, no live map).
 *
 * The APIs to turn on for this key in Google Cloud: Maps JavaScript API (this), Places API (New) and
 * Geocoding API (the address pin), Routes API (the road on the live map).
 */
export type Maps = typeof google.maps;

let loading: { key: string; promise: Promise<Maps | null> } | null = null;

const CALLBACK = '__obMapsReady';

export function loadGoogleMaps(key: string): Promise<Maps | null> {
  if (!key || typeof window === 'undefined') return Promise.resolve(null);
  if (loading?.key === key) return loading.promise;
  const promise = new Promise<Maps | null>(resolve => {
    const w = window as unknown as Record<string, unknown>;
    w[CALLBACK] = () => {
      const maps = (window as unknown as { google?: { maps?: Maps } }).google?.maps;
      if (!maps?.importLibrary) return resolve(null);
      // The map, its markers and lines (importLibrary fills in google.maps.*).
      Promise.all([maps.importLibrary('maps'), maps.importLibrary('marker'), maps.importLibrary('core')]).then(
        () => resolve(maps),
        () => resolve(null),
      );
    };
    const script = document.createElement('script');
    script.src = `https://maps.googleapis.com/maps/api/js?key=${encodeURIComponent(key)}&v=weekly&loading=async&callback=${CALLBACK}`;
    script.async = true;
    // A bad key or no network: the page goes on without the map.
    script.onerror = () => {
      loading = null;
      resolve(null);
    };
    document.head.appendChild(script);
  });
  loading = { key, promise };
  return promise;
}
