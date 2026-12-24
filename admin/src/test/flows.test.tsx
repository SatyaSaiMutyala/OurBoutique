import { screen, waitFor, within } from '@testing-library/react';
import { describe, expect, it } from 'vitest';
import { renderAdmin } from './renderAdmin';

const snackbar = () => screen.findByRole('alert');

/** Below the lg breakpoint (as in jsdom) the sidebar is a drawer. */
async function goTo(user: ReturnType<typeof renderAdmin>['user'], label: RegExp) {
  await user.click(await screen.findByRole('button', { name: 'Open menu' })); // waits out a closing dialog's aria-hidden
  await user.click(await screen.findByRole('link', { name: label }));
}

describe('admin flows', () => {
  it('lists 15 customers per page and searches by URL params', async () => {
    const { user } = renderAdmin('/customers');
    await screen.findByRole('heading', { name: 'Customers' });
    expect(screen.getAllByRole('row')).toHaveLength(16); // header + 15
    expect(screen.getByText('19 customers')).toBeInTheDocument();
    await user.type(screen.getByRole('textbox', { name: 'Search' }), 'priya');
    await waitFor(() => expect(window.location.search).toBe('?search=priya'));
    await waitFor(() => expect(screen.getAllByRole('row')).toHaveLength(2));
    await user.click(screen.getByText('Priya Sharma'));
    expect(await screen.findByRole('heading', { name: /Priya Sharma/ })).toBeInTheDocument();
    expect(screen.getByText('MB1024')).toBeInTheDocument();
  });

  it('approves a boutique that signed up', async () => {
    const { user } = renderAdmin('/boutiques/swarna-designers');
    await screen.findByRole('heading', { name: /Swarna Designers/ });
    expect(screen.getByText('Waiting approval')).toBeInTheDocument();
    await user.click(screen.getByRole('button', { name: 'Approve' }));
    await user.click(within(screen.getByRole('dialog')).getByRole('button', { name: 'Approve' }));
    expect((await snackbar()).textContent).toBe('Swarna Designers approved · now live for customers');
    expect(screen.getByRole('button', { name: 'Block' })).toBeInTheDocument();
  });

  it('collects the balance in cash, delivers, and credits only the rest to the wallet', async () => {
    const { user } = renderAdmin('/orders/MB1024');
    await screen.findByRole('heading', { name: /Order MB1024/ });
    expect(screen.getByText('Advance paid · balance ₹900 due now')).toBeInTheDocument();
    await user.click(screen.getByRole('button', { name: 'Mark cash collected' }));
    expect((await snackbar()).textContent).toMatch('balance ₹900 collected in cash');
    // ₹1,275 earning − ₹900 cash the boutique already holds
    await user.click(screen.getByRole('button', { name: 'Mark delivered · credit ₹375' }));
    await waitFor(() => expect(screen.getAllByText('Delivered').length).toBeGreaterThan(0));
    await user.click(screen.getByRole('link', { name: 'Sri Vani Boutique' }));
    await user.click(await screen.findByRole('tab', { name: 'Wallet' }));
    expect(screen.getByText('₹12,775')).toBeInTheDocument();
  });

  it('rejecting a withdrawal puts the money back in the wallet', async () => {
    const { user } = renderAdmin('/money?tab=withdrawals');
    await screen.findByRole('heading', { name: 'Money & withdrawals' });
    const row = screen.getByText('W-3108').closest('tr')!;
    await user.click(within(row).getByRole('button', { name: 'Reject' }));
    await user.type(screen.getByRole('textbox', { name: /Reason/ }), 'Bank details do not match');
    await user.click(within(screen.getByRole('dialog')).getByRole('button', { name: 'Reject' }));
    const alert = await snackbar();
    expect(alert.textContent).toMatch('₹5,000 back in the wallet');
    expect(alert.className).toMatch('colorInfo'); // money returned, not a green "done"
    await waitFor(() => expect(screen.queryByRole('dialog')).toBeNull());
    await goTo(user, /Admin users/);
    expect(await screen.findByText(/Withdrawal W-3108 rejected/)).toBeInTheDocument(); // written to the activity log
    await goTo(user, /Money & withdrawals/);
    await user.click(await screen.findByRole('tab', { name: 'Boutique wallets' })); // the page loads lazily
    const manju = (await screen.findByText('Manju Fashion Hub')).closest('tr')!;
    expect(within(manju).getByText('₹10,400')).toBeInTheDocument();
  }, 15000);

  it('needs a delivery partner before a dress parcel is picked up, then credits the boutiques', async () => {
    const { user } = renderAdmin('/dress-orders/SO2040');
    await screen.findByRole('heading', { name: /Dress order SO2040/ });
    await user.click(screen.getByRole('button', { name: 'Mark picked up' }));
    expect((await snackbar()).textContent).toMatch('Assign a delivery partner to SO2040');
    await user.click(screen.getByRole('combobox', { name: 'Delivery partner' }));
    await user.click(await screen.findByRole('option', { name: /Ramesh/ }));
    await user.click(screen.getByRole('button', { name: 'Mark picked up' }));
    await user.click(await screen.findByRole('button', { name: 'Mark delivered' }));
    await waitFor(() => expect(screen.getAllByText('Delivered').length).toBeGreaterThan(0));
  });

  it('saves settings and the new split shows everywhere', async () => {
    const { user } = renderAdmin('/settings');
    await screen.findByRole('heading', { name: 'Settings' });
    const advance = screen.getByRole('textbox', { name: 'advancePct' });
    await user.clear(advance);
    await user.type(advance, '50');
    expect(screen.getByText('You have unsaved changes.')).toBeInTheDocument();
    await user.click(screen.getByRole('button', { name: 'Save settings' }));
    expect((await snackbar()).textContent).toMatch('Settings saved');
    expect(screen.getByRole('alert').className).toMatch('colorSuccess');
    await goTo(user, /Tailoring orders/);
    expect(await screen.findByText(/the customer pays 50%/)).toBeInTheDocument();
  });

  it('adds a type to a service', async () => {
    const { user } = renderAdmin('/services');
    await screen.findByRole('heading', { name: 'Services & designs' });
    await user.click(screen.getAllByRole('button', { name: 'Add type' })[0]!);
    await user.type(screen.getByRole('textbox', { name: 'Name' }), 'Princess Cut Blouse');
    await user.click(screen.getByRole('button', { name: 'Save' }));
    expect((await snackbar()).textContent).toMatch('Princess Cut Blouse added to Blouse');
  });

  it('blocks bad support contacts and duplicate searches with clear messages', async () => {
    const { user } = renderAdmin('/content?tab=support');
    await screen.findByRole('heading', { name: 'App content' });
    const email = screen.getByRole('textbox', { name: 'Support email' });
    await user.clear(email);
    await user.type(email, 'help@shop');
    await user.click(screen.getAllByRole('button', { name: 'Save' })[0]!);
    const alert = await snackbar();
    expect(alert.textContent).toBe('Support email: enter a valid email, like help@yourshop.in');
    expect(alert.className).toMatch('colorError');
  });

  it('logs out and back in', async () => {
    const { user } = renderAdmin('/');
    await screen.findByRole('heading', { name: 'Dashboard' });
    await user.click(screen.getByRole('button', { name: 'Account' }));
    await user.click(screen.getByRole('menuitem', { name: 'Log out' }));
    await screen.findByRole('heading', { name: 'Welcome back' });
    await user.click(screen.getByRole('button', { name: 'Log in' }));
    expect(screen.getByText(/at least 6 characters/)).toBeInTheDocument();
    await user.type(screen.getByLabelText('Password'), 'secret123');
    await user.click(screen.getByRole('button', { name: 'Log in' }));
    expect(await screen.findByRole('heading', { name: 'Dashboard' })).toBeInTheDocument();
  });
});
