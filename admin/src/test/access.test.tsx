/**
 * Admin users → module access (None / View / Edit per module, contract/adminAccess.ts). A super admin
 * chooses it when adding an admin and changes it later; the panel then hides what an admin can't open
 * and the buttons they can't use (the server checks every call too).
 */
import { screen, waitFor, within } from '@testing-library/react';
import { describe, expect, it } from 'vitest';
import { fakeAdmin, fakeApiState, setFakeAccess } from './fakeApi';
import { renderAdmin } from './renderAdmin';

/** The menu (a drawer at this screen size): its links. */
const menuLink = (name: string) => screen.queryByRole('link', { name: new RegExp(`^${name}`) });
const level = (dialog: HTMLElement, module: string, l: 'None' | 'View' | 'Edit') => within(dialog).getByRole('button', { name: `${module}: ${l}` });

describe('choosing access', () => {
  it('adds a Manager with Money: Edit and no Offers; the list says Custom', async () => {
    const { user } = renderAdmin('/admins');
    await screen.findByRole('heading', { name: 'Admin users' });
    await user.click(screen.getByRole('button', { name: 'Add admin' }));
    const dialog = await screen.findByRole('dialog');
    await user.type(within(dialog).getByLabelText('Name'), 'Ravi Kumar');
    await user.type(within(dialog).getByLabelText('Email'), 'ravi@mystyleboutique.in');
    await user.type(within(dialog).getByLabelText('Password'), 'Welcome@2026');
    // The Manager template to start with.
    expect(level(dialog, 'Money & withdrawals', 'View')).toHaveAttribute('aria-pressed', 'true');
    expect(level(dialog, 'Admin users', 'None')).toHaveAttribute('aria-pressed', 'true');
    expect(level(dialog, 'Admin users', 'Edit')).toBeDisabled();
    await user.click(level(dialog, 'Money & withdrawals', 'Edit'));
    await user.click(level(dialog, 'Offers & rewards', 'None'));
    await user.click(within(dialog).getByRole('button', { name: 'Save' }));
    await waitFor(() => expect(screen.queryByRole('dialog')).not.toBeInTheDocument());
    expect(fakeAdmin('ad-4')?.stored).toEqual({ money: 'edit', offers: 'none' });
    const row = (await screen.findByText('Ravi Kumar')).closest('tr')!;
    expect(within(row).getByText('Custom')).toBeInTheDocument();
  });

  it('a new role starts from its template; a super admin has full access; your own access is locked', async () => {
    setFakeAccess('ad-2', { money: 'edit' });
    const { user } = renderAdmin('/admins');
    await user.click(await screen.findByText('Operations Manager'));
    let dialog = await screen.findByRole('dialog');
    expect(level(dialog, 'Money & withdrawals', 'Edit')).toHaveAttribute('aria-pressed', 'true');
    await user.click(within(dialog).getByRole('button', { name: 'Reset to Manager defaults' }));
    expect(level(dialog, 'Money & withdrawals', 'View')).toHaveAttribute('aria-pressed', 'true');
    await user.click(level(dialog, 'Tailoring orders', 'View'));
    await user.click(within(dialog).getByRole('button', { name: 'Save' }));
    await waitFor(() => expect(fakeAdmin('ad-2')?.stored).toEqual({ orders: 'view' }));

    await user.click(await screen.findByText('Support Desk'));
    dialog = await screen.findByRole('dialog');
    await user.click(within(dialog).getByLabelText('Role'));
    await user.click(await screen.findByRole('option', { name: 'Super admin' }));
    expect(within(dialog).getByText('Full access')).toBeInTheDocument();
    await user.click(within(dialog).getByRole('button', { name: 'Cancel' }));

    // Your own account (the signed-in super admin).
    await user.click(await screen.findByText('admin@mystyleboutique.in'));
    dialog = await screen.findByRole('dialog');
    expect(within(dialog).getByText('Full access')).toBeInTheDocument();
  });
});

describe('what an admin sees', () => {
  it('support: no Admin users in the menu, a note on its page, View only on the rest', async () => {
    fakeApiState.signedInAs = 'ad-3';
    const { user } = renderAdmin('/customers');
    await screen.findByRole('heading', { name: 'Customers' });
    expect(await screen.findByText('View only')).toBeInTheDocument();
    expect(screen.queryByRole('button', { name: 'Add customer' })).not.toBeInTheDocument();
    await user.click(screen.getByRole('button', { name: 'Open menu' }));
    expect(menuLink('Admin users')).not.toBeInTheDocument();
    expect(menuLink('Reviews')).toBeInTheDocument();

    await user.click(menuLink('Settings')!);
    expect(await screen.findByText('View only')).toBeInTheDocument();
    expect(screen.queryByRole('button', { name: 'Save settings' })).not.toBeInTheDocument();
  });

  it('a module set to None: gone from the menu, its page says so, its badge isn’t loaded', async () => {
    fakeApiState.signedInAs = 'ad-2';
    setFakeAccess('ad-2', { money: 'none', orders: 'none' });
    const { user } = renderAdmin('/money');
    expect(await screen.findByText('You don’t have access to this page')).toBeInTheDocument();
    await user.click(screen.getByRole('button', { name: 'Open menu' }));
    expect(menuLink('Money & withdrawals')).not.toBeInTheDocument();
    expect(menuLink('Tailoring orders')).not.toBeInTheDocument();
    expect(menuLink('Boutiques')).toBeInTheDocument();
    await waitFor(() => expect(fakeApiState.calls).toContain('GET /admin/boutiques/pending-count'));
    expect(fakeApiState.calls.some(c => c.startsWith('GET /admin/money') || c.startsWith('GET /admin/orders'))).toBe(false);
  });
});
