import '@testing-library/jest-dom/vitest';
import { cleanup, configure } from '@testing-library/react';
import { afterEach, vi } from 'vitest';

/* Pages are lazy-loaded chunks; give the first load of each page time. */
configure({ asyncUtilTimeout: 5000 });

afterEach(() => cleanup());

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
