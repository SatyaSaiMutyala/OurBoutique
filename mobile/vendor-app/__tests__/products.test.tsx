/**
 * Ready-made dresses: the partner uploads their own products, a customer orders one (simulated),
 * the partner packs it, our delivery partner delivers it and the wallet is credited.
 */
import { fireEvent, screen, within } from '@testing-library/react-native';
import { CATALOG, DEMO_SHOP_STEP_MS, dressPrice, shopEarning } from '../src/contract';
import { BOUTIQUE_ID, DEMO_DRESS_ORDER_MS, customerPriceOf, seedProductOrders, seedProducts } from '../src/data/products';
import { emptyDraft, parseDraft, type ProductDraft } from '../src/utils/products';
import { setDevice } from './helpers/device';
import { renderApp, settle, stackState, tabState } from './helpers/renderApp';

jest.useFakeTimers();

const picker = jest.mocked(jest.requireMock('react-native-image-picker'));

async function tap(matcher: string | RegExp) {
  const byLabel = screen.queryAllByLabelText(matcher);
  const nodes = byLabel.length ? byLabel : screen.getAllByText(matcher);
  await fireEvent.press(nodes[nodes.length - 1]);
  await settle();
}
const type = (label: string, text: string) => fireEvent.changeText(screen.getAllByLabelText(label).pop()!, text);
const seen = (matcher: string | RegExp) => expect(screen.getAllByText(matcher).length).toBeGreaterThan(0);
const unseen = (matcher: string | RegExp) => expect(screen.queryAllByText(matcher)).toHaveLength(0);

describe('product data', () => {
  it('starts with exactly the dresses customers see for this boutique', () => {
    const mine = CATALOG.filter(p => p.boutiqueId === BOUTIQUE_ID);
    // The partner sees their own price; customers see the catalogue price (their price + the commission).
    expect(seedProducts.map(p => [p.id, p.price, customerPriceOf(p.price), p.mrp])).toEqual(mine.map(p => [p.id, p.vendorPrice, p.price, p.mrp]));
    expect(seedProducts.length).toBeGreaterThan(0);
    seedProducts.forEach(p => expect(p.photos.length).toBeGreaterThan(0));
    // SO2038 / SO2041 are the customer apps' own order numbers.
    seedProductOrders.forEach(o => expect(['SO2038', 'SO2041']).not.toContain(o.id));
  });

  const ok: ProductDraft = { ...emptyDraft, photos: [1], name: 'Silk Kurti', categoryId: 'kurtis', price: '999', sizes: ['M'], stock: '3' };
  it.each<[Partial<ProductDraft>, RegExp]>([
    [{ photos: [] }, /at least one photo/],
    [{ name: ' a ' }, /dress name/],
    [{ categoryId: null }, /category/],
    [{ price: '' }, /price between ₹99 and ₹99,999/],
    [{ price: '98' }, /price between/],
    [{ mrp: '1148' }, /MRP can’t be less than what customers pay \(₹1,149\)/],
    [{ sizes: [] }, /at least one size/],
    [{ stock: '' }, /how many pieces/],
  ])('rejects %j', (patch, message) => {
    expect(parseDraft({ ...ok, ...patch })).toEqual({ error: expect.stringMatching(message) });
  });

  it('accepts a complete dress; an empty MRP means no discount', () => {
    // ₹999 + 15% = ₹1,149 for customers
    expect(parseDraft(ok)).toEqual({ product: expect.objectContaining({ name: 'Silk Kurti', price: 999, mrp: 1149, stock: 3 }) });
  });
});

