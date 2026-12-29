import { screen, waitFor, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { afterEach, describe, expect, it } from 'vitest';
import { fakeApi, fakeFetch } from './fakeApi';
import { renderApp, setViewport, VIEWPORTS } from './renderApp';

/** Phase 2: the customer's profile, addresses and saved boutiques live on the server. */
const calls: string[] = [];
function countCalls() {
  calls.length = 0;
  globalThis.fetch = (async (input: RequestInfo | URL, init?: RequestInit) => {
    calls.push(`${(init?.method ?? 'GET').toUpperCase()} ${String(input).replace(/.*\/api/, '')}`);
    return fakeFetch(input, init);
  }) as typeof fetch;
}

const priya = () => fakeApi.customers.find(c => c.phone === '9876543210')!;

describe('account data from the API', () => {
  afterEach(() => {
    globalThis.fetch = fakeFetch as typeof fetch;
  });

  it('loads the profile, addresses, saved boutiques, orders and dress orders once — opening more pages calls nothing again', async () => {
    setViewport(VIEWPORTS.desktop);
    countCalls();
    const user = userEvent.setup();
    renderApp('/account');
    expect(await screen.findByText('Hi, Priya')).toBeInTheDocument();
    await user.click(screen.getAllByRole('link', { name: /Addresses/ })[0]!);
    expect(await screen.findByText(/Pearl Plaza/)).toBeInTheDocument();
    await user.click(screen.getAllByRole('link', { name: /Saved/ })[0]!);
    await waitFor(() => expect(calls.filter(c => c.startsWith('GET /me/'))).toEqual(['GET /me/profile', 'GET /me/addresses', 'GET /me/saved-boutiques', 'GET /me/orders?limit=100', 'GET /me/dress-orders?limit=100', 'GET /me/rewards']));
    expect(calls.filter(c => c.includes('/notifications'))).toEqual(['GET /notifications/unread-count']);
  });

  it('notifications: the bell shows the unread count; the list marks one read when opened and all read at once — no reloads', async () => {
    setViewport(VIEWPORTS.desktop);
    countCalls();
    const user = userEvent.setup();
    renderApp('/');
    const bell = await screen.findByRole('link', { name: 'Notifications, 1 unread' });
    await user.click(bell);
    const list = await screen.findByRole('list', { name: 'Notifications' });
    expect(within(list).getAllByRole('listitem')).toHaveLength(2);
    await user.click(within(list).getByRole('button', { name: /Your order is on the way/ }));
    await waitFor(() => expect(screen.getByTestId('location').getAttribute('data-location')).toBe('/orders/MB1042'));
    expect(await screen.findByRole('link', { name: 'Notifications' })).toBeInTheDocument();
    expect(priya().inbox.every(n => n.readAt)).toBe(true);
    expect(calls.filter(c => c.includes('/notifications'))).toEqual(['GET /notifications/unread-count', 'GET /notifications?page=1&limit=15', 'POST /notifications/nt-2/read']);
  });

  it('notifications: "Mark all read" and the phone switch save on the server', async () => {
    setViewport(VIEWPORTS.phone);
    priya().inbox.push(...Array.from({ length: 15 }, (_, i) => ({ id: `nt-x${i}`, title: `Offer ${i}`, body: 'Flat 10% off this week.', data: { kind: 'broadcast' as const }, readAt: null, createdAt: '2026-12-01T04:30:00.000Z' })));
    const user = userEvent.setup();
    renderApp('/notifications');
    const list = await screen.findByRole('list', { name: 'Notifications' });
    expect(within(list).getAllByRole('listitem')).toHaveLength(15);
    await user.click(screen.getByRole('button', { name: 'Show more' }));
    await waitFor(() => expect(within(list).getAllByRole('listitem')).toHaveLength(17));
    expect(screen.queryByRole('button', { name: 'Show more' })).toBeNull();
    await user.click(screen.getByRole('button', { name: 'Mark all read' }));
    await waitFor(() => expect(priya().inbox.every(n => n.readAt)).toBe(true));
    expect(screen.queryByRole('button', { name: 'Mark all read' })).toBeNull();
    expect(screen.getByRole('link', { name: 'Notifications' })).toBeInTheDocument();
    await user.click(screen.getByRole('switch', { name: 'Order updates on my phone' }));
    expect(await screen.findByText('Order updates turned off · you still see them in the app.')).toBeInTheDocument();
    expect(priya().pushOn).toBe(false);
    expect(screen.getByRole('switch', { name: 'Order updates on my phone' })).toHaveAttribute('aria-checked', 'false');
  });

  it('with the server down it says so once and does not keep calling', async () => {
    setViewport(VIEWPORTS.desktop);
    fakeApi.down = true;
    countCalls();
    renderApp('/');
    expect(await screen.findByText('We can’t reach our servers right now. Please try again in a moment.')).toBeInTheDocument();
    await new Promise(r => setTimeout(r, 600));
    // Each startup call once (they run side by side, so in any order) — none repeated.
    expect([...calls].sort()).toEqual(
      ['GET /config', 'GET /boutiques?limit=100', 'GET /dresses?limit=100', 'GET /me/profile', 'GET /me/addresses', 'GET /me/saved-boutiques', 'GET /me/orders?limit=100', 'GET /me/dress-orders?limit=100', 'GET /notifications/unread-count'].sort(),
    );
  });

  it('adds, makes default and deletes addresses on the server', async () => {
    setViewport(VIEWPORTS.desktop);
    const user = userEvent.setup();
    renderApp('/account/addresses');
    await user.click(await screen.findByRole('button', { name: /Add address/ }));
    const dialog = await screen.findByRole('dialog');
    await user.type(within(dialog).getByLabelText('Flat / house no., street'), 'Villa 9, Lake View Road');
    await user.type(within(dialog).getByLabelText('Area'), 'Kondapur');
    await user.type(within(dialog).getByLabelText('Pincode'), '500084');
    await user.click(within(dialog).getByRole('button', { name: 'Save address' }));
    expect(await screen.findByText('Address added')).toBeInTheDocument();
    await waitFor(() => expect(priya().addresses.map(a => a.area)).toEqual(['Jubilee Hills', 'Madhapur', 'Kondapur']));

    await user.click(screen.getByRole('button', { name: 'Set Work address as default' }));
    expect(await screen.findByText('Default address updated')).toBeInTheDocument();
    expect(priya().addresses.find(a => a.isDefault)?.label).toBe('Work');

    await user.click((await screen.findAllByRole('button', { name: 'Delete Home address' }))[0]!); // Jubilee Hills comes first
    expect(await screen.findByText('Address deleted')).toBeInTheDocument();
    expect(priya().addresses.some(a => a.label === 'Home' && a.area === 'Jubilee Hills')).toBe(false);
  });

  it('shows the server’s reason when an address can’t be saved', async () => {
    setViewport(VIEWPORTS.desktop);
    const user = userEvent.setup();
    renderApp('/account/addresses');
    await user.click(await screen.findByRole('button', { name: /Add address/ }));
    const dialog = await screen.findByRole('dialog');
    await user.type(within(dialog).getByLabelText('Flat / house no., street'), 'A1');
    await user.type(within(dialog).getByLabelText('Area'), 'Kondapur');
    await user.type(within(dialog).getByLabelText('Pincode'), '500084');
    await user.click(within(dialog).getByRole('button', { name: 'Save address' }));
    expect(await screen.findByText('Please enter the house and street.')).toBeInTheDocument();
    expect(screen.getByRole('dialog')).toBeInTheDocument();
    expect(priya().addresses).toHaveLength(2);
  });

  it('saves a boutique to the account, and turns the heart back when it can’t', async () => {
    setViewport(VIEWPORTS.desktop);
    const user = userEvent.setup();
    renderApp('/boutiques/sri-vani');
    await user.click(await screen.findByRole('button', { name: 'Save' }));
    expect(await screen.findByText('Saved to your boutiques')).toBeInTheDocument();
    await waitFor(() => expect(priya().saved).toEqual(['sri-vani']));
    expect(screen.getByRole('button', { name: 'Remove from saved' })).toHaveAttribute('aria-pressed', 'true');

    fakeApi.down = true;
    await user.click(screen.getByRole('button', { name: 'Remove from saved' }));
    expect(await screen.findByText('We can’t reach our servers right now. Please try again in a moment.')).toBeInTheDocument();
    expect(await screen.findByRole('button', { name: 'Remove from saved' })).toHaveAttribute('aria-pressed', 'true');
    expect(priya().saved).toEqual(['sri-vani']);
  });

  it('logged out, the heart asks to log in; logging out forgets the account data', async () => {
    setViewport(VIEWPORTS.desktop);
    const user = userEvent.setup();
    renderApp('/logout');
    expect(await screen.findByText('You’re logged out')).toBeInTheDocument();
    expect(localStorage.getItem('msb-web-session')).toBeNull();
    renderApp('/boutiques/sri-vani');
    await user.click((await screen.findAllByRole('button', { name: 'Save' })).at(-1)!);
    expect(await screen.findByText('Log in to save boutiques')).toBeInTheDocument();
    expect(priya().saved).toEqual([]);
  });

  it('a blocked customer is signed out with the server’s reason', async () => {
    setViewport(VIEWPORTS.desktop);
    globalThis.fetch = (async (input: RequestInfo | URL, init?: RequestInit) => {
      if (String(input).includes('/me/')) {
        return new Response(JSON.stringify({ message: 'Your account is blocked. Please contact support.', code: 'account_blocked' }), { status: 403, headers: { 'content-type': 'application/json' } });
      }
      return fakeFetch(input, init);
    }) as typeof fetch;
    renderApp('/account');
    expect(await screen.findByText('Your account is blocked. Please contact support.')).toBeInTheDocument();
    await waitFor(() => expect(screen.getByTestId('location').getAttribute('data-location')).toMatch(/^\/login/));
    expect(localStorage.getItem('msb-web-session')).toBeNull();
  });
});
