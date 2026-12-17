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
  { name: 'Splash', expectText: /Get Started/ },
  { name: 'Login', state: stackState('Login'), expectText: /Enter your mobile number/ },
  { name: 'VerifyOtp', state: stackState('VerifyOtp', { phone: '9876543210' }), expectText: /Enter 4-digit OTP/ },
  { name: 'SetLocation', state: stackState('SetLocation'), expectText: /Confirm Location/ },
  { name: 'Home', state: tabState('Home'), expectText: /Book stitching/ },
  { name: 'Boutiques', state: stackState('Boutiques'), expectText: /Sri Vani Boutique/ },
  { name: 'BoutiqueDetail', state: stackState('BoutiqueDetail', { boutiqueId: 'sri-vani' }), expectText: /Photos/ },
  { name: 'ChooseDesign', state: stackState('ChooseDesign'), expectText: /Reference photo/ },
  { name: 'ReviewBooking', state: stackState('ReviewBooking'), expectText: /Estimated bill/ },
  { name: 'Addresses', state: stackState('Addresses'), expectText: /Saved addresses/ },
  { name: 'EditProfile', state: stackState('EditProfile'), expectText: /Edit profile/ },
  { name: 'PaymentMethods', state: stackState('PaymentMethods'), expectText: /Saved methods/ },
  { name: 'Help', state: stackState('Help'), expectText: /Frequently asked/ },
  { name: 'ScheduleVisit', state: stackState('ScheduleVisit'), expectText: /Next: Review Booking/ },
  { name: 'BookingConfirmed', state: stackState('BookingConfirmed', { orderId: 'MB1031' }), expectText: /Booking confirmed/ },
  { name: 'TrackOrder (visit)', state: stackState('TrackOrder', { orderId: 'MB1031' }), expectText: /Tailor visit/ },
  { name: 'TrackOrder (payment due)', state: stackState('TrackOrder', { orderId: 'MB1039' }), expectText: /Measurements done/ },
  { name: 'TrackOrder (out for delivery)', state: stackState('TrackOrder', { orderId: 'MB1024' }), expectText: /Arriving in/ },
  { name: 'Payment', state: stackState('Payment', { orderId: 'MB1039' }), expectText: /Pay for stitching/ },
  { name: 'ConfirmDelivery', state: stackState('ConfirmDelivery', { orderId: 'MB1024' }), expectText: /Quick check before confirming/ },
  { name: 'TrackOrder (delivered)', state: stackState('TrackOrder', { orderId: 'MB0987' }), expectText: /Free alteration/ },
  { name: 'DeliveredRate', state: stackState('DeliveredRate', { orderId: 'MB0987' }), expectText: /Order delivered/ },
  { name: 'Orders', state: tabState('Orders'), expectText: /My orders/ },
  { name: 'Rewards', state: tabState('Rewards'), expectText: /Scratch cards/ },
  { name: 'Account', state: tabState('Account'), expectText: /Priya Sharma/ },
  { name: 'MyMeasurements', state: stackState('MyMeasurements'), expectText: /Taken by Lakshmi Devi at your home visit/ },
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
    ['smallPhone', '25%'],
    ['phone', '25%'],
    ['tablet', '12.5%'],
    ['largeTablet', '12.5%'],
  ] as const)('Home category grid on %s uses %s columns cells', async (device, width) => {
    setDevice(device);
    const view = await mount(tabState('Home'));
    expect(widthsOf()).toContain(width);
    await view.unmount();
  });

  it.each([
    ['phone', '100%'],
    ['tablet', '50%'],
    ['largeTablet', `${100 / 3}%`],
  ] as const)('Boutique list on %s uses %s cells', async (device, width) => {
    setDevice(device);
    const view = await mount(stackState('Boutiques'));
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
    expect(findByStyle(s => typeof s.maxWidth === 'number').length).toBe(0);
    await view.unmount();
  });
});
