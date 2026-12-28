import '@testing-library/jest-dom/vitest';
import { cleanup, configure } from '@testing-library/react';
import { afterEach, beforeEach, vi } from 'vitest';
import { fakeApiState, fakeFetch, resetFakeApi } from './fakeApi';
import { fakeSockets, socketAnswers } from './fakeSocket';

/* Live updates: a fake socket, no network (see fakeSocket.ts). */
vi.mock('socket.io-client', () => import('./fakeSocket'));

/* Pages are lazy-loaded chunks; give the first load of each page time. */
configure({ asyncUtilTimeout: 5000 });

afterEach(() => cleanup());

/* The API: an in-memory copy (see fakeApi.ts), fresh for every test. Signed in unless a test logs out. */
globalThis.fetch = fakeFetch as typeof fetch;
beforeEach(() => {
  fakeSockets.length = 0;
  for (const k of Object.keys(socketAnswers)) delete socketAnswers[k];
  resetFakeApi();
  fakeApiState.down = false;
  fakeApiState.signedInAs = 'ad-1';
  fakeApiState.calls = [];
  localStorage.setItem('msb-admin-session', JSON.stringify({ accessToken: 'test-access', refreshToken: 'test-refresh-token-0000000000' }));
});

/* jsdom gaps */
window.scrollTo = vi.fn() as unknown as typeof window.scrollTo;
Element.prototype.scrollIntoView = vi.fn();
if (!window.matchMedia) {
  window.matchMedia = (query: string) =>
    ({
      matches: false,
      media: query,
      onchange: null,
      addListener: () => {},
      removeListener: () => {},
      addEventListener: () => {},
      removeEventListener: () => {},
      dispatchEvent: () => false,
    }) as MediaQueryList;
}
if (!URL.createObjectURL) URL.createObjectURL = () => 'blob:test';

/** Fail tests on React warnings (act, keys, DOM nesting…). */
const originalError = console.error;
console.error = (...args: unknown[]) => {
  originalError(...args);
  throw new Error(`console.error: ${args.map(String).join(' ').slice(0, 500)}`);
};
