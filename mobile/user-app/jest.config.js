module.exports = {
  preset: '@react-native/jest-preset',
  // Full-app journeys render the whole navigator; 5 s is too tight when the suite runs in parallel.
  testTimeout: 30000,
  setupFiles: ['<rootDir>/jest.setup.js'],
  setupFilesAfterEnv: ['<rootDir>/jest.setupAfterEnv.js'],
  testPathIgnorePatterns: ['/node_modules/', '<rootDir>/__tests__/helpers/'],
  transformIgnorePatterns: [
    'node_modules/(?!((jest-)?react-native|@react-native(-community)?|@react-navigation|react-native-svg|react-native-linear-gradient|react-native-safe-area-context|react-native-screens|react-native-keyboard-controller|@testing-library)/)',
  ],
};
