/**
 * Ready-made dresses (Phase 7): the partner uploads their own products (photos first, then the dress),
 * a customer buys one in her app, the partner packs it, our team records the pickup and the delivery in
 * the admin panel and the earning reaches the wallet. The partner sees each step on pull-to-refresh.
 */
import { fireEvent, screen, within } from '@testing-library/react-native';
import { images } from '../src/assets/images';
import { CATALOG, dressPrice, shopEarning } from '../src/contract';
import { BOUTIQUE_ID, customerPriceOf, productPhoto, seedProductOrders, seedProducts } from '../src/data/products';
import { emptyDraft, parseDraft, type ProductDraft } from '../src/utils/products';
import { setDevice } from './helpers/device';
import { dressStep, fakeApi } from './helpers/fakeApi';
import { fakeDressOrder, fakeDresses } from './helpers/fakeDresses';
import { pullToRefresh, renderApp, settle, stackState, tabState } from './helpers/renderApp';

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
    // The seeded database has the same two orders; customers' new ones start at SO2043.
    expect(seedProductOrders.map(o => [o.id, o.status, o.earning])).toEqual([
      ['SO2036', 'placed', 695],
      ['SO2021', 'delivered', 956],
    ]);
  });

  it('shows server photos: uploads by URL, sample dresses from the app', () => {
    expect(productPhoto('https://photos.example.com/a.jpg')).toEqual({ uri: 'https://photos.example.com/a.jpg' });
    expect(productPhoto('asset:product/pinkKurti')).toBe(images.products.pinkKurti);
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
    fakeApi.calls = [];
    await tap('Publish product');
    // Both photos are uploaded first, then the dress lists them.
    expect(fakeApi.calls).toEqual(['POST /uploads', 'POST /uploads', 'POST /partner/dresses']);
    seen('Yellow Haldi Lehenga added · customers can buy it now.');
    expect(fakeDresses.dresses.find(d => d.name === 'Yellow Haldi Lehenga')?.photos).toHaveLength(2);

    await tap('My products');
    seen('Yellow Haldi Lehenga');
    seen('Lehengas · S, L');

    // A customer buys the only piece in her app → sold out, the order waits to be packed.
    const id = fakeDressOrder([{ dressId: 'yellow-haldi-lehenga', size: 'S', qty: 1 }]);
    expect(id).toBe('SO2043');
    await pullToRefresh();
    seen('Sold out');
    await tap(/^Dress orders \(3\)$/);
    await tap('Dress order SO2043, Priya');
    seen('Pack this dress');
    await tap('Packed · Request pickup');
    seen('#SO2043 packed · our delivery partner will pick it up.');
    seen('Pickup requested');
    unseen('Packed · Request pickup');

    // Our team records the pickup, then the delivery (admin panel).
    dressStep(id, 'shipped');
    await pullToRefresh();
    seen('On the way');
    dressStep(id, 'delivered');
    await pullToRefresh();
    seen('Your earning is in your wallet');
    seen('₹2,000');

    await tap('Back');
    await tap('Back');
    await tap('Money');
    // ₹12,400 + ₹2,000 for the dress
    seen('₹14,400');
    await view.unmount();
  });

  it('packs its part of an order with another boutique', async () => {
    const id = fakeDressOrder([{ dressId: 'pink-embroidered-kurti', size: 'S', qty: 2 }], 'Anitha R', 'Kondapur', true);
    const view = await renderApp(stackState('ProductOrder', { orderId: id }));
    // Only her own pieces: 2 × ₹800 for the customer, ₹695 × 2 for her.
    seen('Size S · Qty 2');
    seen('₹1,390');
    unseen('Floral Print Cotton Kurti');
    await tap('Packed · Request pickup');
    seen(`#${id} packed · we’ll pick it up once the other boutique packs its part.`);
    seen('We pick it up once the other boutique packs its part · keep the parcel ready');
    unseen('Packed · Request pickup');
    dressStep(id, 'otherPacked');
    await pullToRefresh();
    seen('Pickup requested');
    await view.unmount();
  });

  it('edits, hides and deletes a dress', async () => {
    const view = await renderApp(tabState('Store'));
    seen('2 of 2 on sale');
    await tap('My products');

    await tap('Edit Pink Embroidered Kurti');
    await type('Your price', '899');
    fakeApi.calls = [];
    await tap('Save changes');
    // The photos it has are kept (no upload).
    expect(fakeApi.calls).toEqual(['PATCH /partner/dresses/pink-embroidered-kurti']);
    seen('Pink Embroidered Kurti saved.');
    seen('₹899');

    await tap('Show Pink Embroidered Kurti to customers');
    seen('Pink Embroidered Kurti is hidden from customers.');
    seen('Hidden');
    seen('1 on sale · 1 to pack');

    await tap('Edit Black Floral Embroidered Kurti');
    await tap('Delete product');
    await tap('Keep it');
    await tap('Delete product');
    await tap('Yes, delete');
    seen('Black Floral Embroidered Kurti removed.');
    expect(screen.queryAllByLabelText('Edit Black Floral Embroidered Kurti')).toHaveLength(0);
    // Its past order keeps its own copy of the details.
    await tap(/^Dress orders \(2\)$/);
    expect(within(screen.getByLabelText('Dress order SO2021, Divya')).getByText('Black Floral Embroidered Kurti')).toBeTruthy();
    await view.unmount();
  });

  it('waits for our team when the admin checks new dresses', async () => {
    fakeDresses.approval = true;
    const view = await renderApp(stackState('ProductForm'));
    picker.launchImageLibrary.mockResolvedValueOnce({ assets: [{ uri: 'file:///a.jpg' }] });
    await tap('Gallery');
    await type('Dress name', 'Mint Cotton Kurti');
    await tap('Kurtis');
    await tap('M');
    await type('Your price', '700');
    await type('Pieces in stock', '4');
    await tap('Publish product');
    seen('Mint Cotton Kurti added · it shows in the shop once our team approves it.');
    await view.unmount();

    const list = await renderApp(stackState('MyProducts'));
    seen('Waiting for approval');
    await list.unmount();
  });

  it('shows the server’s message when a save fails', async () => {
    const view = await renderApp(stackState('ProductForm', { productId: 'pink-embroidered-kurti' }));
    fakeApi.down = true;
    await tap('Save changes');
    seen('We can’t reach our servers right now. Please try again in a moment.');
    // Still on the form, nothing lost.
    seen('Save changes');
    fakeApi.down = false;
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
