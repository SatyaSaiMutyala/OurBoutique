import { screen, within } from '@testing-library/react';
import { afterAll, beforeAll, describe, expect, it } from 'vitest';
import { renderAdmin } from './renderAdmin';

/** A 390px-wide phone: every `max-width` media query matches, every `min-width` one doesn't. */
const desktopMatchMedia = window.matchMedia;
beforeAll(() => {
  window.matchMedia = (query: string) =>
    ({
      matches: query.includes('max-width'),
      media: query,
      onchange: null,
      addListener: () => {},
      removeListener: () => {},
      addEventListener: () => {},
      removeEventListener: () => {},
      dispatchEvent: () => false,
    }) as MediaQueryList;
});
afterAll(() => {
  window.matchMedia = desktopMatchMedia;
});

describe('admin on a phone', () => {
  it('shows list rows as cards instead of a wide table, and opens a row on tap', async () => {
    const { user } = renderAdmin('/customers?search=priya');
    await screen.findByRole('heading', { name: 'Customers' });
    expect(screen.queryByRole('table')).toBeNull();
    const card = (await screen.findByText('Priya Sharma')).closest('[role="button"]') as HTMLElement;
    expect(within(card).getByText('Area')).toBeInTheDocument(); // column label shown inside the card
    expect(screen.queryByText('Rows per page')).toBeNull(); // compact pagination
    await user.click(card);
    expect(await screen.findByRole('heading', { name: /Priya Sharma/ })).toBeInTheDocument();
  });

  it('keeps the menu in a drawer and uses a short search box', async () => {
    const { user } = renderAdmin('/');
    await screen.findByRole('heading', { name: 'Dashboard' });
    expect(screen.getByPlaceholderText('Search…')).toBeInTheDocument();
    expect(screen.queryByRole('table')).toBeNull(); // latest orders as a list
    await user.click(screen.getByRole('button', { name: 'Open menu' }));
    await user.click(await screen.findByRole('link', { name: /Tailoring orders/ }));
    expect(await screen.findByRole('heading', { name: 'Tailoring orders' })).toBeInTheDocument();
  });
});
