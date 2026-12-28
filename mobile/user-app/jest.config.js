module.exports = {
  preset: '@react-native/jest-preset',
  // Full-app journeys render the whole navigator; 5 s is too tight when the suite runs in parallel.
  testTimeout: 30000,
  // Every jest.useFakeTimers() starts on Sun 30 Nov 2025, noon in India, so home visits are offered
  // Mon 1 – Sun 14 Dec (the sample orders' month) and dates read the same on every machine.
  fakeTimers: { now: Date.parse('2025-11-30T12:00:00+05:30') },
  setupFiles: ['<rootDir>/jest.setup.js'],
  setupFilesAfterEnv: ['<rootDir>/jest.setupAfterEnv.js'],
  testPathIgnorePatterns: ['/node_modules/', '<rootDir>/__tests__/helpers/'],
  transformIgnorePatterns: [
    'node_modules/(?!((jest-)?react-native|@react-native(-community)?|@react-navigation|react-native-svg|react-native-linear-gradient|react-native-safe-area-context|react-native-screens|react-native-keyboard-controller|@testing-library|@reduxjs|redux|react-redux|immer|reselect)/)',
  ],
};
