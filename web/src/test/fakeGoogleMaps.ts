/**
 * A stand-in for Google's Maps JavaScript API in tests (jsdom can't draw a map): only what the site
 * uses — the map, markers, lines, bounds. A test plays her hand with `dragMap`. Use it with
 *   vi.mock('../services/maps/googleMaps', () => import('./fakeGoogleMaps'))
 * so `loadGoogleMaps(key)` answers this fake whenever the admin has set a key.
 */
type Listener = () => void;
type LatLngLiteral = { lat: number; lng: number };
const latLng = (p: LatLngLiteral) => ({ lat: () => p.lat, lng: () => p.lng });

class FakeMap {
  center: LatLngLiteral;
  zoom: number;
  bounds: LatLngLiteral[] | null = null;
  listeners = new Map<string, Set<Listener>>();
  el: HTMLElement;
  constructor(el: HTMLElement, opts: { center?: LatLngLiteral; zoom?: number }) {
    this.el = el;
    this.center = opts.center ?? { lat: 0, lng: 0 };
    this.zoom = opts.zoom ?? 12;
    fakeMaps.maps.push(this);
  }
  addListener(event: string, fn: Listener) {
    const set = this.listeners.get(event) ?? new Set();
    set.add(fn);
    this.listeners.set(event, set);
    return { remove: () => set.delete(fn) };
  }
  fire(event: string) {
    for (const fn of this.listeners.get(event) ?? []) fn();
  }
  getCenter() {
    return latLng(this.center);
  }
  setCenter(c: LatLngLiteral) {
    this.center = c;
  }
  panTo(c: LatLngLiteral) {
    this.center = c;
    this.fire('idle');
  }
  setZoom(z: number) {
    this.zoom = z;
  }
  fitBounds(b: FakeBounds) {
    this.bounds = [...b.points];
  }
}

class FakeMarker {
  map: FakeMap | null;
  position: LatLngLiteral | null;
  title: string;
  icon: unknown;
  constructor(opts: { map?: FakeMap | null; position?: LatLngLiteral; title?: string; icon?: unknown }) {
    this.map = opts.map ?? null;
    this.position = opts.position ?? null;
    this.title = opts.title ?? '';
    this.icon = opts.icon;
    fakeMaps.markers.push(this);
  }
  setPosition(p: LatLngLiteral) {
    this.position = p;
  }
  getPosition() {
    return this.position ? latLng(this.position) : null;
  }
  setIcon(icon: unknown) {
    this.icon = icon;
  }
  setMap(m: FakeMap | null) {
    this.map = m;
  }
  getMap() {
    return this.map;
  }
}

class FakePolyline {
  map: FakeMap | null;
  path: LatLngLiteral[];
  constructor(opts: { map?: FakeMap | null; path?: LatLngLiteral[] }) {
    this.map = opts.map ?? null;
    this.path = opts.path ?? [];
    fakeMaps.lines.push(this);
  }
  setPath(p: LatLngLiteral[]) {
    this.path = p;
  }
  setMap(m: FakeMap | null) {
    this.map = m;
  }
}

class FakeBounds {
  points: LatLngLiteral[] = [];
  extend(p: LatLngLiteral) {
    this.points.push(p);
    return this;
  }
}

export const fakeMaps = {
  maps: [] as FakeMap[],
  markers: [] as FakeMarker[],
  lines: [] as FakePolyline[],
  loads: 0,
  Map: FakeMap,
  Marker: FakeMarker,
  Polyline: FakePolyline,
  LatLngBounds: FakeBounds,
  SymbolPath: { CIRCLE: 0, FORWARD_CLOSED_ARROW: 1 },
};

export function resetFakeMaps() {
  fakeMaps.maps.length = 0;
  fakeMaps.markers.length = 0;
  fakeMaps.lines.length = 0;
  fakeMaps.loads = 0;
}

/** The newest map on the page. */
export const lastMap = () => fakeMaps.maps[fakeMaps.maps.length - 1];

/** She drags the map until its centre is here, and lets go. */
export function dragMap(map: FakeMap, to: LatLngLiteral) {
  map.fire('dragstart');
  map.center = to;
  map.fire('idle');
}

export type Maps = typeof google.maps;

/** The loader, as the site calls it: the fake whenever there is a key. */
export function loadGoogleMaps(key: string): Promise<Maps | null> {
  if (!key) return Promise.resolve(null);
  fakeMaps.loads += 1;
  return Promise.resolve(fakeMaps as unknown as Maps);
}
