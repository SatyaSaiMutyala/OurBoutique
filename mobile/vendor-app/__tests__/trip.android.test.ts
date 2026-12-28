/**
 * The live trip on ANDROID: the native background service (TripTrackingService.kt) does the sending;
 * the app only starts it with the trip token and the location URL, and stops it. Permission is asked
 * once per trip; the battery tip once.
 */
import { Alert, NativeModules, PermissionsAndroid, Platform } from 'react-native';
import { API_URL } from '../src/services/api/baseQuery';


const native = {
  start: jest.fn(async () => ({ locationOn: true, batteryRestricted: false })),
  stop: jest.fn(),
  openBatterySettings: jest.fn(),
};

// One app run for the whole file (the battery tip is said once per run): each test uses its own order.
const load = () => require('../src/services/trip/tripTracking') as typeof import('../src/services/trip/tripTracking');

beforeEach(() => {
  Object.defineProperty(Platform, 'OS', { get: () => 'android', configurable: true });
  (NativeModules as Record<string, unknown>).TripTracking = native;
  native.start.mockClear();
  native.stop.mockClear();
  // The partner taps "Not now".
  jest.spyOn(Alert, 'alert').mockImplementation((_t, _m, buttons) => buttons?.[0]?.onPress?.());
});
afterEach(() => {
  jest.restoreAllMocks();
  Object.defineProperty(Platform, 'OS', { get: () => 'ios', configurable: true });
});

it('starts the native service with the trip token and the location URL', async () => {
  jest.spyOn(PermissionsAndroid, 'check').mockResolvedValue(true);
  const { startTripTracking, sendsNatively } = load();
  expect(sendsNatively()).toBe(true);
  await expect(startTripTracking('MB1001', 'trip-token-1')).resolves.toBe(true);
  expect(native.start).toHaveBeenCalledWith(`${API_URL}/trips/location`, 'trip-token-1', 'MB1001');
});

it('two calls at once (Start button and TripBroadcaster): one start, one question', async () => {
  jest.spyOn(PermissionsAndroid, 'check').mockResolvedValue(false);
  const request = jest.spyOn(PermissionsAndroid, 'request').mockResolvedValue(PermissionsAndroid.RESULTS.GRANTED);
  const { startTripTracking } = load();
  await Promise.all([startTripTracking('MB1002', 't'), startTripTracking('MB1002', 't')]);
  expect(request).toHaveBeenCalledTimes(1);
  expect(native.start).toHaveBeenCalledTimes(1);
});

it('location refused: nothing starts, and the partner is told how to allow it (once per trip)', async () => {
  jest.spyOn(PermissionsAndroid, 'check').mockResolvedValue(false);
  const request = jest.spyOn(PermissionsAndroid, 'request').mockResolvedValue(PermissionsAndroid.RESULTS.DENIED);
  const { startTripTracking } = load();
  await expect(startTripTracking('MB1003', 't')).resolves.toBe(false);
  expect(native.start).not.toHaveBeenCalled();
  expect(Alert.alert).toHaveBeenCalledWith('Location permission needed', expect.any(String), expect.any(Array), expect.anything());
  // Back in the app mid-trip: checked again, never asked again.
  await startTripTracking('MB1003', 't');
  expect(request).toHaveBeenCalledTimes(1);
  expect(Alert.alert).toHaveBeenCalledTimes(1);
});

it('a phone that puts apps to sleep: the battery tip, once', async () => {
  jest.spyOn(PermissionsAndroid, 'check').mockResolvedValue(true);
  native.start.mockResolvedValue({ locationOn: true, batteryRestricted: true });
  const { startTripTracking } = load();
  await startTripTracking('MB1004', 't');
  await startTripTracking('MB1005', 't2');
  expect(Alert.alert).toHaveBeenCalledTimes(1);
  expect(Alert.alert).toHaveBeenCalledWith('Keep live tracking on', expect.any(String), expect.any(Array), expect.anything());
});

it('stop tells the native service to stop', () => {
  const { stopTripTracking } = load();
  stopTripTracking();
  expect(native.stop).toHaveBeenCalledTimes(1);
});
