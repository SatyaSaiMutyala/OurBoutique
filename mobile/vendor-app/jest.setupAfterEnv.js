/* eslint-env jest */
// Any React / RN error during render (bad keys, invalid styles, text outside <Text>) fails the test.
const originalError = console.error;
beforeEach(() => {
  jest.spyOn(console, 'error').mockImplementation((...args) => {
    originalError(...args);
    throw new Error(`console.error during test: ${String(args[0]).slice(0, 300)}`);
  });
});
afterEach(() => {
  console.error.mockRestore?.();
});
