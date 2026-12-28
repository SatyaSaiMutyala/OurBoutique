/**
 * The only place the customer app asks the phone where it is: once, when she taps "Use current
 * location" or opens the address pin for a new address. Never in the background, never on a timer.
 *
 * Not Geolocation.getCurrentPosition on Android: in @react-native-community/geolocation 3.4.0 its Play
 * Services code keeps one shared callback for every single read, and two overlapping reads crash the
 * app natively. The watch path does not have that fault, so a read is a watch cleared after its first
 * answer (as in the Trustlab apps).
 */
import { PermissionsAndroid, Platform } from 'react-native';
import Geolocation from '@react-native-community/geolocation';

export type DevicePosition = { lat: number; lng: number; accuracy: number | null };

const MAX_AGE_MS = 5 * 60_000;

let configured = false;
const configure = () => {
  if (configured) return;
  configured = true;
  Geolocation.setRNConfiguration({ locationProvider: 'playServices', skipPermissionRequests: true, authorizationLevel: 'whenInUse', enableBackgroundLocationUpdates: false });
};

/** iPhone: "While using the app", asked once per app run (the library never answers a second ask). */
let iosAsk: Promise<boolean> | null = null;
async function allowed(): Promise<boolean> {
  if (Platform.OS === 'android') {
    const fine = PermissionsAndroid.PERMISSIONS.ACCESS_FINE_LOCATION;
    if (await PermissionsAndroid.check(fine)) return true;
    const answer = await PermissionsAndroid.request(fine, {
      title: 'Use your location',
      message: 'We put the map pin at your door, so your tailor finds you. You can move it yourself too.',
      buttonPositive: 'Allow',
    });
    return answer === PermissionsAndroid.RESULTS.GRANTED;
  }
  if (!iosAsk) iosAsk = new Promise(resolve => Geolocation.requestAuthorization(() => resolve(true), () => resolve(false)));
  await iosAsk;
  return true; // a read says "denied" at once if it still is
}

const readOnce = (enableHighAccuracy: boolean, timeout: number) =>
  new Promise<DevicePosition>((resolve, reject) => {
    let watchId: number | null = null;
    let done = false;
    const finish = (ok: boolean, value: unknown) => {
      if (done) return;
      done = true;
      clearTimeout(timer);
      if (watchId !== null) Geolocation.clearWatch(watchId);
      if (ok) {
        const c = (value as { coords: { latitude: number; longitude: number; accuracy?: number } }).coords;
        resolve({ lat: c.latitude, lng: c.longitude, accuracy: typeof c.accuracy === 'number' ? c.accuracy : null });
      } else reject(value);
    };
    // Ours, because Play Services ignores the library's.
    const timer = setTimeout(() => finish(false, { code: 3, message: 'Location request timed out' }), timeout);
    if (Platform.OS === 'ios') {
      Geolocation.getCurrentPosition(
        p => finish(true, p),
        e => finish(false, e),
        { enableHighAccuracy, maximumAge: MAX_AGE_MS, timeout },
      );
      return;
    }
    const id = Geolocation.watchPosition(
      p => finish(true, p),
      e => finish(false, e),
      { enableHighAccuracy, maximumAge: MAX_AGE_MS, distanceFilter: 0 },
    );
    watchId = id;
    // Answered before the id came back: nothing has cleared it yet.
    if (done) Geolocation.clearWatch(id);
  });

/** Where the phone is now; rejects when location is refused (`code` 1) or cannot be read. */
export async function devicePosition(): Promise<DevicePosition> {
  configure();
  if (!(await allowed())) throw { code: 1, message: 'Location permission denied' };
  try {
    // Quick and cheap first (Wi-Fi and cell); one GPS read with more time if that finds nothing.
    return await readOnce(false, 10_000);
  } catch (err) {
    if ((err as { code?: number })?.code === 1) throw err;
    return readOnce(true, 20_000);
  }
}
