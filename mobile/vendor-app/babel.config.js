module.exports = {
  presets: ['module:@react-native/babel-preset'],
  // Must stay last: compiles worklets used by Reanimated / react-native-keyboard-controller.
  plugins: ['react-native-worklets/plugin'],
};
