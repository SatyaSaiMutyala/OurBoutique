/**
 * Client-demo navigation audit: every tap lands on a sensible screen.
 *  - the full order lifecycle, one work stage at a time: request → accepted → visit code →
 *    measurements & fabric → awaiting payment → (customer pays) → cutting → stitching →
 *    quality check → ready → out for delivery → delivered → Orders, Reviews (the customer's steps
 *    are made in the fake API, as her app would; the partner pulls to refresh to see them)
 *  - an existing partner logs in straight to Home (no onboarding again)
 *  - Home shortcuts, Work board rows, Money transactions and the Store menu
 */
import { fireEvent, screen } from '@testing-library/react-native';
import { setDevice } from './helpers/device';
import { customerStep } from './helpers/fakeOrders';
import { pullToRefresh, renderApp, settle, tabState } from './helpers/renderApp';
import { MEASUREMENT_FIELDS } from '../src/contract';

jest.useFakeTimers();

const launchImageLibrary = jest.mocked(jest.requireMock('react-native-image-picker').launchImageLibrary);

/** Presses the last (top-most screen) element matching an accessibility label or text. */
async function tap(matcher: string | RegExp) {
  const byLabel = screen.queryAllByLabelText(matcher);
  const nodes = byLabel.length ? byLabel : screen.getAllByText(matcher);
  await fireEvent.press(nodes[nodes.length - 1]);
  await settle();
}

const seen = (matcher: string | RegExp) => expect(screen.getAllByText(matcher).length).toBeGreaterThan(0);
const count = (matcher: string | RegExp) => screen.queryAllByText(matcher).length;

async function fillMeasurements(person: string, values: string[]) {
  for (const [i, field] of MEASUREMENT_FIELDS.entries()) {
    await fireEvent.changeText(screen.getByLabelText(`${person} ${field} in inches`), values[i]);
  }
  await settle(100);
}

/** Moves the open order to a work stage from Order details → Update stage → back. */
async function saveStage(row: RegExp, status: RegExp) {
  await tap('Update Stage');
  await tap(row);
  // Only "Ready for delivery" changes the button; other stages just save.
  expect(screen.getAllByText('Save stage').length).toBeGreaterThan(0);
  await tap('Save stage');
  seen('Stage updated · Priya notified');
  seen(status);
}

const isSelected = (label: RegExp) => !!screen.getByLabelText(label).props.accessibilityState?.selected;

beforeEach(() => setDevice('phone'));

