/**
 * Renders every partner-app screen on four device sizes and checks the
 * responsive layout decisions (grid columns / centred content column).
 */
import { screen } from '@testing-library/react-native';
import { StyleSheet } from 'react-native';
import type { TestInstance } from 'test-renderer';
import { DEVICES, setDevice, type DeviceName } from './helpers/device';
import { renderApp, stackState, tabState } from './helpers/renderApp';

jest.useFakeTimers();

type Case = { name: string; state?: Parameters<typeof renderApp>[0]; expectText: RegExp };

const CASES: Case[] = [
  { name: 'Splash', expectText: /Register your boutique/ },
  { name: 'Login', state: stackState('Login'), expectText: /Enter your mobile number/ },
  { name: 'VerifyOtp', state: stackState('VerifyOtp', { phone: '9876543210' }), expectText: /Enter 4-digit OTP/ },
  { name: 'Onboarding', state: stackState('Onboarding'), expectText: /Set up your boutique/ },
  { name: 'KycDocuments', state: stackState('KycDocuments'), expectText: /Aadhaar card \(front\)/ },
  { name: 'PricesBank', state: stackState('PricesBank'), expectText: /Submit for Approval/ },
  { name: 'Approved', state: stackState('Approved'), expectText: /You’re live/ },
  { name: 'Home', state: tabState('Home'), expectText: /Today’s schedule/ },
  { name: 'Work board', state: tabState('Work'), expectText: /Work board/ },
  { name: 'Orders', state: tabState('Orders'), expectText: /^Active \(\d+\)$/ },
  { name: 'Money', state: tabState('Money'), expectText: /Wallet balance/ },
  { name: 'Store', state: tabState('Store'), expectText: /Partner support/ },
  { name: 'IncomingOrder', state: stackState('IncomingOrder', { orderId: 'MB1024' }), expectText: /Accept order/ },
  { name: 'OrderDetails (request)', state: stackState('OrderDetails', { orderId: 'MB1024' }), expectText: /View request/ },
  { name: 'OrderDetails (awaiting payment)', state: stackState('OrderDetails', { orderId: 'MB1033' }), expectText: /Waiting for Sneha to pay/ },
  { name: 'OrderDetails (stitching)', state: stackState('OrderDetails', { orderId: 'MB1032' }), expectText: /Update Stage/ },
  { name: 'VerifyVisitCode', state: stackState('VerifyVisitCode', { orderId: 'MB1024' }), expectText: /Verify & Collect Fabric/ },
  { name: 'CollectFabric', state: stackState('CollectFabric', { orderId: 'MB1024', code: 'TV1024' }), expectText: /Submit & Request Advance/ },
  { name: 'UpdateStage', state: stackState('UpdateStage', { orderId: 'MB1032' }), expectText: /Save stage/ },
  { name: 'DeliveryHandover', state: stackState('DeliveryHandover', { orderId: 'MB1028' }), expectText: /Request Customer Confirmation/ },
  { name: 'OrderDelivered', state: stackState('OrderDelivered', { orderId: 'MB1011' }), expectText: /Order delivered!/ },
  { name: 'PricesBank (manage)', state: stackState('PricesBank', { mode: 'manage' }), expectText: /Save prices/ },
  { name: 'KycDocuments (manage)', state: stackState('KycDocuments', { mode: 'manage' }), expectText: /^Done$/ },
  { name: 'ShopGallery', state: stackState('ShopGallery'), expectText: /Inside the boutique/ },
  { name: 'MyProducts', state: stackState('MyProducts'), expectText: /Pink Embroidered Kurti/ },
  { name: 'MyProducts (orders)', state: stackState('MyProducts', { tab: 'orders' }), expectText: /#SO2036/ },
  { name: 'ProductForm (add)', state: stackState('ProductForm'), expectText: /Publish product/ },
  { name: 'ProductForm (edit)', state: stackState('ProductForm', { productId: 'pink-embroidered-kurti' }), expectText: /Delete product/ },
  { name: 'ProductOrder', state: stackState('ProductOrder', { orderId: 'SO2036' }), expectText: /Request pickup/ },
  { name: 'ProductOrder (unknown)', state: stackState('ProductOrder', { orderId: 'SO1' }), expectText: /Order not found/ },
  { name: 'Reviews', state: stackState('Reviews'), expectText: /Beautiful gown/ },
];

const DEVICE_NAMES = Object.keys(DEVICES) as DeviceName[];

/** All rendered host nodes whose flattened style matches `pred`. */
function findByStyle(pred: (style: Record<string, unknown>) => boolean): TestInstance[] {
  return screen.container.queryAll(
    node => !!node.props.style && pred((StyleSheet.flatten(node.props.style) ?? {}) as Record<string, unknown>),
  );
}

const percentWidths = () =>
  findByStyle(s => typeof s.width === 'string' && String(s.width).endsWith('%')).map(n => StyleSheet.flatten(n.props.style).width);

describe.each(DEVICE_NAMES)('on %s', device => {
  beforeEach(() => setDevice(device));

  it.each(CASES)('renders $name', async ({ state, expectText }) => {
    const view = await renderApp(state);
    expect(screen.getAllByText(expectText).length).toBeGreaterThan(0);
    await view.unmount();
  });
});

describe('responsive layout rules', () => {
  it.each([
    ['phone', '25%'],
    ['tablet', '12.5%'],
  ] as const)('Home "Manage" grid on %s uses %s cells', async (device, width) => {
    setDevice(device);
    const view = await renderApp(tabState('Home'));
    expect(percentWidths()).toContain(width);
    await view.unmount();
  });

  it('centres content in a readable column on tablets only', async () => {
    setDevice('tablet');
    let view = await renderApp(stackState('Onboarding'));
    expect(findByStyle(s => typeof s.maxWidth === 'number').length).toBeGreaterThan(0);
    await view.unmount();

    setDevice('phone');
    view = await renderApp(stackState('Onboarding'));
    expect(findByStyle(s => typeof s.maxWidth === 'number').length).toBe(0);
    await view.unmount();
  });
});
