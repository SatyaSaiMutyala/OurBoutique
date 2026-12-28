/* eslint-env jest */
// Any React / RN error during render (bad keys, invalid styles, text outside <Text>) fails the test.
const originalError = console.error;
beforeEach(() => {
  require('./__tests__/helpers/fakeApi').resetFakeApi();
  // The phone's GPS and the socket's answers start fresh (jest.setup.js, helpers/fakeSocket.ts).
  global.__geo.reset();
  const { socketAnswers } = require('./__tests__/helpers/fakeSocket');
  for (const k of Object.keys(socketAnswers)) delete socketAnswers[k];
  jest.spyOn(console, 'error').mockImplementation((...args) => {
    originalError(...args);
    throw new Error(`console.error during test: ${String(args[0]).slice(0, 300)}`);
  });
});
afterEach(() => {
  console.error.mockRestore?.();
});
