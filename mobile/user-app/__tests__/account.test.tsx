/**
 * Phase 2: the customer's profile, addresses and saved boutiques are saved to her account (the API).
 */
import { screen } from '@testing-library/react-native';
import * as Keychain from 'react-native-keychain';
import { clearSession, loadSession, restoreSession } from '../src/services/api/session';
import { fakeApi } from './helpers/fakeApi';
import { renderApp, settle, stackState, tabState } from './helpers/renderApp';
import { seen, tap, type } from './helpers/ui';

jest.useFakeTimers();

const priya = () => fakeApi.customers.find(c => c.phone === '9876543210')!;

describe('account saved to the API', () => {
  it('makes an address the default and deletes another on the server', async () => {
    const view = await renderApp(stackState('Addresses'));
    seen(/Pearl Plaza/);
    await tap('Set Work address as default');
    seen('Default address updated');
    expect(priya().addresses.find(a => a.isDefault)?.label).toBe('Work');
    await tap('Delete Home address');
    seen('Address deleted');
    expect(priya().addresses.map(a => a.label)).toEqual(['Work']);
    await view.unmount();
  });

  it('edits the profile on the server, and keeps her on the page when it can’t be saved', async () => {
    const view = await renderApp(stackState('EditProfile'));
    fakeApi.down = true;
    await type('Full name', 'Priya S');
    await tap('Save Profile');
    seen('We can’t reach our servers right now. Please try again in a moment.');
    seen('Edit profile');
    fakeApi.down = false;
    await tap('Save Profile');
    seen('Profile updated');
    expect(priya().name).toBe('Priya S');
    await view.unmount();
  });

  it('saves a boutique heart to the account, and turns it back when the call fails', async () => {
    const view = await renderApp(stackState('BoutiqueDetail', { boutiqueId: 'ritu-designer-studio' }));
    await tap('Save');
    seen('Saved to your boutiques');
    expect(priya().saved[0]).toBe('ritu-designer-studio');
    fakeApi.down = true;
    await tap('Remove from saved');
    await settle();
    seen('We can’t reach our servers right now. Please try again in a moment.');
    expect(screen.getAllByLabelText('Remove from saved').length).toBeGreaterThan(0);
    await view.unmount();
  });

  it('keeps the login in secure storage: the app opens on Home after a restart', async () => {
    // A fresh launch: nothing in memory, the login is read from the Keychain / Keystore.
    const saved = loadSession();
    clearSession();
    expect(await restoreSession()).toBeNull();
    await Keychain.setGenericPassword('session', JSON.stringify(saved), { service: 'msb-customer-session' });
    expect(loadSession()).toBeNull();
    const view = await renderApp();
    expect(loadSession()).toEqual(saved);
    seen('Customise by Category'); // Home, not the splash
    expect(fakeApi.calls).toContain('GET /me/profile'); // her account loads with the restored login
    await view.unmount();
  });

  it('logout ends the session and forgets the account', async () => {
    const view = await renderApp(tabState('Account'));
    await tap('Logout');
    await tap('Log out');
    expect(loadSession()).toBeNull();
    expect(await Keychain.getGenericPassword({ service: 'msb-customer-session' })).toBe(false); // removed from secure storage
    expect(fakeApi.calls).toContain('POST /auth/logout');
    seen('Get Started');
    await view.unmount();
  });

  it('a blocked customer is sent to Login with the reason', async () => {
    const view = await renderApp(stackState('Addresses'));
    const real = globalThis.fetch;
    globalThis.fetch = jest.fn(async () =>
      new Response(JSON.stringify({ message: 'Your account is blocked. Please contact support.', code: 'account_blocked' }), { status: 403, headers: { 'content-type': 'application/json' } }),
    ) as typeof fetch;
    try {
      await tap('Set Work address as default');
      await settle();
      seen('Your account is blocked. Please contact support.');
      seen('Welcome back');
      expect(loadSession()).toBeNull();
    } finally {
      globalThis.fetch = real;
    }
    await view.unmount();
  });
});