describe.each(['phone', 'tablet'] as const)('my products on %s', device => {
  beforeEach(() => setDevice(device));

  it('uploads a dress; a customer orders it; pack → our delivery → wallet', async () => {
    const view = await renderApp(tabState('Home'));
    await tap('+ Add product');

    await tap('Publish product');
    seen('Add at least one photo of the dress');

    picker.launchImageLibrary.mockResolvedValueOnce({ assets: [{ uri: 'file:///a.jpg' }, { uri: 'file:///b.jpg' }] });
    await tap('Gallery');
    picker.launchCamera.mockResolvedValueOnce({ assets: [{ uri: 'file:///c.jpg' }] });
    await tap('Camera');
    seen(/^3 of 5 photos/);
    await tap('Remove photo 2');
    seen(/^2 of 5 photos/);

    await type('Dress name', 'Yellow Haldi Lehenga');
    await tap('Lehengas');
    await tap('L');
    await tap('S');
    await type('Fabric', 'Georgette');
    await type('Your price', '₹2,000');
    await type('MRP', '4600');
    // Customers pay ₹2,000 + 15% = ₹2,300; the partner earns the full ₹2,000
    seen('₹2,300 (50% off)');
    seen('+ ₹300');
    seen('₹2,000');
    await tap('Publish product');
    seen(/how many pieces/);
    await type('Pieces in stock', '1');
    await tap('Publish product');
    seen('Yellow Haldi Lehenga is on sale now');

    await tap('My products');
    seen('Yellow Haldi Lehenga');
    seen('Lehengas · S, L');

    // The only piece is sold → sold out, order waits to be packed.
    await settle(DEMO_DRESS_ORDER_MS);
    seen(/New dress order #SO2101 · Yellow Haldi Lehenga/);
    seen('Sold out');
    await tap(/^Dress orders \(3\)$/);
    await tap('Dress order SO2101, Priya Sharma');
    seen('Pack this dress');
    await tap('Packed · Request pickup');
    seen('Pickup requested');
    unseen('Packed · Request pickup');
    await settle(DEMO_SHOP_STEP_MS);
    seen('#SO2101 collected by our delivery partner');
    await settle(DEMO_SHOP_STEP_MS);
    seen('#SO2101 delivered · +₹2,000');
    seen('Your earning is in your wallet');

    await tap('Back');
    await tap('Back');
    await tap('Money');
    seen('₹14,400'); // 12,400 + 2,000
    await tap(/^#SO2101 · Priya Sharma/);
    seen('You earned');
    await view.unmount();
  });

  it('edits, hides and deletes a dress', async () => {
    const view = await renderApp(tabState('Store'));
    seen('2 of 2 on sale');
    await tap('My products');

    await tap('Edit Pink Embroidered Kurti');
    await type('Your price', '899');
    await tap('Save changes');
    seen('Pink Embroidered Kurti saved');
    seen('₹899');

    await tap('Show Pink Embroidered Kurti to customers');
    seen('Pink Embroidered Kurti is hidden from customers');
    seen('Hidden');
    seen('1 on sale · 1 to pack');

    await tap('Edit Black Floral Embroidered Kurti');
    await tap('Delete product');
    await tap('Keep it');
    await tap('Delete product');
    await tap('Yes, delete');
    seen('Black Floral Embroidered Kurti deleted');
    expect(screen.queryAllByLabelText('Edit Black Floral Embroidered Kurti')).toHaveLength(0);
    // Its past order keeps its own copy of the details.
    await tap(/^Dress orders \(2\)$/);
    expect(within(screen.getByLabelText('Dress order SO2021, Divya K')).getByText('Black Floral Embroidered Kurti')).toBeTruthy();
    await view.unmount();
  });

  it('tells the partner when the camera or gallery cannot open', async () => {
    const view = await renderApp(stackState('ProductForm'));
    picker.launchCamera.mockResolvedValueOnce({ errorCode: 'camera_unavailable' });
    await tap('Camera');
    seen('No camera on this phone · choose from gallery');
    picker.launchImageLibrary.mockRejectedValueOnce(new Error('boom'));
    await tap('Gallery');
    seen('Could not open your photos');
    await view.unmount();
  });
});

it('credits the partner’s own price; the commission is added on top for customers', () => {
  expect(shopEarning(2000, 2)).toBe(4000);
  expect(dressPrice(600, 15)).toBe(690);
});
