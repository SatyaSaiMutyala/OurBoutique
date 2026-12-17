import { screen, waitFor, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { beforeEach, describe, expect, it } from 'vitest';
import { renderApp, setViewport, VIEWPORTS } from '../renderApp';

const location = () => screen.getByTestId('location').getAttribute('data-location');

describe('phone UI · home, shop dresses, product, search (design mobile-v2)', () => {
  beforeEach(() => setViewport(VIEWPORTS.phone));

  it('home renders the design sections and links them into our flows', async () => {
    renderApp('/');
    expect(await screen.findByRole('heading', { level: 1, name: /My Style Boutique/ })).toBeInTheDocument();
    expect(screen.getAllByRole('heading', { level: 1 })).toHaveLength(1);
    expect(screen.getByTestId('bottom-tab-bar')).toBeInTheDocument();
    expect(screen.queryByRole('button', { name: 'Back' })).toBeNull();

    const page = within(screen.getByRole('main'));
    expect(page.getByRole('heading', { name: /Your Complete\s*Fashion Destination/ })).toBeInTheDocument();
    expect(page.getByText('Tailoring | Dresses | Boutiques')).toBeInTheDocument();
    expect(page.getByRole('link', { name: 'Book Tailor' })).toHaveAttribute('href', '/tailoring');

    // Three action cards.
    const actions = within(page.getByRole('navigation', { name: 'Quick actions' }));
    expect(actions.getByRole('link', { name: 'Book Tailor — Doorstep Service' })).toHaveAttribute('href', '/tailoring');
    expect(actions.getByRole('link', { name: 'Shop Dresses — From Top Boutiques' })).toHaveAttribute('href', '/shop');
    expect(actions.getByRole('link', { name: 'Find Boutiques — Near You' })).toHaveAttribute('href', '/boutiques');

    // Customise by Category → Book Tailor filtered by style.
    expect(page.getByRole('heading', { level: 2, name: 'Customise by Category' })).toBeInTheDocument();
    expect(page.getByRole('link', { name: 'Blouses' })).toHaveAttribute('href', '/tailoring?style=blouse');
    expect(page.getByRole('link', { name: 'Kurtis' })).toHaveAttribute('href', '/tailoring?style=kurti-set');
    expect(page.getByRole('link', { name: 'Lehengas' })).toHaveAttribute('href', '/tailoring?style=lehenga');
    expect(page.getByRole('link', { name: 'Long Gowns' })).toHaveAttribute('href', '/tailoring?style=gown');

    // Custom design promo.
    expect(page.getByRole('heading', { name: 'Want a Custom Dress or Blouse?' })).toBeInTheDocument();
    expect(page.getByText('Tailoring', { selector: 'span' })).toBeInTheDocument();
    expect(page.getByRole('link', { name: 'Upload Design' })).toHaveAttribute('href', '/tailoring');

    // Top boutiques (3 best rated) + View All links.
    const top = within(page.getByRole('list', { name: 'Top boutiques' }));
    expect(top.getAllByRole('listitem')).toHaveLength(3);
    expect(top.getByRole('heading', { name: 'Sri Vani Boutique' })).toBeInTheDocument();
    expect(top.getByRole('link', { name: 'Explore Sri Vani Boutique' })).toHaveAttribute('href', '/boutiques/sri-vani');
    expect(top.getAllByText('Jubilee Hills, Hyderabad').length).toBeGreaterThan(0);
    const viewAll = page.getAllByRole('link', { name: 'View All' }).map(l => l.getAttribute('href'));
    expect(viewAll).toEqual(['/tailoring', '/boutiques']);

    // Optional order strip only when the customer has to pay / the order is on its way.
    const strip = screen.queryByTestId('order-spotlight');
    if (strip) expect(strip.getAttribute('href')).toMatch(/^\/orders\/[A-Z]+\d+(\/pay)?$/);
  });

  it('home → Shop Dresses card → shop home with the shop variant of the sections', async () => {
    const user = userEvent.setup();
    renderApp('/');
    await user.click(await screen.findByRole('link', { name: 'Shop Dresses — From Top Boutiques' }));
    expect(await screen.findByRole('heading', { level: 1, name: 'Shop Dresses' })).toBeInTheDocument();
    expect(location()).toBe('/shop');

    const page = within(screen.getByRole('main'));
    expect(page.getByRole('link', { name: 'Explore Now' })).toHaveAttribute('href', '/shop/category/all');
    expect(page.getByRole('link', { name: 'Shop Dresses — From Top Boutiques' })).toHaveAttribute('aria-current', 'page');
    expect(page.getByRole('heading', { level: 2, name: 'Shop by Category' })).toBeInTheDocument();
    expect(page.getByRole('link', { name: 'Kurtis' })).toHaveAttribute('href', '/shop/category/kurtis');
    expect(page.getByRole('link', { name: 'Salwar Suits' })).toHaveAttribute('href', '/shop/category/salwar-suits');
    expect(page.getByRole('link', { name: 'Lehengas' })).toHaveAttribute('href', '/shop/category/lehengas');
    expect(page.getByRole('link', { name: 'Western Dresses' })).toHaveAttribute('href', '/shop/category/western-dresses');
    expect(page.getByRole('heading', { name: 'Want a Custom Dress or Blouse?' })).toBeInTheDocument();
    expect(page.queryByText('Tailoring', { selector: 'span' })).toBeNull();
    expect(page.getByRole('heading', { level: 2, name: 'Trending Now' })).toBeInTheDocument();
    expect(page.getByRole('link', { name: 'Pink Embroidered Kurti, Rs. 799' })).toHaveAttribute('href', '/shop/product/pink-embroidered-kurti');
    expect(page.getByRole('list', { name: 'Top boutiques' })).toBeInTheDocument();
  });

  it('category grid shows the design products and switches categories', async () => {
    const user = userEvent.setup();
    renderApp('/shop/category/all');
    expect(await screen.findByRole('heading', { level: 1, name: 'Shop by Category' })).toBeInTheDocument();
    expect(screen.getByTestId('bottom-tab-bar')).toBeInTheDocument();
    const card = screen.getByRole('link', { name: 'Pink Embroidered Kurti, Rs. 799' });
    expect(within(card).getByText('Pink Embroidered Kurti')).toBeInTheDocument();
    expect(within(card).getByText('Rs. 799')).toBeInTheDocument();
    expect(card).toHaveTextContent('MRP: ₹1,599');
    expect(within(card).getByText('by Sri Vani Boutique')).toBeInTheDocument();
    expect(screen.getByRole('link', { name: /Green Embroidered Salwar Suit/ })).toBeInTheDocument();

    const chips = within(screen.getByRole('navigation', { name: 'Dress categories' }));
    expect(chips.getByRole('link', { name: 'All' })).toHaveAttribute('aria-current', 'page');
    await user.click(chips.getByRole('link', { name: 'Lehengas' }));
    expect(await screen.findByRole('heading', { level: 1, name: 'Lehengas' })).toBeInTheDocument();
    expect(location()).toBe('/shop/category/lehengas');
    expect(screen.getByRole('link', { name: /Maroon Embroidered Lehenga/ })).toBeInTheDocument();
    expect(screen.queryByRole('link', { name: /Pink Embroidered Kurti/ })).toBeNull();
    expect(screen.getByRole('link', { name: 'View All' })).toHaveAttribute('href', '/shop/category/all');
  });

  it('unknown category shows a not-found state linking to all dresses', async () => {
    renderApp('/shop/category/nope');
    expect(await screen.findByRole('heading', { level: 1, name: 'Category not found' })).toBeInTheDocument();
    expect(screen.getByRole('link', { name: 'Browse all dresses' })).toHaveAttribute('href', '/shop/category/all');
  });

  it('product page: size is required, Add to Bag updates the bag badge', async () => {
    const user = userEvent.setup();
    renderApp('/shop/product/pink-embroidered-kurti');
    expect(await screen.findByRole('heading', { level: 1, name: 'Pink Embroidered Kurti' })).toBeInTheDocument();
    expect(screen.queryByTestId('bottom-tab-bar')).toBeNull();
    expect(screen.getByText('50% off')).toBeInTheDocument();
    expect(screen.getByRole('link', { name: 'Explore Sri Vani Boutique' })).toHaveAttribute('href', '/boutiques/sri-vani');
    expect(screen.getByText('Free delivery in 3–5 days')).toBeInTheDocument();
    expect(screen.getByRole('heading', { name: 'You may also like' })).toBeInTheDocument();
    expect(screen.getByTestId('bag-badge')).toHaveTextContent('2');

    const footer = within(screen.getByTestId('sticky-footer'));
    await user.click(footer.getByRole('button', { name: 'Add to Bag' }));
    expect(await screen.findByText('Please select a size')).toBeInTheDocument();
    expect(screen.getByTestId('bag-badge')).toHaveTextContent('2');

    await user.click(screen.getByRole('button', { name: 'Size L' }));
    expect(screen.getByRole('button', { name: 'Size L' })).toHaveAttribute('aria-pressed', 'true');
    await user.click(footer.getByRole('button', { name: 'Add to Bag' }));
    await waitFor(() => expect(screen.getByTestId('bag-badge')).toHaveTextContent('3'));
    expect(await screen.findByText('Added to bag · Size L')).toBeInTheDocument();
  });

  it('product page: Buy Now checks out just this dress', async () => {
    const user = userEvent.setup();
    renderApp('/shop/product/maroon-embroidered-lehenga');
    await screen.findByRole('heading', { level: 1, name: 'Maroon Embroidered Lehenga' });
    await user.click(screen.getByRole('button', { name: 'Size M' }));
    await user.click(within(screen.getByTestId('sticky-footer')).getByRole('button', { name: 'Buy Now' }));
    await waitFor(() => expect(location()).toBe('/checkout?buy=maroon-embroidered-lehenga&size=M&qty=1'));
    expect(await screen.findByRole('heading', { level: 1, name: 'Buy Now' })).toBeInTheDocument();
    expect(screen.getByText('1 item · Rs. 2,499')).toBeInTheDocument();
  });

  it('unknown product shows a not-found state', async () => {
    renderApp('/shop/product/nope');
    expect(await screen.findByRole('heading', { level: 1, name: 'Product not found' })).toBeInTheDocument();
    expect(screen.getByRole('link', { name: 'Browse dresses' })).toHaveAttribute('href', '/shop/category/all');
  });

  it('search: popular chips, results by group, query in the URL, no-results state', async () => {
    const user = userEvent.setup();
    renderApp('/search');
    expect(await screen.findByRole('heading', { level: 1, name: 'Search' })).toBeInTheDocument();
    const box = screen.getByRole('searchbox', { name: 'Search boutiques, dresses and styles' });
    expect(screen.getByRole('heading', { name: 'Popular searches' })).toBeInTheDocument();

    await user.type(box, 'Sri Vani');
    const boutiquesGroup = within(await screen.findByRole('region', { name: 'Boutiques' }));
    expect(boutiquesGroup.getByRole('link', { name: /Sri Vani Boutique/ })).toHaveAttribute('href', '/boutiques/sri-vani');
    expect(location()).toBe('/search?q=Sri+Vani');

    await user.clear(box);
    await user.type(box, 'Kurti');
    const dresses = within(await screen.findByRole('region', { name: 'Dresses' }));
    expect(dresses.getByRole('link', { name: 'Pink Embroidered Kurti, Rs. 799' })).toBeInTheDocument();
    const styles = within(screen.getByRole('region', { name: 'Tailoring styles' }));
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
