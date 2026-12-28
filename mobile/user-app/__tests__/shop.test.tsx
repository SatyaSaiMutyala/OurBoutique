/**
 * "Shop Now" end to end against the (fake) API: dress → size → bag → checkout → pay → the boutique
 * packs it (seen when she comes back, no polling) → My Orders, cancelling before it's packed,
 * "Buy Now" without touching the bag, and saved dresses.
 */
import { ORDERS_FRESH_MS } from '../src/store/OrdersProvider';
import { setDevice } from './helpers/device';
import { dressStep, fakeDresses } from './helpers/fakeDresses';
import { renderApp, settle, stackState, tabState } from './helpers/renderApp';
import { labelled, seen, tap, unseen } from './helpers/ui';

jest.useFakeTimers();

describe.each(['phone', 'tablet'] as const)('shop on %s', device => {
  beforeEach(() => setDevice(device));

  it('buys a dress from the bag and sees the boutique pack it', async () => {
    const view = await renderApp(tabState('Shop'));
    unseen(/Shop dresses/i);
    await tap(/^Maroon Embroidered Lehenga, /);
    await tap('Add to Bag');
    seen('Please select a size');
    await tap('Size L');
    await tap('Add to Bag');
    seen('Added to bag · Size L');

    await tap('Bag, 3 items');
    seen('My Bag');
    await tap('Increase quantity of Maroon Embroidered Lehenga');
    await tap('Remove Pink Embroidered Kurti from bag');
    seen('Pink Embroidered Kurti removed from bag');
    await tap('Checkout');
    await tap(/^Pay /);
    seen('Payment successful · Order #SO2043 placed');
    labelled('Order placed, done');
    labelled('Packed by boutique, pending');
    // The stock was taken when the payment went through.
    expect(fakeDresses.dresses.find(d => d.id === 'maroon-embroidered-lehenga')!.stock).toBe(2);

    // The boutique packs it; she sees it when she opens another screen a while later.
    dressStep('SO2043', 'packed');
    await settle(ORDERS_FRESH_MS + 1000);
    await tap('My Orders');
    seen(/#SO2038/);
    await tap(/^Order #SO2043, /);
    labelled('Packed by boutique, done');
    unseen('Cancel order');
    await view.unmount();
  });

  it('cancels a dress order before the boutique packs it', async () => {
    const view = await renderApp(stackState('Product', { productId: 'navy-off-shoulder-gown' }));
    await tap('Size S');
    await tap('Buy Now');
    await tap(/^Pay /);
    seen('Payment successful · Order #SO2043 placed');
    await tap('Cancel order');
    await tap('Yes, cancel');
    seen(/^#SO2043 cancelled · ₹[\d,]+ will be refunded\.$/);
    seen('Order cancelled');
    expect(fakeDresses.dresses.find(d => d.id === 'navy-off-shoulder-gown')!.stock).toBe(5); // back to the seed's 5
    await view.unmount();
  });

  it('Buy Now orders only that dress; the bag keeps its items', async () => {
    const view = await renderApp(stackState('Product', { productId: 'navy-off-shoulder-gown' }));
    await tap('Size S');
    await tap('Buy Now');
    await tap(/^Pay .*2,199/);
    seen('Payment successful · Order #SO2043 placed');
    labelled('Bag, 2 items');
    await view.unmount();
  });

  it('a hearted dress is in Saved', async () => {
    const view = await renderApp(stackState('Product', { productId: 'red-bridal-lehenga' }));
    await tap('Save Red Bridal Lehenga');
    seen('Saved · find it in My Account → Saved');
    await tap('Back');
    await tap('My Account');
    await tap('Saved');
    labelled(/^Red Bridal Lehenga, /);
    await view.unmount();
  });
});
