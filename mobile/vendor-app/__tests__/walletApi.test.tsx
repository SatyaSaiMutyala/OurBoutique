/**
 * Phase 6: the partner's wallet comes from the API — the balance, earnings by month, the history
 * (15 a page), Withdraw with the admin's weekly limit, and the bank account withdrawals go to.
 */
import { fireEvent, screen } from '@testing-library/react-native';
import { setDevice } from './helpers/device';
import { fakeApi, fakeWallet, creditFakeWallet, partnerOf } from './helpers/fakeApi';
import { pullToRefresh, renderApp, settle, stackState, tabState } from './helpers/renderApp';

jest.useFakeTimers();
jest.setTimeout(30000);

async function tap(matcher: string | RegExp) {
  const byLabel = screen.queryAllByLabelText(matcher);
  const nodes = byLabel.length ? byLabel : screen.getAllByText(matcher);
  await fireEvent.press(nodes[nodes.length - 1]);
  await settle();
}
const seen = (matcher: string | RegExp) => expect(screen.getAllByText(matcher).length).toBeGreaterThan(0);
const unseen = (matcher: string | RegExp) => expect(screen.queryAllByText(matcher)).toHaveLength(0);
const type = (label: string, text: string) => fireEvent.changeText(screen.getByLabelText(label), text);
const sriVani = () => partnerOf('9876543210')!.boutique!;

beforeEach(() => setDevice('phone'));

it('shows the server’s wallet: balance, this month, and the history 15 at a time', async () => {
  sriVani().walletBalance = 8100;
  fakeWallet.months[5] = { month: '2026-12', earnings: 9100, commission: 1606, orders: 6 };
  for (let i = 0; i < 14; i++) fakeWallet.entries.push({ id: `we-old-${i}`, kind: 'adjustment', amount: 10, balanceAfter: 10, order: null, withdrawal: null, note: `Old ${i}`, createdAt: '2026-10-01T05:00:00.000Z' });
  const view = await renderApp(tabState('Money'));
  seen('₹8,100');
  seen('Dec earnings');
  seen('₹9,100');
  seen('₹1,606');
  seen('#MB1014 · Anitha R');
  seen(/· WD1001 · Paid$/);
  seen(/· Gown · ₹1,140 cash collected$/);
  unseen(/· Old 13$/); // 18 rows: only 15 on the first page
  expect(fakeApi.calls.filter(c => c === 'GET /partner/wallet/entries')).toHaveLength(1);
  await tap('Show more');
  seen(/· Old 13$/);
  expect(screen.queryAllByText('Show more')).toHaveLength(0);
  await view.unmount();
});

it('no bank account yet: Withdraw opens the bank form; once saved, the withdrawal goes through', async () => {
  sriVani().bank = null;
  const view = await renderApp(tabState('Money'));
  seen('Add your bank account to withdraw');
  await tap('Withdraw');
  seen('Add your bank account first · we pay withdrawals only to your own account.');
  seen('Your withdrawals are paid here');

  await type('Bank name', 'ICICI Bank');
  await type('Account number', '0023 0156 7812');
  await type('Account number again', '002301567811');
  await type('IFSC', 'icic0000023');
  await tap('Save bank account');
  seen('The account numbers don’t match.');
  expect(sriVani().bank).toBeNull();
  await type('Account number again', '002301567812');
  await tap('Save bank account');
  seen('Bank account saved · your withdrawals go here.');
  expect(sriVani().bank).toEqual({ holder: 'Lakshmi Devi', name: 'ICICI Bank', account: '002301567812', ifsc: 'ICIC0000023' });

  seen('1 time left this week · to ICICI ··7812'); // back on Money
  await tap('Withdraw');
  seen('Withdrawal of ₹12,400 requested · reaches ICICI ··7812 in 1–2 working days.');
  expect(sriVani().walletBalance).toBe(0);
  await view.unmount();
});

it('the admin’s weekly limit: no request is sent once it is used', async () => {
  fakeWallet.withdrawalsThisWeek = 2;
  const view = await renderApp(tabState('Money'));
  seen('Weekly limit used · next from Mon, 28 Dec');
  await tap('Withdraw');
  seen('You can withdraw 2 times a week · next from Mon, 28 Dec.');
  expect(fakeApi.calls).not.toContain('POST /partner/wallet/withdraw');
  await view.unmount();
});

it('a delivery the customer confirmed shows in the wallet after pull-to-refresh (no polling)', async () => {
  const view = await renderApp(tabState('Money'));
  seen('₹12,400');
  creditFakeWallet('9876543210', 1360, { id: 'MB1030', title: 'Blouse', customer: 'Kavya M', orderValue: 1600, commission: 240, cashKept: 0 });
  await pullToRefresh();
  await settle();
  seen('₹13,760');
  seen('#MB1030 · Kavya M');
  await view.unmount();
});

it('Pricing details shows the linked bank and opens the bank form to change it', async () => {
  const view = await renderApp(stackState('PricesBank', { mode: 'manage' }));
  seen('HDFC Bank');
  seen('Account ending 4417 · HDFC0001234');
  await tap('HDFC Bank, Account ending 4417 · HDFC0001234, linked');
  seen('Bank account');
  expect(screen.getByLabelText('IFSC').props.value).toBe('HDFC0001234');
  await view.unmount();
});
