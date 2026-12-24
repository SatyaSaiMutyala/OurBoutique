/**
 * "Shop Now" end to end: dress → size → bag → checkout → pay → packed → shipped → delivered → My Orders,
 * "Buy Now" without touching the bag, and saved dresses.
 */
import { DEMO_SHOP_STEP_MS } from '../src/contract';
import { setDevice } from './helpers/device';
import { renderApp, settle, stackState, tabState } from './helpers/renderApp';
import { labelled, seen, tap, unseen } from './helpers/ui';

jest.useFakeTimers();

describe.each(['phone', 'tablet'] as const)('shop on %s', device => {
  beforeEach(() => setDevice(device));

  it('buys a dress from the bag and follows it to delivery', async () => {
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
    seen('Payment successful · Order #SO2041 placed');
    labelled('Order placed, done');
    labelled('Packed by boutique, pending');

    await settle(DEMO_SHOP_STEP_MS);
    seen('Order #SO2041 is packed — our delivery partner is picking it up');
    labelled('Packed by boutique, done');
    await settle(DEMO_SHOP_STEP_MS);
    seen('Order #SO2041 is on the way to you');
    await settle(DEMO_SHOP_STEP_MS);
    seen('Order #SO2041 delivered');
    labelled('Delivered, done');

    await tap('My Orders');
    seen(/#SO2041/);
    seen(/#SO2038/);
    await view.unmount();
  });

  it('Buy Now orders only that dress; the bag keeps its items', async () => {
    const view = await renderApp(stackState('Product', { productId: 'navy-off-shoulder-gown' }));
    await tap('Size S');
    await tap('Buy Now');
    await tap(/^Pay .*2,199/);
    seen('Payment successful · Order #SO2041 placed');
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
