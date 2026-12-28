/**
 * Renders every screen of the user app on four device sizes and checks the
 * responsive layout decisions (columns / centred content column).
 */
import { screen } from '@testing-library/react-native';
import { StyleSheet } from 'react-native';
import type { TestInstance } from 'test-renderer';
import { DEVICES, setDevice, type DeviceName } from './helpers/device';
import { renderApp, stackState, tabState } from './helpers/renderApp';

jest.useFakeTimers();

type Case = { name: string; state?: Parameters<typeof renderApp>[0]; expectText: RegExp };

const CASES: Case[] = [
  // Logged out: the app opens on the splash (logged in it opens on Home).
  { name: 'Splash', state: { routes: [{ name: 'Splash' }] }, expectText: /Get Started/ },
  { name: 'Login', state: stackState('Login'), expectText: /Welcome back/ },
  { name: 'VerifyOtp', state: stackState('VerifyOtp', { phone: '9876543210' }), expectText: /Enter 4-digit OTP/ },
  { name: 'SetLocation', state: stackState('SetLocation'), expectText: /Confirm Location/ },
  { name: 'Home', state: tabState('Home'), expectText: /Customise by Category/ },
  { name: 'Tailoring', state: tabState('Tailoring'), expectText: /Book a Tailor/ },
  { name: 'Shop', state: tabState('Shop'), expectText: /Trending Now/ },
  { name: 'Boutiques', state: tabState('Boutiques'), expectText: /Sri Vani Boutique/ },
  { name: 'Account', state: tabState('Account'), expectText: /Priya Sharma/ },
  { name: 'Search', state: stackState('Search'), expectText: /Popular searches/ },
  { name: 'Saved', state: stackState('Saved'), expectText: /Saved boutiques/ },
  { name: 'ShopCategory', state: stackState('ShopCategory', { categoryId: 'kurtis' }), expectText: /Pink Embroidered Kurti/ },
  { name: 'ShopCategory (all)', state: stackState('ShopCategory', { categoryId: 'all' }), expectText: /Red Bridal Lehenga/ },
  { name: 'Product', state: stackState('Product', { productId: 'pink-embroidered-kurti' }), expectText: /You may also like/ },
  { name: 'Product (unknown)', state: stackState('Product', { productId: 'nope' }), expectText: /no longer available/ },
  { name: 'Cart', state: stackState('Cart'), expectText: /My Bag/ },
  { name: 'Checkout', state: stackState('Checkout'), expectText: /Payment method/ },
  { name: 'ShopOrder', state: stackState('ShopOrder', { orderId: 'SO2038' }), expectText: /Track order/ },
  { name: 'BoutiqueDetail', state: stackState('BoutiqueDetail', { boutiqueId: 'sri-vani' }), expectText: /Photos/ },
  { name: 'ChooseDesign', state: stackState('ChooseDesign'), expectText: /Reference photo/ },
  { name: 'ScheduleVisit', state: stackState('ScheduleVisit'), expectText: /Delivery speed/ },
  { name: 'ReviewBooking', state: stackState('ReviewBooking'), expectText: /Estimated bill/ },
  { name: 'BookingConfirmed', state: stackState('BookingConfirmed', { orderId: 'MB1031' }), expectText: /Booking confirmed/ },
  { name: 'TrackOrder (visit)', state: stackState('TrackOrder', { orderId: 'MB1031' }), expectText: /Tailor visit/ },
  { name: 'TrackOrder (payment due)', state: stackState('TrackOrder', { orderId: 'MB1039' }), expectText: /Measurements done/ },
  { name: 'TrackOrder (out for delivery)', state: stackState('TrackOrder', { orderId: 'MB1024' }), expectText: /Arriving in/ },
  { name: 'TrackOrder (delivered)', state: stackState('TrackOrder', { orderId: 'MB0987' }), expectText: /Free alteration/ },
  { name: 'Payment', state: stackState('Payment', { orderId: 'MB1039' }), expectText: /Pay advance/ },
  { name: 'ConfirmDelivery', state: stackState('ConfirmDelivery', { orderId: 'MB1024' }), expectText: /Quick check before confirming/ },
  { name: 'DeliveredRate', state: stackState('DeliveredRate', { orderId: 'MB0987' }), expectText: /Order delivered/ },
  { name: 'Orders', state: stackState('Orders'), expectText: /My Orders/ },
  { name: 'Orders (shop)', state: stackState('Orders', { tab: 'shop' }), expectText: /dress order/ },
  { name: 'Rewards', state: stackState('Rewards'), expectText: /Scratch cards/ },
  { name: 'MyMeasurements', state: stackState('MyMeasurements'), expectText: /Taken by Lakshmi Devi at your home visit/ },
  { name: 'Addresses', state: stackState('Addresses'), expectText: /Saved addresses/ },
  { name: 'EditProfile', state: stackState('EditProfile'), expectText: /Edit profile/ },
  { name: 'PaymentMethods', state: stackState('PaymentMethods'), expectText: /Saved methods/ },
  { name: 'Help', state: stackState('Help'), expectText: /Frequently asked/ },
];

const DEVICE_NAMES = Object.keys(DEVICES) as DeviceName[];

const mount = (state?: Case['state']) => renderApp(state);

/** All rendered host nodes whose flattened style matches `pred`. */
function findByStyle(pred: (style: Record<string, unknown>) => boolean): TestInstance[] {
  return screen.container.queryAll(
    node => !!node.props.style && pred((StyleSheet.flatten(node.props.style) ?? {}) as Record<string, unknown>),
  );
}

describe.each(DEVICE_NAMES)('on %s', device => {
  beforeEach(() => setDevice(device));

  it.each(CASES)('renders $name', async ({ state, expectText }) => {
    const view = await mount(state);
    expect(screen.getAllByText(expectText).length).toBeGreaterThan(0);
    await view.unmount();
  });
});

describe('responsive layout rules', () => {
  const widthsOf = () => findByStyle(s => typeof s.width === 'string' && String(s.width).endsWith('%')).map(n => StyleSheet.flatten(n.props.style).width);

  it.each([
    ['smallPhone', '50%'],
    ['phone', '50%'],
    ['tablet', '25%'],
    ['largeTablet', '25%'],
  ] as const)('Trending dresses on %s use %s cells', async (device, width) => {
    setDevice(device);
    const view = await mount(tabState('Shop'));
    expect(widthsOf()).toContain(width);
    await view.unmount();
  });

  it.each([
    ['phone', '100%'],
    ['tablet', '50%'],
    ['largeTablet', '50%'],
  ] as const)('Boutique list on %s uses %s cells', async (device, width) => {
    setDevice(device);
    const view = await mount(tabState('Boutiques'));
    expect(widthsOf()).toContain(width);
    await view.unmount();
  });

  it('centres content in a readable column on tablets only', async () => {
    setDevice('tablet');
    let view = await mount(stackState('ScheduleVisit'));
    expect(findByStyle(s => s.maxWidth === 720).length).toBeGreaterThan(0);
    await view.unmount();

    setDevice('phone');
    view = await mount(stackState('ScheduleVisit'));
    expect(findByStyle(s => s.maxWidth === 720).length).toBe(0);
    await view.unmount();
  });
});
