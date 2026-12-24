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

// Native photo picker / camera: tests decide what the partner picks (default: cancelled).
jest.mock('react-native-image-picker', () => ({
  launchImageLibrary: jest.fn(async () => ({ didCancel: true })),
  launchCamera: jest.fn(async () => ({ didCancel: true })),
}));
