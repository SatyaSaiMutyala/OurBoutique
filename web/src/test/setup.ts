import '@testing-library/jest-dom/vitest';
import { cleanup, configure } from '@testing-library/react';
import { afterEach, beforeEach, vi } from 'vitest';
import type { AppConfig } from '../contract';
import { fakeApi, fakeFetch, resetFakeApi } from './fakeApi';
import { fakeSockets, socketAnswers } from './fakeSocket';

/* Live updates: a fake socket, no network (see fakeSocket.ts). */
vi.mock('socket.io-client', () => import('./fakeSocket'));

/* The site's "today" is Sun 30 Nov 2025 (India), so the visit days are Mon 1 – Sat 6 Dec like the
   sample orders. Only Date is fixed: timers run as usual. */
vi.useFakeTimers({ toFake: ['Date'], now: new Date('2025-11-30T12:00:00+05:30') });

/* Pages are lazy-loaded chunks; give the first load of each page time. */
configure({ asyncUtilTimeout: 5000 });

afterEach(() => cleanup());

/* The API: an in-memory copy (fakeApi.ts). Each test starts with the admin's starting settings and
   services, and Priya logged in. A test may change testApi.config or fakeApi. */
resetFakeApi();
beforeEach(() => {
  fakeSockets.length = 0;
  for (const k of Object.keys(socketAnswers)) delete socketAnswers[k];
  localStorage.clear();
  resetFakeApi();
});
export const testApi = {
  get config(): AppConfig {
    return fakeApi.config;
  },
  set config(value: AppConfig) {
    fakeApi.config = value;
  },
};
globalThis.fetch = fakeFetch as typeof fetch;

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