describe('order lifecycle, stage by stage', () => {
  it('walks MB1024 from request to delivered and shows it everywhere afterwards', async () => {
    const view = await renderApp(tabState('Home'));

    // Request → accept
    await tap(/^New request from Priya Sharma/);
    await tap('Accept order');
    seen(/^Accepted · home visit today 4:00 PM/);

    // Home visit: visit code → measurements for both people → payment request
    await tap('Start Home Visit');
    for (const d of ['1', '0', '2', '4']) await tap(d);
    await tap('Verify & Collect Fabric');
    await fillMeasurements('Priya', ['36', '30', '38', '14', '10', '16', '14', '6']);
    await fillMeasurements('Amma', ['38', '32', '40', '15', '11', '17', '15', '7']);
    await tap('Submit & Request Advance');
    seen('Advance request of ₹600 sent to Priya');
    seen('Waiting for the advance');
    await tap('Remind Priya');
    seen('Payment reminder sent to Priya');
    // Back on the SAME order screen (no second copy stacked on top): one "back" reaches Home.
    await tap('Back');
    seen('Today’s schedule');
    // Orders → Active reopens it.
    await tap('Orders');
    await tap(/^Active \(\d+\)$/);
    await tap('Order MB1024, Priya Sharma');
    seen(/^#MB1024$/);

    // Customer pays in her app → the partner pulls to refresh → the order screen switches to "Update Stage"
    customerStep('MB1024', { type: 'customerPay' }, { advancePayment: { paidAt: new Date().toISOString(), method: 'PhonePe UPI' } });
    await pullToRefresh();
    expect(count('Update Stage')).toBe(1);
    seen('Fabric collected');
    seen(/^Advance ₹600 paid( · .+)?$/);
    seen('Balance at delivery');

    // Work stages, one at a time
    await saveStage(/^Cutting, /, /^Cutting · due/);
    await saveStage(/^Stitching, /, /^Stitching · due/);
    await saveStage(/^Quality check & finishing, /, /^Quality check · due/);

    // Ready → handover (the ₹900 balance online, in her app) → customer pays & confirms
    await tap('Update Stage');
    await tap(/^Ready for delivery, /);
    await tap('Mark Ready for Delivery');
    seen('Delivery handover');
    seen('40% advance ₹600 paid in app ✓');
    await tap(/ironed/);
    await tap('Leftover fabric packed');
    await tap('Invoice printed');
    await tap('Request Customer Confirmation');
    seen('Waiting for Priya to pay ₹900 & confirm…');
    const at = new Date().toISOString();
    customerStep('MB1024', { type: 'customerConfirmDelivery' }, { deliveredAt: at, balancePayment: { method: 'online', paidAt: at }, rating: 5, review: 'Excellent stitching, perfect fitting!' });
    await pullToRefresh();
    await settle();
    seen('Order delivered!');
    seen('+₹1,500'); // a free booking paid online: the whole order value goes to the wallet
    await tap('Back to Home');

    // Orders → Completed lists it; Reviews shows Priya's rating
    await tap('Orders');
    await tap(/^Completed \(\d+\)$/);
    expect(screen.getByLabelText('Order MB1024, Priya Sharma')).toBeTruthy();
    await tap('Home');
    await tap('Reviews');
    seen('“Excellent stitching, perfect fitting!”');
    await view.unmount();
  });
});

describe('sign-in', () => {
  it('an existing partner logs in straight to Home', async () => {
    const view = await renderApp();
    await tap('Already a partner? Login');
    seen('Partner login');
    await tap('Continue');
    for (const d of '1234') await tap(d);
    await tap('Verify');
    seen('Welcome back! You’re logged in');
    seen('Today’s schedule');
    expect(count('Set up your boutique')).toBe(0);
    await view.unmount();
  });

  it('a wrong code shows the server’s message and keeps the partner on the screen', async () => {
    const view = await renderApp();
    await tap('Already a partner? Login');
    await tap('Continue');
    for (const d of '9999') await tap(d);
    await tap('Verify');
    seen('That code isn’t right. 2 tries left.');
    seen('Verify number');
    await view.unmount();
  });
});

describe('navigation from lists and shortcuts', () => {
  it('Home shortcuts open the matching screen / Orders segment', async () => {
    const view = await renderApp(tabState('Home'));
    await tap('Today’s visits');
    expect(isSelected(/^Active \(\d+\)$/)).toBe(true);
    await tap('Home');
    await tap('New orders');
    expect(isSelected(/^New \(2\)$/)).toBe(true);
    await tap('Home');
    await tap('Prices');
    seen('Save prices');
    expect(count('Submit for Approval')).toBe(0);
    await tap('Back');
    await tap('Reviews');
    seen('“Beautiful gown, loved the finishing!”');
    await tap(/^Sneha R. rated 5 out of 5, open order MB1011/);
    seen('View summary');
    await view.unmount();
  });

  it('Work board counts match and every row opens the right step', async () => {
    const view = await renderApp(tabState('Work'));
    seen('6 active orders · 2 due today');
    expect(screen.getByLabelText('All 6')).toBeTruthy();
    await tap('Due today 2');
    expect(screen.queryByLabelText('Order MB1033, Sneha Reddy')).toBeNull();
    await tap('All 6');

    await tap('Order MB1033, Sneha Reddy'); // awaiting payment → order details
    seen('Remind Sneha');
    await tap('Back');
    await tap('Order MB1032, Sneha Reddy'); // stitching → update stage
    seen('Save stage');
    await tap('Back');
    await tap('Order MB1028, Kamala Rao'); // ready → handover
    seen('Request Customer Confirmation');
    await view.unmount();
  });

  it('Store menu: prices, gallery, KYC and logout', async () => {
    const view = await renderApp(tabState('Store'));
    seen('9 items · 10 design charges');

    await tap('Services & prices');
    seen('Customers see these prices');
    await tap('Toggle Gown');
    await tap('Save prices');
    seen('Prices saved · customers see them now');
    seen('8 items · 10 design charges');

    await tap('Shop gallery');
    seen('2 photos · visible to customers'); // Sri Vani's gallery on the server
    launchImageLibrary.mockResolvedValueOnce({ assets: [{ uri: 'file:///trial-room.jpg' }] });
    await tap('Add photos');
    seen('Photo added to your gallery');
    seen('3 photos · visible to customers');
    await tap('Back');

    await tap('KYC & documents');
    seen('Verified documents · re-upload anytime');
    expect(count('Save & Next')).toBe(0);
    await tap('Done');
    seen(/KYC documents are up to date|Upload continues/);

    await tap('Logout');
    seen('Register your boutique');
    await view.unmount();
  });
});
