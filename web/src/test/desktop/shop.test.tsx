import { screen, waitFor, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { beforeEach, describe, expect, it } from 'vitest';
import { applyFilters, EMPTY_FILTERS, sortProducts } from '../../features/shop';
import { PRODUCTS } from '../../data/shop';
import { searchAll } from '../../data/search';
import { renderApp, setViewport, VIEWPORTS } from '../renderApp';

const location = () => screen.getByTestId('location').getAttribute('data-location');
const main = () => within(screen.getByRole('main'));
/** Product names in the grid, in order. */
const tileNames = (list: HTMLElement) =>
  within(list)
    .getAllByRole('link')
    .map(l => l.getAttribute('aria-label')?.split(',')[0]);

describe('desktop · shop dresses (redesign v2)', () => {
  beforeEach(() => setViewport(VIEWPORTS.desktop));

  it('shop home renders the hero, categories, trending products and boutiques', async () => {
    renderApp('/shop');
    expect(await screen.findByRole('heading', { level: 1, name: /Shop Dresses\s*from Top Boutiques/ })).toBeInTheDocument();
    expect(screen.getAllByRole('heading', { level: 1 })).toHaveLength(1);
    const page = main();
    expect(page.getByRole('link', { name: 'Explore Now' })).toHaveAttribute('href', '/shop/category/all');

    expect(page.getByRole('heading', { level: 2, name: 'Shop by Category' })).toBeInTheDocument();
    const cats = within(page.getByRole('list', { name: 'Dress categories' }));
    expect(cats.getByRole('link', { name: 'Kurtis' })).toHaveAttribute('href', '/shop/category/kurtis');
    expect(cats.getByRole('link', { name: 'Salwar Suits' })).toHaveAttribute('href', '/shop/category/salwar-suits');
    expect(cats.getByRole('link', { name: 'Lehengas' })).toHaveAttribute('href', '/shop/category/lehengas');
    expect(cats.getByRole('link', { name: 'Western Dresses' })).toHaveAttribute('href', '/shop/category/western-dresses');
    expect(cats.getByRole('link', { name: 'Long Gowns' })).toHaveAttribute('href', '/shop/category/gowns');

    expect(page.getByRole('heading', { level: 2, name: 'Trending Now' })).toBeInTheDocument();
    const trending = within(page.getByRole('list', { name: 'Trending dresses' }));
    expect(trending.getAllByRole('listitem')).toHaveLength(4);
    const tile = trending.getByRole('link', { name: 'Pink Embroidered Kurti, Rs. 799' });
    expect(tile).toHaveAttribute('href', '/shop/product/pink-embroidered-kurti');
    expect(tile).toHaveTextContent('50% OFF');
    expect(tile).toHaveTextContent('MRP: ₹1,599');

    expect(page.getByRole('link', { name: 'Upload Design' })).toHaveAttribute('href', '/tailoring');
    expect(within(page.getByRole('list', { name: 'Top boutiques' })).getAllByRole('listitem')).toHaveLength(3);
  });

  it('category page: pills switch category, filters and sort narrow and reorder the grid', async () => {
    const user = userEvent.setup();
    renderApp('/shop/category/all');
    expect(await screen.findByRole('heading', { level: 1, name: 'Shop by Category' })).toBeInTheDocument();
    const grid = () => screen.getByRole('list', { name: /dresses$/ });
    expect(within(grid()).getAllByRole('listitem')).toHaveLength(PRODUCTS.length);
    expect(screen.getByRole('status')).toHaveTextContent(`Showing ${PRODUCTS.length} of ${PRODUCTS.length} dresses`);

    // Sort by price, low to high.
    await user.selectOptions(screen.getByRole('combobox', { name: 'Sort by' }), 'price-asc');
    const prices = [...PRODUCTS].sort((a, b) => a.price - b.price).map(p => p.name);
    expect(tileNames(grid())).toEqual(prices);

    // Price filter.
    const filters = within(screen.getByRole('complementary', { name: 'Filters' }));
    await user.click(filters.getByRole('checkbox', { name: 'Under ₹1,000' }));
    expect(tileNames(grid())).toEqual(['Pink Embroidered Kurti', 'Floral Print Cotton Kurti']);
    await user.click(filters.getByRole('button', { name: 'Clear all' }));
    expect(within(grid()).getAllByRole('listitem')).toHaveLength(PRODUCTS.length);

    // Category pills.
    const pills = within(screen.getByRole('navigation', { name: 'Dress categories' }));
    expect(pills.getByRole('link', { name: 'All' })).toHaveAttribute('aria-current', 'page');
    await user.click(pills.getByRole('link', { name: 'Lehengas' }));
    expect(await screen.findByRole('heading', { level: 1, name: 'Lehengas' })).toBeInTheDocument();
    expect(location()).toBe('/shop/category/lehengas');
    // Sort is kept across categories (price low → high).
    expect(tileNames(grid())).toEqual(['Maroon Embroidered Lehenga', 'Red Bridal Lehenga']);
  });

  it('filters that match nothing show an empty state; unknown category is not found', async () => {
    const user = userEvent.setup();
    renderApp('/shop/category/kurtis');
    await screen.findByRole('heading', { level: 1, name: 'Kurtis' });
    const filters = within(screen.getByRole('complementary', { name: 'Filters' }));
    await user.click(filters.getByRole('checkbox', { name: 'Above ₹3,000' }));
    expect(screen.getByRole('heading', { name: 'No dresses match these filters' })).toBeInTheDocument();
    await user.click(screen.getByRole('button', { name: 'Clear filters' }));
    expect(screen.getByRole('link', { name: 'Pink Embroidered Kurti, Rs. 799' })).toBeInTheDocument();
  });

  it('unknown category shows a not-found h1', async () => {
    renderApp('/shop/category/nope');
    expect(await screen.findByRole('heading', { level: 1, name: 'Category not found' })).toBeInTheDocument();
    expect(screen.getByRole('link', { name: 'Browse all dresses' })).toHaveAttribute('href', '/shop/category/all');
  });

  it('product page: size required, Add to Bag with quantity bumps the header bag badge', async () => {
    const user = userEvent.setup();
    renderApp('/shop/product/pink-embroidered-kurti');
    expect(await screen.findByRole('heading', { level: 1, name: 'Pink Embroidered Kurti' })).toBeInTheDocument();
    expect(screen.getAllByRole('heading', { level: 1 })).toHaveLength(1);
    expect(screen.getByTestId('site-bag-badge')).toHaveTextContent('2');
    expect(screen.getByText('50% off')).toBeInTheDocument();
    expect(screen.getByRole('link', { name: 'by Sri Vani Boutique' })).toHaveAttribute('href', '/boutiques/sri-vani');
    expect(screen.getByRole('button', { name: 'Size XS, sold out' })).toBeDisabled();
    // Gallery thumbnails.
    await user.click(screen.getByRole('button', { name: 'Show photo 2 of 2' }));
    expect(screen.getByRole('img', { name: 'Pink Embroidered Kurti, photo 2 of 2' })).toBeInTheDocument();

    await user.click(screen.getByRole('button', { name: 'Add to Bag' }));
    expect(await screen.findByText('Please select a size')).toBeInTheDocument();
    expect(screen.getByTestId('site-bag-badge')).toHaveTextContent('2');

    await user.click(screen.getByRole('button', { name: 'Size L' }));
    await user.click(screen.getByRole('button', { name: 'Increase quantity' }));
    await user.click(screen.getByRole('button', { name: 'Add to Bag' }));
    await waitFor(() => expect(screen.getByTestId('site-bag-badge')).toHaveTextContent('4'));
    expect(screen.getByRole('link', { name: 'Go to Bag →' })).toHaveAttribute('href', '/cart');
    expect(screen.getByRole('heading', { name: 'More from Sri Vani Boutique' })).toBeInTheDocument();
    expect(screen.getByRole('heading', { name: 'You may also like' })).toBeInTheDocument();
  });

  it('product page: Buy Now checks out just this dress (the bag is left alone)', async () => {
    const user = userEvent.setup();
    renderApp('/shop/product/maroon-embroidered-lehenga');
    await screen.findByRole('heading', { level: 1, name: 'Maroon Embroidered Lehenga' });
    await user.click(screen.getByRole('button', { name: 'Buy Now' }));
    expect(await screen.findByText('Please select a size')).toBeInTheDocument();
    await user.click(screen.getByRole('button', { name: 'Size M' }));
    await user.click(screen.getByRole('button', { name: 'Increase quantity' }));
    await user.click(screen.getByRole('button', { name: 'Buy Now' }));
    await waitFor(() => expect(location()).toBe('/checkout?buy=maroon-embroidered-lehenga&size=M&qty=2'));
    expect(await screen.findByRole('heading', { level: 1, name: 'Buy Now' })).toBeInTheDocument();
    expect(screen.getByRole('link', { name: /Back to dress/ })).toHaveAttribute('href', '/shop/product/maroon-embroidered-lehenga');
    // Bag untouched.
    expect(screen.getByTestId('site-bag-badge')).toHaveTextContent('2');
    await user.click(screen.getByRole('button', { name: /Pay Rs\. 4,998/ }));
    await waitFor(() => expect(location()).toBe('/shop/orders/SO2041'));
    expect(await screen.findByText('Paid Rs. 4,998 with PhonePe UPI')).toBeInTheDocument();
    expect(screen.getByTestId('site-bag-badge')).toHaveTextContent('2');
  });

  it('unknown product shows a not-found h1', async () => {
    renderApp('/shop/product/nope');
    expect(await screen.findByRole('heading', { level: 1, name: /not found/i })).toBeInTheDocument();
    expect(screen.getByRole('link', { name: 'Browse dresses' })).toHaveAttribute('href', '/shop/category/all');
  });

  it('search: popular chips, grouped results, query in the URL, no-results state', async () => {
    const user = userEvent.setup();
    setViewport(VIEWPORTS.laptop);
    renderApp('/search');
    expect(await screen.findByRole('heading', { level: 1, name: 'Search' })).toBeInTheDocument();
    expect(screen.getByRole('heading', { name: 'Popular searches' })).toBeInTheDocument();
    const box = screen.getByRole('searchbox', { name: 'Search boutiques, dresses and styles' });

    await user.type(box, 'Sri Vani');
    const shops = within(await screen.findByRole('region', { name: /Tailors & Boutiques/ }));
    expect(shops.getByRole('link', { name: /Sri Vani Boutique/ })).toHaveAttribute('href', '/boutiques/sri-vani');
    expect(location()).toBe('/search?q=Sri+Vani');
    expect(screen.getByRole('heading', { level: 1, name: 'Results for “Sri Vani”' })).toBeInTheDocument();

    await user.clear(box);
    await user.type(box, 'Kurti');
    const dresses = within(await screen.findByRole('region', { name: /Dresses/ }));
    expect(dresses.getByRole('link', { name: 'Pink Embroidered Kurti, Rs. 799' })).toBeInTheDocument();
    const styles = within(screen.getByRole('region', { name: /Tailoring styles/ }));
    expect(styles.getByRole('link', { name: 'Kurti sets' })).toHaveAttribute('href', '/tailoring?style=kurti-set');

    await user.clear(box);
    await user.type(box, 'zzz');
    expect(await screen.findByRole('heading', { name: 'No results for “zzz”' })).toBeInTheDocument();
    await user.click(screen.getByRole('button', { name: 'Lehenga' }));
    expect(location()).toBe('/search?q=Lehenga');
    expect(await screen.findByRole('link', { name: /Maroon Embroidered Lehenga/ })).toBeInTheDocument();
  });

  it('search keeps the query from the URL', async () => {
    renderApp('/search?q=Kurti');
    expect(await screen.findByRole('searchbox', { name: 'Search boutiques, dresses and styles' })).toHaveValue('Kurti');
    expect(screen.getByRole('link', { name: 'Pink Embroidered Kurti, Rs. 799' })).toBeInTheDocument();
  });
});

describe('shop filter + search logic', () => {
  it('filters are OR-ed within a group and AND-ed across groups', () => {
    const out = applyFilters(PRODUCTS, { ...EMPTY_FILTERS, prices: ['u1000', 'o3000'], boutiques: ['sri-vani', 'manju-fashion-hub'] });
    expect(out.map(p => p.id)).toEqual(['pink-embroidered-kurti', 'red-bridal-lehenga']);
    expect(applyFilters(PRODUCTS, { ...EMPTY_FILTERS, sizes: ['XS'] })).toEqual([]);
    expect(applyFilters(PRODUCTS, { ...EMPTY_FILTERS, topRated: true }).every(p => p.rating >= 4.5)).toBe(true);
  });

  it('sorts without mutating the catalogue', () => {
    const before = PRODUCTS.map(p => p.id);
    expect(sortProducts(PRODUCTS, 'price-desc')[0].id).toBe('red-bridal-lehenga');
    expect(sortProducts(PRODUCTS, 'rating')[0].id).toBe('red-bridal-lehenga');
    expect(PRODUCTS.map(p => p.id)).toEqual(before);
  });

  it('search matches every word and tolerates plurals', () => {
    expect(searchAll('  ')).toBeNull();
    expect(searchAll('sri vani')?.boutiques.map(b => b.id)).toContain('sri-vani');
    expect(searchAll('lehengas')?.products.length).toBeGreaterThan(0);
  });
});
