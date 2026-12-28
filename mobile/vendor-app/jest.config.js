module.exports = {
  preset: '@react-native/jest-preset',
  // Whole-app journeys render many screens; the 5 s default flakes on a busy machine.
  testTimeout: 30000,
  // Every jest.useFakeTimers() starts on Wed 3 Dec 2025, 9:41 AM in India — the sample orders' "today".
  fakeTimers: { now: Date.parse('2025-12-03T09:41:00+05:30') },
  setupFiles: ['<rootDir>/jest.setup.js'],
  setupFilesAfterEnv: ['<rootDir>/jest.setupAfterEnv.js'],
  testPathIgnorePatterns: ['/node_modules/', '<rootDir>/__tests__/helpers/'],
  transformIgnorePatterns: [
    'node_modules/(?!((jest-)?react-native|@react-native(-community)?|@react-navigation|react-native-svg|react-native-linear-gradient|react-native-safe-area-context|react-native-screens|react-native-keyboard-controller|@testing-library|@reduxjs|redux|react-redux|immer|reselect)/)',
  ],
};
