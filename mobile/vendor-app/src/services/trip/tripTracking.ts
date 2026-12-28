/**
 * Starting and stopping the live trip on ANDROID. The location sending itself is native
 * (android/app/src/main/java/com/ourboutique/vendor/TripTrackingService.kt says why). On iPhone these do
 * nothing: useLocationBroadcast.ts sends over the socket there.
 *
 * Called from two places, and safe to call twice for the same trip:
 *  • the Start trip button, so the customer sees the boutique from that second;
 *  • TripBroadcaster, for every other way a trip can be under way: the app reopened, the phone
 *    restarted, permission given in Settings meanwhile.
 */
import { Alert, Linking, NativeModules, PermissionsAndroid, Platform } from 'react-native';
import { API_URL } from '../api/baseQuery';

type NativeTrip = {
  start(url: string, token: string, orderId: string): Promise<{ locationOn: boolean; batteryRestricted: boolean }>;
  stop(): void;
  openBatterySettings(): void;
};

/** The native module (Android only), looked up when used. */
const nativeTrip = (): NativeTrip | null => (Platform.OS === 'android' ? ((NativeModules.TripTracking as NativeTrip | undefined) ?? null) : null);

const FINE = PermissionsAndroid.PERMISSIONS.ACCESS_FINE_LOCATION;

/** One explanation per trip, not one per return to the app. */
let toldFor: string | null = null;
/** The battery tip is said once while the app runs (it is a phone setting, not a trip one). */
let batteryTold = false;
let starting: { orderId: string; promise: Promise<boolean> } | null = null;

/** A two-button question with the platform's own dialog (same on iOS and Android). */
const ask = (title: string, message: string, open: () => void) =>
  new Promise<void>(resolve => {
    Alert.alert(title, message, [
      { text: 'Not now', style: 'cancel', onPress: () => resolve() },
      {
        text: 'Open Settings',
        onPress: () => {
          open();
          resolve();
        },
      },
      // Android: a tap outside closes it, as "Not now".
    ], { cancelable: true, onDismiss: () => resolve() });
  });

const openSettings = () => {
  Linking.openSettings().catch(() => undefined);
};

const explainPermission = () =>
  ask('Location permission needed', 'The customer can’t see you on the map until you allow location. Open Settings → Permissions → Location and choose “While using the app”.', openSettings);

const explainLocationOff = () =>
  ask('Turn on Location', 'Location is off on this phone, so the customer can’t see you on the map.', () => {
    Linking.sendIntent('android.settings.LOCATION_SOURCE_SETTINGS').catch(openSettings);
  });

/** Vivo, Oppo, Xiaomi and others stop apps they have not been told to leave alone, whatever Android promises. */
const explainBattery = () => {
  if (batteryTold) return Promise.resolve();
  batteryTold = true;
  return ask('Keep live tracking on', 'Some phones stop apps to save battery, and the customer’s map freezes. On the next screen find OurBoutique Partner and choose “Don’t optimise” or “Unrestricted”.', () => nativeTrip()?.openBatterySettings());
};

async function run(native: NativeTrip, orderId: string, token: string): Promise<boolean> {
  const tell = toldFor !== orderId;
  let granted = await PermissionsAndroid.check(FINE);
  // Asked once per trip. After that only checked, so coming back to the app mid-trip never asks again.
  if (!granted && tell) {
    const answer = await PermissionsAndroid.request(FINE, {
      title: 'Share your live location',
      message: 'While you are on the way, the customer sees you on the map. It stops when you tap Reached.',
      buttonPositive: 'Continue',
    });
    granted = answer === PermissionsAndroid.RESULTS.GRANTED;
  }
  if (!granted) {
    if (tell) {
      toldFor = orderId;
      await explainPermission();
    }
    return false;
  }
  // Throws when the app is not on screen (Android does not allow a start from there): TripBroadcaster
  // tries again when the partner comes back.
  const state = await native.start(`${API_URL}/trips/location`, token, orderId);
  if (tell) {
    toldFor = orderId;
    if (!state.locationOn) await explainLocationOff();
    else if (state.batteryRestricted) await explainBattery();
  }
  return true;
}

/** Starts (or keeps) the background location for this trip. Resolves false when it could not. */
export function startTripTracking(orderId: string, token: string): Promise<boolean> {
  const native = nativeTrip();
  if (!native || !orderId || !token) return Promise.resolve(false);
  // Both callers fire within a moment of each other: one prompt, not two.
  if (starting?.orderId === orderId) return starting.promise;
  const promise = run(native, orderId, token)
    .catch(() => false)
    .finally(() => {
      if (starting?.promise === promise) starting = null;
    });
  starting = { orderId, promise };
  return promise;
}

export function stopTripTracking() {
  nativeTrip()?.stop();
}

/** Android sends from the native service; the iPhone sends from JavaScript (useLocationBroadcast). */
export const sendsNatively = () => nativeTrip() !== null;
