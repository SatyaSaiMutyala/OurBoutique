module.exports = {
  preset: '@react-native/jest-preset',
  // Whole-app journeys render many screens; the 5 s default flakes on a busy machine.
  testTimeout: 30000,
  setupFiles: ['<rootDir>/jest.setup.js'],
  setupFilesAfterEnv: ['<rootDir>/jest.setupAfterEnv.js'],
  testPathIgnorePatterns: ['/node_modules/', '<rootDir>/__tests__/helpers/'],
  transformIgnorePatterns: [
    'node_modules/(?!((jest-)?react-native|@react-native(-community)?|@react-navigation|react-native-svg|react-native-linear-gradient|react-native-safe-area-context|react-native-screens|react-native-keyboard-controller|@testing-library)/)',
  ],
};
