/* eslint-env jest */
// Any React / RN error during render (bad keys, invalid styles, text outside <Text>) fails the test.
const originalError = console.error;
beforeEach(() => {
  // Every test starts from Priya logged in with her sample account (see __tests__/helpers/fakeApi.ts).
  require('./__tests__/helpers/fakeApi').resetFakeApi();
  // The phone's GPS starts unknown (jest.setup.js).
  global.__geo.reset();
  // The fake live server answers with its defaults (helpers/fakeSocket.ts).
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
