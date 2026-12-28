/**
 * Offers, rewards and app content (Phase 9): scratch cards and the rewards balance from the API, the
 * Rewards line on a booking, friends' referral codes, and the admin's content (support, searches).
 */
import { APP_SETTINGS, COUPONS, DEFAULT_CONTENT, DEFAULT_SERVICES, applyAppConfig, quoteOrder, type AppConfig } from '../src/contract';
import { formatINR } from '../src/utils/format';
import { fakeApi } from './helpers/fakeApi';
import { fakeOrders, moveRewards, rewardsOf } from './helpers/fakeOrders';
import { setDevice } from './helpers/device';
import { renderApp, settle, stackState } from './helpers/renderApp';
import { seen, tap, type } from './helpers/ui';

jest.useFakeTimers();

const copy = <T,>(v: T) => JSON.parse(JSON.stringify(v));
const defaults = (): AppConfig => ({ settings: copy(APP_SETTINGS), services: copy(DEFAULT_SERVICES), coupons: copy(COUPONS), content: copy(DEFAULT_CONTENT) });
const testConfig = () => (globalThis as unknown as { __testConfig: AppConfig }).__testConfig;

/** The default cart: Blouse × 2 at Sri Vani (₹1,400) + ₹100 home visit. */
const CART = { stitching: 1400, itemsLabel: 'Blouse × 2' };

beforeEach(() => setDevice('phone'));
afterEach(() => {
  (globalThis as unknown as { __testConfig: AppConfig }).__testConfig = defaults();
  applyAppConfig(defaults());
});

it('Rewards: her cards from the server; scratching one says what she won and adds it to the total', async () => {
  rewardsOf('cus-priya').cards.unshift({ id: 'sc-MB1024', orderId: 'MB1024', amount: 0, scratched: false, createdAt: '2026-12-20T10:00:00.000Z' });
  const view = await renderApp(stackState('Rewards'));
  seen('Scratch cards');
  seen(formatINR(125)); // Total won: ₹100 + ₹25
  seen('PRIYA100');
  await tap('Tap to scratch, from order #MB1024');
  await settle(); // the scratched card lands in the cache after the reply
  seen('You won ₹75 · it comes off your next booking.');
  seen(formatINR(200));
  seen('₹75 comes off your next booking.');
  expect(fakeApi.calls).toContain('POST /me/rewards/cards/sc-MB1024/scratch');
  await view.unmount();
});

it('booking: her rewards come off as a Rewards line, and the order keeps them', async () => {
  moveRewards('cus-priya', 'adjustment', 120, null);
  const q = quoteOrder({ ...CART, rewards: 120 });
  const view = await renderApp(stackState('ReviewBooking'));
  seen('Rewards');
  seen(`-${formatINR(120)}`);
  seen(formatINR(q.customerTotal)); // ₹1,380
  await tap('Confirm booking');
  seen('Booking request sent');
  const order = fakeOrders.byCustomer.get('cus-priya')!.find(o => o.id === 'MB1045')!;
  expect(order.bill.rewards).toBe(120);
  expect(rewardsOf('cus-priya').balance).toBe(0);
  await view.unmount();
});

it('referral codes: her own is refused, a friend’s works only on her first booking', async () => {
  const view = await renderApp(stackState('ReviewBooking'));
  await type('Coupon code', 'priya100');
  await tap('Apply');
  seen('That’s your own referral code · share it with friends instead.');
  await type('Coupon code', 'sneha100');
  await tap('Apply');
  seen('A friend’s referral code works only on your first booking.');
  await view.unmount();

  fakeOrders.byCustomer.set('cus-priya', []);
  const first = await renderApp(stackState('ReviewBooking'));
  await type('Coupon code', 'sneha100');
  await tap('Apply');
  seen(/^SNEHA100 applied/);
  seen(formatINR(quoteOrder({ ...CART, couponDiscount: 100 }).customerTotal));
  await first.unmount();
});

it('app content: Help shows the admin’s support line and FAQs; Search shows her popular searches', async () => {
  const config = testConfig();
  config.content!.support.phone = '+91 40 1111 2222';
  config.content!.faqs = [{ id: 'f1', app: 'customer', q: 'Can I bring my own lining?', a: 'Yes, hand it over at the visit.' }];
  config.content!.popularSearches = ['Pattu blouse'];
  const view = await renderApp(stackState('Help'));
  seen('+91 40 1111 2222');
  seen('Can I bring my own lining?');
  await view.unmount();
  const search = await renderApp(stackState('Search'));
  seen('Pattu blouse');
  await search.unmount();
});
