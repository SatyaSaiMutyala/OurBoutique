/* eslint-env jest */
jest.mock('react-native-safe-area-context', () => require('react-native-safe-area-context/jest/mock').default);
jest.mock('react-native-linear-gradient', () => {
  const { View } = require('react-native');
  return { __esModule: true, default: View };
});

// Drive every responsive calculation from the device chosen by the test (see __tests__/helpers/device.ts).
jest.mock('./src/hooks/useResponsive', () => {
  const { buildMetrics } = jest.requireActual('./src/theme/responsive');
  const { getDevice } = jest.requireActual('./__tests__/helpers/device');
  return {
    useResponsive: () => {
      const { width, height } = getDevice();
      return buildMetrics(width, height);
    },
  };
});


// Keyboard handling is native; use the library's official mock (no keyboard in tests).
jest.mock('react-native-keyboard-controller', () => require('react-native-keyboard-controller/jest'));
// Live updates: a fake socket, no network (__tests__/helpers/fakeSocket.ts).
jest.mock('socket.io-client', () => require('./__tests__/helpers/fakeSocket'));

// Maps are native: plain views, with the camera calls the trip map makes (fitToCoordinates…).
jest.mock('react-native-maps', () => {
  const React = require('react');
  const { View } = require('react-native');
  class MapView extends React.Component {
    fitToCoordinates() {}
    animateToRegion() {}
    componentDidMount() {
      this.props.onMapReady?.();
    }
    render() {
      // The map's own props stay readable in tests (initialRegion, onRegionChangeComplete…).
      return React.createElement(View, { ...this.props, testID: 'map' }, this.props.children);
    }
  }
  const Marker = props => React.createElement(View, { testID: 'map-marker' }, props.children);
  const Polyline = () => React.createElement(View, { testID: 'map-route' });
  return { __esModule: true, default: MapView, Marker, Polyline, PROVIDER_GOOGLE: 'google' };
});

// The phone's GPS: tests move it with global.__geo.move(lat, lng) and refuse it with global.__geo.deny().
{
  const geo = { fix: null, watchers: new Map(), next: 1, denied: false, config: null };
  geo.move = (lat, lng, accuracy = 8) => {
    geo.fix = { coords: { latitude: lat, longitude: lng, accuracy } };
    geo.watchers.forEach(w => w.ok(geo.fix));
  };
  geo.deny = () => {
    geo.denied = true;
    geo.watchers.forEach(w => w.fail?.({ code: 1, message: 'denied' }));
  };
  geo.reset = () => {
    geo.fix = null;
    geo.watchers.clear();
    geo.denied = false;
    geo.config = null;
  };
  global.__geo = geo;
  jest.mock('@react-native-community/geolocation', () => ({
    __esModule: true,
    default: {
      setRNConfiguration: c => {
        global.__geo.config = c;
      },
      requestAuthorization: (ok, fail) => (global.__geo.denied ? fail?.({ code: 1 }) : ok?.()),
      watchPosition: (ok, fail) => {
        const id = global.__geo.next++;
        global.__geo.watchers.set(id, { ok, fail });
        if (global.__geo.denied) fail?.({ code: 1, message: 'denied' });
        else if (global.__geo.fix) ok(global.__geo.fix);
        return id;
      },
      clearWatch: id => global.__geo.watchers.delete(id),
      getCurrentPosition: (ok, fail) => (global.__geo.denied ? fail?.({ code: 1, message: 'denied' }) : global.__geo.fix ? ok(global.__geo.fix) : fail?.({ code: 2 })),
    },
  }));
}


// Native photo picker: tests decide what the "customer" picks (default: cancelled).
jest.mock('react-native-image-picker', () => ({
  launchImageLibrary: jest.fn(async () => ({ didCancel: true })),
  launchCamera: jest.fn(async () => ({ didCancel: true })),
}));

// Razorpay checkout is native. Test mode never opens it; a test that sets the fake API to "razorpay"
// decides what the checkout does (default: she closes it).
jest.mock('react-native-razorpay', () => ({
  __esModule: true,
  default: { open: jest.fn(async () => Promise.reject({ code: 0, description: 'Payment cancelled by user' })) },
}));

// Secure storage (Keychain / Keystore) is native: an in-memory stand-in.
jest.mock('react-native-keychain', () => {
  const store = new Map();
  return {
    ACCESSIBLE: { AFTER_FIRST_UNLOCK_THIS_DEVICE_ONLY: 'AccessibleAfterFirstUnlockThisDeviceOnly' },
    setGenericPassword: jest.fn(async (username, password, options = {}) => {
      store.set(options.service ?? 'default', { username, password, service: options.service ?? 'default', storage: 'keychain' });
      return { service: options.service ?? 'default', storage: 'keychain' };
    }),
    getGenericPassword: jest.fn(async (options = {}) => store.get(options.service ?? 'default') ?? false),
    resetGenericPassword: jest.fn(async (options = {}) => store.delete(options.service ?? 'default')),
  };
});

// Firebase push is native. Off by default (as in a build without the Firebase files); a test turns it
// on with global.__push.configured = true and drives it through global.__push (see __tests__/push.test.tsx).
{
  const push = { configured: false, permission: 1, token: 'fcm-test-token-1', initial: null, listeners: { message: [], opened: [], token: [] } };
  global.__push = push;
  jest.mock('@react-native-firebase/app', () => ({ getApps: () => (global.__push.configured ? [{ name: '[DEFAULT]' }] : []), getApp: () => ({ name: '[DEFAULT]' }) }));
  jest.mock('@react-native-firebase/messaging', () => {
    const add = (list, fn) => {
      list.push(fn);
      return () => list.splice(list.indexOf(fn), 1);
    };
    return {
    AuthorizationStatus: { NOT_DETERMINED: -1, DENIED: 0, AUTHORIZED: 1, PROVISIONAL: 2, EPHEMERAL: 3 },
    getMessaging: () => ({}),
    requestPermission: jest.fn(async () => global.__push.permission),
    getToken: jest.fn(async () => global.__push.token),
    getInitialNotification: jest.fn(async () => global.__push.initial),
    onMessage: (_m, fn) => add(global.__push.listeners.message, fn),
    onNotificationOpenedApp: (_m, fn) => add(global.__push.listeners.opened, fn),
    onTokenRefresh: (_m, fn) => add(global.__push.listeners.token, fn),
    setBackgroundMessageHandler: jest.fn(),
    };
  });
}

// The API: an in-memory copy (__tests__/helpers/fakeApi.ts). Settings and services come from
// global.__testConfig (tests may change it), with the coupons and app content; Priya is logged in at the start of every test.
{
  const { APP_SETTINGS, COUPONS, DEFAULT_CONTENT, DEFAULT_SERVICES } = jest.requireActual('./src/contract');
  const copy = v => JSON.parse(JSON.stringify(v));
  global.__testConfig = { settings: copy(APP_SETTINGS), services: copy(DEFAULT_SERVICES), coupons: copy(COUPONS), content: copy(DEFAULT_CONTENT) };
  const { fakeFetch, resetFakeApi } = jest.requireActual('./__tests__/helpers/fakeApi');
  resetFakeApi();
  global.fetch = jest.fn(fakeFetch);
}
