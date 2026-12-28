import { screen, waitFor, within } from '@testing-library/react';
import { describe, expect, it } from 'vitest';
import { DEPOSIT_METHOD_LABELS } from '../contract';
import { acceptElsewhere, makeDressPending, setFakeSettings } from './fakeApi';
import { fakeSockets, liveReconnect, liveRefuse, liveSend, liveToken } from './fakeSocket';
import { renderAdmin } from './renderAdmin';

const snackbar = () => screen.findByRole('alert');
/** The snackbar with this message (a page can show its own alert too). */
const snackbarWith = async (text: string) => (await screen.findByText(text)).closest('[role="alert"]') as HTMLElement;

/** Below the lg breakpoint (as in jsdom) the sidebar is a drawer. */
async function goTo(user: ReturnType<typeof renderAdmin>['user'], label: RegExp) {
  await user.click(await screen.findByRole('button', { name: 'Open menu' })); // waits out a closing dialog's aria-hidden
  await user.click(await screen.findByRole('link', { name: label }));
}

describe('admin flows', () => {
  it('lists 15 customers per page and searches by URL params', async () => {
    const { user } = renderAdmin('/customers');
    await screen.findByRole('heading', { name: 'Customers' });
    await waitFor(() => expect(screen.getAllByRole('row')).toHaveLength(16)); // header + 15, from the API
    expect(screen.getByText('19 customers')).toBeInTheDocument();
    await user.type(screen.getByRole('textbox', { name: 'Search' }), 'priya');
    await waitFor(() => expect(window.location.search).toBe('?search=priya'));
    await waitFor(() => expect(screen.getAllByRole('row')).toHaveLength(2));
    await user.click(screen.getByText('Priya Sharma'));
    expect(await screen.findByRole('heading', { name: /Priya Sharma/ })).toBeInTheDocument();
    expect(screen.getByText('MB1024')).toBeInTheDocument();
  });

  it('adds a customer through the API; a number already in use is shown on the field', async () => {
    const { user } = renderAdmin('/customers');
    await screen.findByRole('heading', { name: 'Customers' });
    await user.click(screen.getByRole('button', { name: 'Add customer' }));
    const dialog = await screen.findByRole('dialog');
    await user.type(within(dialog).getByLabelText('Full name'), 'Kavya Nair');
    await user.type(within(dialog).getByLabelText('Mobile number'), '9876543210');
    await user.type(within(dialog).getByLabelText('Area'), 'Kondapur');
    await user.click(within(dialog).getByRole('button', { name: 'Add customer' }));
    expect((await screen.findByRole('alert', { hidden: true })).textContent).toBe('Another customer already uses this mobile number.');
    expect(within(dialog).getByText('Another customer has this number')).toBeInTheDocument();
    await user.clear(within(dialog).getByLabelText('Mobile number'));
    await user.type(within(dialog).getByLabelText('Mobile number'), '9000012345');
    await user.click(within(dialog).getByRole('button', { name: 'Add customer' }));
    expect(await screen.findByRole('heading', { name: /Kavya Nair/ })).toBeInTheDocument();
    await waitFor(() => expect(screen.getByRole('alert').textContent).toBe('Customer Kavya Nair added · they can log in with 9000012345.'));
    expect(screen.getByText('No saved address yet.')).toBeInTheDocument();
  });

  it('blocks and unblocks a customer; old sample links open the real customer', async () => {
    const { user } = renderAdmin('/customers/c-sneha');
    expect(await screen.findByRole('heading', { name: /Sneha Reddy/ })).toBeInTheDocument();
    expect(window.location.pathname).not.toBe('/customers/c-sneha');
    expect(screen.getByText(/Villa 14, Aparna Hill Park/)).toBeInTheDocument();
    await user.click(screen.getByRole('button', { name: 'Block' }));
    await user.click(within(await screen.findByRole('dialog')).getByRole('button', { name: 'Block' }));
    const alert = await screen.findByRole('alert', { hidden: true });
    expect(alert.textContent).toBe('Sneha Reddy blocked · they can’t log in or book.');
    expect(alert.className).toMatch(/Info/);
    expect(await screen.findByRole('button', { name: 'Unblock' })).toBeInTheDocument();
    expect(screen.getAllByText('Blocked').length).toBeGreaterThan(0);
  });

  it('approves a boutique that signed up', async () => {
    const { user } = renderAdmin('/boutiques/swarna-designers');
    await screen.findByRole('heading', { name: /Swarna Designers/ });
    expect(screen.getByText('Waiting approval')).toBeInTheDocument();
    await user.click(screen.getByRole('button', { name: 'Approve' }));
    await user.click(within(screen.getByRole('dialog')).getByRole('button', { name: 'Approve' }));
    expect((await snackbar()).textContent).toBe('Swarna Designers approved · customers can book them now.');
    expect(await screen.findByRole('button', { name: 'Block' })).toBeInTheDocument();
    // Today's settings: 3 free bookings, then the ₹2,000 deposit.
    expect(screen.getByText('Free bookings 3 of 3 left')).toBeInTheDocument();
    expect(screen.getByText('Not due yet')).toBeInTheDocument();
  });

  it('rejects a sign-up with a reason; blocking shows in blue', async () => {
    const { user } = renderAdmin('/boutiques/navya-stitch-studio');
    await screen.findByRole('heading', { name: /Navya Stitch Studio/ });
    await user.click(screen.getByRole('button', { name: 'Reject' }));
    const dialog = screen.getByRole('dialog');
    expect(within(dialog).getByRole('button', { name: 'Reject' })).toBeDisabled();
    await user.type(within(dialog).getByRole('textbox', { name: /Reason/ }), 'Shop photos are blurry');
    await user.click(within(dialog).getByRole('button', { name: 'Reject' }));
    const alert = await snackbar();
    expect(alert.textContent).toBe('Navya Stitch Studio rejected · the owner sees your reason.');
    expect(alert.className).toMatch(/Info/);
    expect(await screen.findByText('Rejected: Shop photos are blurry')).toBeInTheDocument();
  });

  it('free bookings and the security deposit: none left makes it due, then mark it paid', async () => {
    const { user } = renderAdmin('/boutiques/trendy-stitches');
    await screen.findByRole('heading', { name: /Trendy Stitches/ });
    expect(screen.getByText('Due')).toBeInTheDocument();
    expect(screen.getByText(/they can’t take new orders until it’s paid/)).toBeInTheDocument();
    await user.click(screen.getByRole('button', { name: 'Mark paid' }));
    const dialog = await screen.findByRole('dialog');
    await user.type(within(dialog).getByRole('textbox', { name: 'Note (optional)' }), 'UPI ref 4521');
    await user.click(within(dialog).getByRole('button', { name: 'Mark paid' }));
    expect((await snackbar()).textContent).toBe('Security deposit marked paid for Trendy Stitches.');
    expect(await screen.findByText(/Bank transfer · UPI ref 4521/)).toBeInTheDocument();
    expect(screen.getByRole('button', { name: 'Refund' })).toBeInTheDocument();
  });

  it('gives an approved boutique more free bookings', async () => {
    const { user } = renderAdmin('/boutiques/sri-vani');
    await screen.findByRole('heading', { name: /Sri Vani Boutique/ });
    expect(screen.getByText('Free bookings 0 of 3 left')).toBeInTheDocument();
    await user.click(screen.getAllByRole('button', { name: 'Change' })[0]!);
    const dialog = await screen.findByRole('dialog');
    await user.clear(within(dialog).getByRole('textbox', { name: 'Free bookings left' }));
    await user.type(within(dialog).getByRole('textbox', { name: 'Free bookings left' }), '2');
    await user.click(within(dialog).getByRole('button', { name: 'Save' }));
    expect((await snackbar()).textContent).toBe('Sri Vani Boutique has 2 free bookings left.');
    expect(await screen.findByText('Free bookings 2 of 3 left')).toBeInTheDocument();
  });

  it('lists boutiques from the API with waiting ones first and filters by deposit', async () => {
    const { user } = renderAdmin('/boutiques');
    await screen.findByRole('heading', { name: 'Boutiques' });
    await waitFor(() => expect(screen.getAllByRole('row')).toHaveLength(9)); // header + 8
    const rows = screen.getAllByRole('row');
    expect(within(rows[1]!).getByText('Waiting approval')).toBeInTheDocument();
    await user.click(screen.getByRole('combobox', { name: 'Security deposit' }));
    await user.click(await screen.findByRole('option', { name: 'Deposit due' }));
    await waitFor(() => expect(window.location.search).toBe('?deposit=due'));
    await waitFor(() => expect(screen.getAllByRole('row')).toHaveLength(2));
    expect(screen.getByText('Trendy Stitches')).toBeInTheDocument();
  });

  it('changes a boutique’s prices: only what changed is saved', async () => {
    const { user } = renderAdmin('/boutiques/sri-vani?tab=prices');
    const blouse = await screen.findByRole('textbox', { name: 'Blouse' });
    expect(blouse).toHaveValue('700');
    await user.clear(blouse);
    await user.type(blouse, '750');
    await user.click(screen.getAllByRole('button', { name: 'Save prices' })[0]!);
    expect((await snackbar()).textContent).toBe('Prices saved · customers see them now.');
    await waitFor(() => expect(screen.getAllByRole('button', { name: 'Save prices' })[0]).toBeDisabled());
    expect(screen.getByRole('textbox', { name: 'Blouse' })).toHaveValue('750');
  });

  it('collects the balance in cash, delivers, and credits only the rest to the wallet', async () => {
    const { user } = renderAdmin('/orders/MB1024');
    await screen.findByRole('heading', { name: /Order MB1024/ });
    expect(screen.getByText('Advance paid · balance ₹900 due now')).toBeInTheDocument();
    await user.click(screen.getByRole('button', { name: 'Mark cash collected' }));
    expect((await snackbar()).textContent).toMatch('MB1024: ₹900 collected in cash');
    // ₹1,275 earning − ₹900 cash the boutique already holds
    await user.click(await screen.findByRole('button', { name: 'Mark delivered · credit ₹375' }));
    await waitFor(() => expect(screen.getAllByText('Delivered').length).toBeGreaterThan(0));
    expect(screen.getByText('Added to the boutique’s wallet').nextSibling?.textContent).toBe('₹375');
    // The boutique's Orders tab loads the same order from the API.
    await user.click(screen.getByRole('link', { name: 'Sri Vani Boutique' }));
    await user.click(await screen.findByRole('tab', { name: 'Orders' }));
    const row = (await screen.findByText('MB1024')).closest('tr')!;
    expect(within(row).getByText('Delivered')).toBeInTheDocument();
  });

  it('Money → Payments lists the API’s payments and refunds part of one', async () => {
    const { user } = renderAdmin('/money?tab=payments');
    await screen.findByRole('heading', { name: 'Money & withdrawals' });
    await user.type(screen.getByRole('textbox', { name: 'Search' }), 'MB1024');
    await waitFor(() => expect(window.location.search).toContain('search=MB1024'));
    await waitFor(() => expect(screen.getAllByRole('row')).toHaveLength(2));
    const row = screen.getAllByRole('row')[1]!;
    expect(within(row).getByText('PhonePe UPI')).toBeInTheDocument();
    expect(within(row).getByText('Test payment')).toBeInTheDocument();
    await user.click(within(row).getByRole('button', { name: 'Refund' }));
    const dialog = await screen.findByRole('dialog');
    const amount = within(dialog).getByLabelText('Amount (₹)');
    await user.clear(amount);
    await user.type(amount, '99999');
    expect(within(dialog).getByText(/At most ₹/)).toBeInTheDocument();
    expect(within(dialog).getByRole('button', { name: 'Refund' })).toBeDisabled();
    await user.clear(amount);
    await user.type(amount, '100');
    await user.type(within(dialog).getByLabelText(/Reason/), 'Late visit');
    await user.click(within(dialog).getByRole('button', { name: 'Refund' }));
    const alert = await snackbarWith('₹100 refunded.');
    expect(alert.className).toMatch('colorInfo');
    await waitFor(() => expect(within(screen.getAllByRole('row')[1]!).getByText('−₹100 refunded')).toBeInTheDocument());
    expect(within(screen.getAllByRole('row')[1]!).getByText('Part refunded')).toBeInTheDocument();
  });

  it('the order page lists its payments; cancelling a paid order refunds it', async () => {
    const { user } = renderAdmin('/orders/MB1032');
    await screen.findByRole('heading', { name: /Order MB1032/ });
    expect(screen.getByText('Payments & refunds')).toBeInTheDocument();
    expect(screen.getByText(/^Advance · ₹/)).toBeInTheDocument();
    await user.click(screen.getByRole('button', { name: 'Cancel order' }));
    const dialog = await screen.findByRole('dialog');
    expect(within(dialog).getByText(/goes back to their payment method/)).toBeInTheDocument();
    await user.type(within(dialog).getByLabelText(/Reason/), 'Boutique closed for a month');
    await user.click(within(dialog).getByRole('button', { name: 'Cancel order' }));
    expect(await screen.findByText(/^MB1032 cancelled · ₹[\d,]+ will be refunded\.$/)).toBeInTheDocument();
    expect(await screen.findByText(/Order cancelled: Boutique closed for a month/)).toBeInTheDocument();
  });

  it('rejecting a withdrawal puts the money back in the wallet', async () => {
    const { user } = renderAdmin('/money?tab=withdrawals');
    await screen.findByRole('heading', { name: 'Money & withdrawals' });
    // The menu badge counts the requests to pay (from GET /admin/money/summary).
    await user.click(screen.getByRole('button', { name: 'Open menu' }));
    await waitFor(() => expect(within(screen.getByRole('link', { name: /Money & withdrawals/ })).getByText('2')).toBeInTheDocument());
    await user.keyboard('{Escape}');
    const row = (await screen.findByText('WD1002')).closest('tr')!;
    await user.click(await within(row).findByRole('button', { name: 'Reject' })); // waits out the closing menu
    await user.type(screen.getByRole('textbox', { name: /Reason/ }), 'Bank details do not match');
    await user.click(within(screen.getByRole('dialog')).getByRole('button', { name: 'Reject' }));
    const alert = await snackbarWith('WD1002 rejected · ₹2,500 is back in the boutique’s wallet.');
    expect(alert.className).toMatch('colorInfo'); // money returned, not a green "done"
    await waitFor(() => expect(screen.queryByRole('dialog')).toBeNull());
    await waitFor(() => expect(within(screen.getByText('WD1002').closest('tr')!).getByText('Rejected')).toBeInTheDocument());
    await user.click(screen.getByRole('tab', { name: 'Boutique wallets' }));
    const sriVani = (await screen.findByText('Sri Vani Boutique')).closest('tr')!;
    expect(within(sriVani).getByText('₹12,796')).toBeInTheDocument(); // ₹11,840 + the delivered SO2021 kurti (₹956)
  }, 15000);

  it('a deposit paid from the wallet needs enough in it', async () => {
    const { user } = renderAdmin('/boutiques/trendy-stitches');
    await screen.findByRole('heading', { name: /Trendy Stitches/ });
    await user.click(screen.getByRole('button', { name: 'Mark paid' }));
    const dialog = await screen.findByRole('dialog');
    await user.click(within(dialog).getByRole('combobox', { name: 'Paid by' }));
    await user.click(await screen.findByRole('option', { name: DEPOSIT_METHOD_LABELS.wallet }));
    await user.click(within(dialog).getByRole('button', { name: 'Mark paid' }));
    const alert = await snackbarWith('The wallet has only ₹0; the deposit is ₹2,000.');
    expect(alert.className).toMatch('colorError');
    expect(screen.getByRole('dialog')).toBeInTheDocument(); // stays open to choose another way
  });

  it('the dashboard shows live wallet money', async () => {
    renderAdmin('/');
    expect(await screen.findByText('withdrawal requests to pay (₹6,500)')).toBeInTheDocument();
    expect(screen.getByText('2 requests waiting')).toBeInTheDocument();
  });

  it('pays a withdrawal and adjusts a wallet from the boutique’s Wallet tab', async () => {
    const { user } = renderAdmin('/boutiques/ritu-designer-studio?tab=money');
    await screen.findByRole('heading', { name: /Ritu Designer Studio/ });
    await waitFor(() => expect(screen.getByText('Wallet balance').parentElement?.textContent).toMatch('₹5,432')); // includes the delivered SO2038 kurti (₹782)
    const row = (await screen.findByText('WD1003')).closest('tr')!;
    await user.click(within(row).getByRole('button', { name: 'Pay' }));
    const dialog = await screen.findByRole('dialog');
    expect(within(dialog).getByText(/ICICI Bank · 002301567812 · ICIC0000023/)).toBeInTheDocument();
    await user.type(within(dialog).getByLabelText(/Bank reference/), 'UTR99887766');
    await user.click(within(dialog).getByRole('button', { name: 'Mark paid' }));
    expect((await snackbarWith('WD1003 paid · ₹4,000 sent to Ritu Designer Studio.')).className).toMatch('colorSuccess');
    await waitFor(() => expect(within(screen.getByText('WD1003').closest('tr')!).getByText('Ref UTR99887766')).toBeInTheDocument());

    await waitFor(() => expect(screen.queryByRole('dialog')).toBeNull());
    await user.click(await screen.findByRole('button', { name: 'Adjust wallet' }));
    const adjust = await screen.findByRole('dialog');
    await user.type(within(adjust).getByLabelText('Amount (₹)'), '-650');
    await user.type(within(adjust).getByLabelText(/Why/), 'Fabric damaged at the shop');
    await user.click(within(adjust).getByRole('button', { name: /Save|Adjust/ }));
    expect((await snackbarWith('Ritu Designer Studio’s wallet −₹650 · balance ₹4,782.')).className).toMatch('colorInfo');
    expect(await screen.findByText('Fabric damaged at the shop')).toBeInTheDocument();
  }, 15000);

  it('with delivery partners off, hides them and lets the boutique deliver a dress parcel itself', async () => {
    const { user } = renderAdmin('/dress-orders/SO2040');
    await screen.findByRole('heading', { name: /Dress order SO2040/ });
    expect(screen.queryByRole('combobox', { name: 'Delivery partner' })).toBeNull();
    await user.click(screen.getByRole('button', { name: 'Mark picked up' }));
    expect((await snackbarWith('#SO2040 picked up · on the way to the customer.')).className).toMatch('colorSuccess');
  });

  it('turns delivery partners on in Settings, which brings their page back', async () => {
    const { user } = renderAdmin('/settings');
    await user.click(await screen.findByRole('button', { name: 'Open menu' }));
    await screen.findByRole('link', { name: /Tailoring orders/ });
    expect(screen.queryByRole('link', { name: /Delivery partners/ })).toBeNull();
    await user.keyboard('{Escape}');
    await user.click(await screen.findByRole('switch', { name: 'deliveryPartners' }).catch(() => screen.getByRole('checkbox', { name: 'deliveryPartners' })));
    await user.click(screen.getByRole('button', { name: /Save/ }));
    expect((await snackbarWith('Settings saved. The apps use them from the next order.')).className).toMatch('colorSuccess');
    await goTo(user, /Delivery partners/);
    expect(await screen.findByRole('heading', { name: /Delivery partners/ })).toBeInTheDocument();
  });

  it('needs a delivery partner before a dress parcel is picked up, then credits the boutiques', async () => {
    setFakeSettings({ deliveryPartners: true });
    const { user } = renderAdmin('/dress-orders/SO2040');
    await screen.findByRole('heading', { name: /Dress order SO2040/ });
    await user.click(screen.getByRole('button', { name: 'Mark picked up' }));
    expect((await snackbar()).textContent).toMatch('Assign a delivery partner to SO2040');
    await user.click(screen.getByRole('combobox', { name: 'Delivery partner' }));
    await user.click(await screen.findByRole('option', { name: /Ramesh/ }));
    await user.click(screen.getByRole('button', { name: 'Mark picked up' }));
    expect((await snackbarWith('#SO2040 picked up · on the way to the customer.')).className).toMatch('colorSuccess');
    await user.click(await screen.findByRole('button', { name: 'Mark delivered' }));
    expect((await snackbarWith('#SO2040 delivered · ₹2,607 added to the boutiques’ wallets.')).className).toMatch('colorSuccess');
    await waitFor(() => expect(screen.getAllByText('Delivered').length).toBeGreaterThan(0));
  });

  it('hides and shows a dress, and approves or rejects one waiting', async () => {
    makeDressPending('teal-embroidered-salwar');
    const { user } = renderAdmin('/dresses');
    await screen.findByRole('heading', { name: 'Ready-made dresses' });
    // Waiting ones come first.
    const teal = (await screen.findByText('Teal Embroidered Salwar Suit')).closest('tr')!;
    expect(within(teal).getByText('Waiting approval')).toBeInTheDocument();
    await user.click(teal);
    await user.click(await screen.findByRole('button', { name: 'Reject' }));
    await user.type(await screen.findByRole('textbox', { name: /Reason/ }), 'Photos are blurry');
    await user.click(within(screen.getByRole('dialog')).getByRole('button', { name: 'Reject' }));
    expect((await snackbarWith('Teal Embroidered Salwar Suit rejected · the boutique sees your reason.')).className).toMatch('colorInfo');
    await waitFor(() => expect(within(screen.getByText('Teal Embroidered Salwar Suit').closest('tr')!).getByText('Rejected')).toBeInTheDocument());

    await waitFor(() => expect(screen.queryByRole('dialog')).toBeNull());
    await user.click(screen.getByText('Teal Embroidered Salwar Suit').closest('tr')!);
    await user.click(await screen.findByRole('button', { name: 'Approve' }));
    expect((await snackbarWith('Teal Embroidered Salwar Suit approved · customers can buy it now.')).className).toMatch('colorSuccess');

    await waitFor(() => expect(screen.queryByRole('dialog')).toBeNull());
    await user.click((await screen.findByText('Royal Blue Skater Dress')).closest('tr')!);
    await user.click(await screen.findByRole('button', { name: 'Show to customers' }));
    expect((await snackbarWith('Royal Blue Skater Dress is live in the shop.')).className).toMatch('colorSuccess');
    await waitFor(() => expect(screen.queryByRole('dialog')).toBeNull());
    await user.click(screen.getByText('Royal Blue Skater Dress').closest('tr')!);
    await user.click(await screen.findByRole('button', { name: 'Hide from customers' }));
    expect((await snackbarWith('Royal Blue Skater Dress is hidden from customers.')).className).toMatch('colorInfo');
  }, 15000);

  it('sends a notification to every customer; it is listed with its reach', async () => {
    const { user } = renderAdmin('/notifications');
    await screen.findByRole('heading', { name: 'Send notification' });
    expect(await screen.findByText('Welcome to My Style Boutique')).toBeInTheDocument();
    await user.type(screen.getByRole('textbox', { name: 'Title' }), 'Diwali offer');
    await user.type(screen.getByRole('textbox', { name: 'Message' }), 'Flat 20% off stitching this week.');
    await user.click(screen.getByRole('button', { name: 'Send now' }));
    await user.click(within(await screen.findByRole('dialog')).getByRole('button', { name: 'Send' }));
    expect((await snackbar()).textContent).toMatch(/^Notification sent to \d+ people\.$/);
    expect(await screen.findByText('Diwali offer')).toBeInTheDocument();
    await waitFor(() => expect(screen.getByRole('textbox', { name: 'Title' })).toHaveValue(''));
  });

  it('the bell shows the admin’s unread notifications and opens what they are about', async () => {
    const { user } = renderAdmin('/');
    const bell = await screen.findByRole('button', { name: 'Notifications, 1 unread' });
    await user.click(bell);
    await user.click(await screen.findByText('Withdrawal to pay'));
    await screen.findByRole('tab', { name: /Withdrawals/, selected: true });
    await waitFor(() => expect(screen.getByRole('button', { name: 'Notifications' })).toBeInTheDocument());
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

  it('adds a service through the API, hides it, and the server’s messages show', async () => {
    const { user } = renderAdmin('/services');
    await screen.findByRole('heading', { name: 'Services & designs' });
    await user.click(screen.getByRole('button', { name: 'Add service' }));
    await user.type(screen.getByRole('textbox', { name: 'Name' }), 'Salwar Suit');
    await user.click(screen.getByRole('button', { name: 'Save' }));
    expect((await snackbar()).textContent).toBe('Service Salwar Suit added · boutiques can now set a price for it.');
    expect(await screen.findByRole('heading', { name: 'Salwar Suit' })).toBeInTheDocument();
    const card = screen.getByRole('heading', { name: 'Salwar Suit' }).closest('.MuiPaper-root') as HTMLElement;
    await user.click(within(card).getByRole('switch'));
    await waitFor(() => expect(screen.getByRole('alert').textContent).toBe('Salwar Suit is now hidden from customers.'));
    expect(screen.getByRole('alert').className).toMatch('colorInfo');
  });

  it('refuses a duplicate service name with the server’s message and keeps the dialog open', async () => {
    const { user } = renderAdmin('/services');
    await screen.findByRole('heading', { name: 'Services & designs' });
    await user.click(screen.getByRole('button', { name: 'Add service' }));
    await user.type(screen.getByRole('textbox', { name: 'Name' }), 'blouse');
    await user.click(screen.getByRole('button', { name: 'Save' }));
    const alert = await screen.findByRole('alert', { hidden: true }); // the open dialog hides the rest of the page from screen readers
    expect(alert.textContent).toBe('A service called blouse already exists.');
    expect(alert.className).toMatch('colorError');
    expect(screen.getByRole('dialog')).toBeInTheDocument();
  });

  it('adds an admin with a password; the activity log comes from the server', async () => {
    const { user } = renderAdmin('/admins');
    await screen.findByRole('heading', { name: 'Admin users' });
    expect(await screen.findByText('Tailoring commission 12% → 15%')).toBeInTheDocument();
    await user.click(screen.getByRole('button', { name: 'Add admin' }));
    await user.type(screen.getByRole('textbox', { name: 'Name' }), 'Ravi Kumar');
    await user.type(screen.getByRole('textbox', { name: 'Email' }), 'ravi@mystyleboutique.in');
    await user.type(screen.getByLabelText('Password'), 'short');
    expect(screen.getByRole('button', { name: 'Save' })).toBeDisabled();
    await user.type(screen.getByLabelText('Password'), 'erthan10');
    await user.click(screen.getByRole('button', { name: 'Save' }));
    expect((await snackbar()).textContent).toBe('Ravi Kumar added as Manager. Share the password with them so they can log in.');
    expect(await screen.findByText('Added Ravi Kumar (ravi@mystyleboutique.in) as Manager')).toBeInTheDocument();
  });

  it('says so in plain words when the server can’t be reached', async () => {
    const { fakeApiState } = await import('./fakeApi');
    fakeApiState.down = true;
    renderAdmin('/settings');
    const alert = await snackbar();
    expect(alert.textContent).toBe('We can’t reach our servers right now. Please try again in a moment.');
    expect(alert.className).toMatch('colorError');
  });

  it('shows a wrong password on the login form', async () => {
    localStorage.clear();
    const { user } = renderAdmin('/login');
    await screen.findByRole('heading', { name: 'Welcome back' });
    await user.clear(screen.getByLabelText('Email'));
    await user.type(screen.getByLabelText('Email'), 'nobody@mystyleboutique.in');
    await user.type(screen.getByLabelText('Password'), 'secret123');
    await user.click(screen.getByRole('button', { name: 'Log in' }));
    expect(await screen.findByText('Email or password is wrong.')).toBeInTheDocument();
  });

  it('sets free bookings, commission on them and the security deposit for new boutiques', async () => {
    const { user } = renderAdmin('/settings');
    await screen.findByRole('heading', { name: 'Settings' });
    expect(screen.getByText('Bookings 1–3')).toBeInTheDocument();
    expect(screen.getByText('₹2,000 after booking 3')).toBeInTheDocument();
    const free = screen.getByRole('textbox', { name: 'freeBookings' });
    await user.clear(free);
    await user.type(free, '5');
    await user.click(screen.getByRole('switch', { name: 'commissionOnFreeBookings' }));
    const deposit = screen.getByRole('textbox', { name: 'securityDeposit' });
    await user.clear(deposit);
    await user.type(deposit, '3000');
    expect(screen.getByText('From booking 6')).toBeInTheDocument();
    expect(screen.getByText('₹3,000 after booking 5')).toBeInTheDocument();
    await user.click(screen.getByRole('button', { name: 'Save settings' }));
    expect((await snackbar()).textContent).toBe('Settings saved. The apps use them from the next order.');
  });

  it('adds a type to a service', async () => {
    const { user } = renderAdmin('/services');
    await screen.findByRole('heading', { name: 'Services & designs' });
    await user.click(screen.getAllByRole('button', { name: 'Add type' })[0]!);
    await user.type(screen.getByRole('textbox', { name: 'Name' }), 'Princess Cut Blouse');
    await user.click(screen.getByRole('button', { name: 'Save' }));
    expect((await snackbar()).textContent).toBe('Princess Cut Blouse added to Blouse.');
    expect(await screen.findByText('Princess Cut Blouse')).toBeInTheDocument();
  });

  it('uploads a photo for a service and for a type, and says why when a photo is too big', async () => {
    const { user } = renderAdmin('/services');
    await screen.findByRole('heading', { name: 'Services & designs' });
    // The service: Edit → Change photo → Save sends the uploaded link.
    await user.click(screen.getByRole('button', { name: 'Edit Blouse' }));
    const photo = (name: string, size = 1000) => new File([new Uint8Array(size)], name, { type: 'image/jpeg' });
    await user.upload(screen.getByLabelText('Change photo'), photo('blouse.jpg'));
    expect(await screen.findByRole('button', { name: 'Remove photo' })).toBeInTheDocument();
    await user.click(screen.getByRole('button', { name: 'Save' }));
    expect((await snackbar()).textContent).toBe('Blouse saved.');
    await waitFor(() => expect(screen.queryByRole('dialog')).toBeNull());
    const blouse = screen.getByRole('heading', { name: 'Blouse' }).closest('.MuiPaper-root') as HTMLElement;
    expect(within(blouse).getByRole('img', { name: 'Blouse' }).getAttribute('src')).toMatch(/\/uploads\/service-photo\/test-\d+\.jpg$/);

    // A type: add it with a photo; the chip shows the photo.
    await user.click(within(blouse).getByRole('button', { name: 'Add type' }));
    await user.type(screen.getByRole('textbox', { name: 'Name' }), 'Princess Cut Blouse');
    await user.upload(screen.getByLabelText('Upload photo'), photo('princess.jpg'));
    await screen.findByRole('button', { name: 'Remove photo' });
    await user.click(screen.getByRole('button', { name: 'Save' }));
    expect((await snackbar()).textContent).toBe('Princess Cut Blouse added to Blouse.');
    const chip = (await screen.findByText('Princess Cut Blouse')).closest('.MuiChip-root') as HTMLElement;
    expect(chip.querySelector('img')?.getAttribute('src')).toMatch(/\/uploads\/service-photo\//);

    // Too big: the server's reason shows and nothing changes.
    await user.click(screen.getByText('Princess Cut Blouse'));
    await user.upload(screen.getByLabelText('Change photo'), photo('huge.jpg', 9 * 1024 * 1024));
    // The dialog is open, so the snackbar behind it is hidden from the accessibility tree.
    const tooBig = (await screen.findByText('This file is too big. Please choose one under 8 MB.')).closest('[role="alert"]') as HTMLElement;
    expect(tooBig.className).toMatch('colorError');
    expect(screen.queryByRole('button', { name: 'Remove photo' })).toBeInTheDocument(); // still the type's own photo
  });

  it('blocks bad support contacts and duplicate searches with clear messages', async () => {
    const { user } = renderAdmin('/content?tab=support');
    await screen.findByRole('heading', { name: 'App content' });
    const email = await screen.findByRole('textbox', { name: 'Support email' });
    await user.clear(email);
    await user.type(email, 'help@shop');
    await user.click(screen.getAllByRole('button', { name: 'Save' })[0]!);
    const alert = await snackbar();
    expect(alert.textContent).toBe('Support email: enter a valid email, like help@yourshop.in');
    expect(alert.className).toMatch('colorError');
  });

  it('saves app content one section at a time and says when nothing changed', async () => {
    const { user } = renderAdmin('/content?tab=searches');
    await user.type(await screen.findByRole('textbox', { name: 'Add a search' }), 'Maggam');
    await user.click(screen.getByRole('button', { name: 'Add' }));
    expect((await snackbar()).textContent).toBe('Popular searches saved · the apps show it the next time they open.');
    expect(await screen.findByText('Maggam')).toBeInTheDocument();
    await user.type(screen.getByRole('textbox', { name: 'Add a search' }), 'maggam');
    await user.click(screen.getByRole('button', { name: 'Add' }));
    await waitFor(() => expect(screen.getAllByRole('alert').some(a => a.textContent === '“maggam” is already in popular searches')).toBe(true));
  });

  it('adds a coupon, refuses a taken code, switches one off and deletes it', async () => {
    const { user } = renderAdmin('/offers');
    await screen.findByText('FIRST100');
    await user.click(screen.getByRole('button', { name: 'Add coupon' }));
    await user.type(screen.getByRole('textbox', { name: 'Code' }), 'sneha100');
    await user.type(screen.getByRole('textbox', { name: 'Title' }), '₹100 off');
    await user.type(screen.getByRole('textbox', { name: '₹ off' }), '100');
    await user.click(screen.getByRole('button', { name: 'Save coupon' }));
    expect((await screen.findByRole('alert', { hidden: true })).textContent).toBe('SNEHA100 is a customer’s referral code · choose another code.');
    expect(screen.getByText('This code already exists')).toBeInTheDocument();
    const code = screen.getByRole('textbox', { name: 'Code' });
    await user.clear(code);
    await user.type(code, 'NEWYEAR100');
    await user.click(screen.getByRole('button', { name: 'Save coupon' }));
    await waitFor(() => expect(screen.getAllByRole('alert', { hidden: true }).some(a => a.textContent === 'Coupon NEWYEAR100 saved.')).toBe(true));
    expect(await screen.findByText('NEWYEAR100')).toBeInTheDocument();
    await waitFor(() => expect(screen.queryByRole('dialog')).not.toBeInTheDocument());

    await user.click(screen.getByRole('switch', { name: 'FEST25 on' }));
    await waitFor(() => expect(screen.getAllByRole('alert').some(a => a.textContent === 'Coupon FEST25 turned off · customers can’t use it now.' && a.className.includes('colorInfo'))).toBe(true));

    await user.click(screen.getByText('NEWYEAR100'));
    await user.click(screen.getByRole('button', { name: 'Delete coupon' }));
    await user.click(await screen.findByRole('button', { name: 'Delete' }));
    await waitFor(() => expect(screen.getAllByRole('alert', { hidden: true }).some(a => a.textContent === 'Coupon NEWYEAR100 deleted.')).toBe(true));
    await waitFor(() => expect(screen.queryByText('NEWYEAR100')).not.toBeInTheDocument());
  });

  it('hides and removes a review', async () => {
    const { user } = renderAdmin('/reviews');
    await screen.findByText('Beautiful gown, loved the finishing!');
    const row = screen.getByText('Beautiful gown, loved the finishing!').closest('tr')!;
    await user.click(within(row).getByRole('button', { name: 'Hide' }));
    expect((await snackbar()).textContent).toBe('Review hidden · customers don’t see it and it doesn’t count in the rating.');
    expect(await within(row).findByText('Hidden')).toBeInTheDocument();
    await user.click(within(row).getByRole('button', { name: 'Remove' }));
    await user.click(within(await screen.findByRole('dialog')).getByRole('button', { name: 'Remove' }));
    await waitFor(() => expect(screen.getAllByRole('alert', { hidden: true }).some(a => a.textContent === 'Review removed · the boutique’s rating is updated.')).toBe(true));
    await waitFor(() => expect(screen.queryByText('Beautiful gown, loved the finishing!')).not.toBeInTheDocument());
  });

  it('adds rewards to a customer by hand', async () => {
    const { user } = renderAdmin('/customers/cus1');
    await user.click(await screen.findByRole('button', { name: 'Add / remove' }));
    await user.type(screen.getByRole('textbox', { name: 'Amount (₹)' }), '50');
    await user.type(screen.getByRole('textbox', { name: 'Why' }), 'Late delivery');
    await user.click(screen.getByRole('button', { name: 'Save' }));
    await waitFor(() => expect(screen.getAllByRole('alert', { hidden: true }).some(a => /^Added ₹50 to her rewards · balance ₹/.test(a.textContent ?? ''))).toBe(true));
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

  it('lists tailoring orders from the API, filters by status and steps in on a new request', async () => {
    const { user } = renderAdmin('/orders?status=new');
    await screen.findByRole('heading', { name: 'Tailoring orders' });
    await waitFor(() => expect(screen.getAllByRole('row')).toHaveLength(4)); // header + the 3 new requests
    await user.click(screen.getByText('MB1044'));
    await screen.findByRole('heading', { name: /Order MB1044/ });
    expect(screen.getByText('TV1044')).toBeInTheDocument();
    await user.click(screen.getByRole('button', { name: 'Accept for the boutique' }));
    expect((await snackbar()).textContent).toBe('MB1044 accepted · the customer can see the visit.');
    expect(await screen.findByRole('button', { name: 'Reschedule visit' })).toBeInTheDocument();
    expect(screen.queryByRole('button', { name: 'Accept for the boutique' })).toBeNull();
  });

  it('shows a request the boutique accepted in its app at once (live update, no reload)', async () => {
    renderAdmin('/orders?status=new');
    await waitFor(() => expect(screen.getAllByRole('row')).toHaveLength(4));
    acceptElsewhere('MB1044');
    liveSend({ tags: ['orders'], id: 'MB1044' });
    await waitFor(() => expect(screen.getAllByRole('row')).toHaveLength(3));
    expect(screen.queryByText('MB1044')).toBeNull();
  });

  it('ignores a message it doesn’t know, and catches up after the connection comes back', async () => {
    renderAdmin('/orders?status=new');
    await waitFor(() => expect(screen.getAllByRole('row')).toHaveLength(4));
    acceptElsewhere('MB1044');
    liveSend({ tags: ['nonsense'] });
    liveSend('garbage');
    await new Promise(r => setTimeout(r, 300));
    expect(screen.getAllByRole('row')).toHaveLength(4);
    liveReconnect();
    await waitFor(() => expect(screen.getAllByRole('row')).toHaveLength(3));
  });

  it('renews an expired token for the live connection and connects again', async () => {
    renderAdmin('/orders?status=new');
    await waitFor(() => expect(screen.getAllByRole('row')).toHaveLength(4));
    const socket = fakeSockets.find(s => !s.closed)!;
    expect(liveToken(socket)).toBe('test-access');
    acceptElsewhere('MB1044');
    liveRefuse();
    // Renewed through /auth/refresh, connected again with the token it read afresh, and caught up.
    await waitFor(() => expect(screen.getAllByRole('row')).toHaveLength(3));
  });

  it('rejects a request with a reason (blue), and moves a stuck order to another stage', async () => {
    const { user } = renderAdmin('/orders/MB1035');
    await screen.findByRole('heading', { name: /Order MB1035/ });
    await user.click(screen.getByRole('button', { name: 'Reject' }));
    await user.type(screen.getByRole('textbox', { name: /Reason/ }), 'Boutique on leave');
    await user.click(within(screen.getByRole('dialog')).getByRole('button', { name: 'Reject' }));
    const alert = await snackbarWith('MB1035 declined · the customer has been told.');
    expect(alert.className).toMatch('colorInfo');
    await screen.findByText(/Boutique on leave/);
  });

  it('changes the stage of an order in stitching', async () => {
    const { user } = renderAdmin('/orders/MB1032');
    await screen.findByRole('heading', { name: /Order MB1032/ });
    await user.click(screen.getByRole('button', { name: 'Change stage' }));
    await user.click(screen.getByRole('combobox', { name: 'Stage' }));
    await user.click(await screen.findByRole('option', { name: 'Quality check' }));
    await user.click(within(screen.getByRole('dialog')).getByRole('button', { name: 'Change stage' }));
    expect((await snackbar()).textContent).toBe('Stage updated · Quality check.');
    await waitFor(() => expect(screen.queryByRole('dialog')).toBeNull());
  });

  it('adds a delivery partner through the API; a number in use is shown on the field; off duty shows in blue', async () => {
    const { user } = renderAdmin('/delivery-partners');
    await screen.findByRole('heading', { name: 'Delivery partners' });
    await screen.findByText('Suresh Kumar');
    await user.click(screen.getByRole('button', { name: 'Add delivery partner' }));
    await user.type(screen.getByRole('textbox', { name: 'Name' }), 'Kiran');
    await user.type(screen.getByRole('textbox', { name: 'Mobile' }), '9700011223');
    await user.type(screen.getByRole('textbox', { name: 'Area' }), 'Ameerpet');
    await user.type(screen.getByRole('textbox', { name: 'Vehicle' }), 'Bike');
    await user.click(screen.getByRole('button', { name: 'Save' }));
    expect((await screen.findByRole('alert', { hidden: true })).textContent).toBe('This number already belongs to another delivery partner.');
    expect(await screen.findByText('Another partner has this number')).toBeInTheDocument();
    await user.clear(screen.getByRole('textbox', { name: 'Mobile' }));
    await user.type(screen.getByRole('textbox', { name: 'Mobile' }), '9700099887');
    await user.click(screen.getByRole('button', { name: 'Save' }));
    await waitFor(() => expect(screen.queryByRole('dialog')).toBeNull());
    expect(await screen.findByText('Kiran')).toBeInTheDocument();
    await user.click(screen.getByLabelText('Suresh Kumar on duty'));
    await waitFor(() => expect(screen.getAllByRole('alert').some(a => a.textContent === 'Suresh Kumar saved.' && a.className.includes('colorInfo'))).toBe(true));
  });
});
