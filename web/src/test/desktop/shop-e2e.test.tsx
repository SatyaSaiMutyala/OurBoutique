import { screen, waitFor, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { beforeEach, describe, expect, it } from 'vitest';
import { renderApp, setViewport, VIEWPORTS } from '../renderApp';

const location = () => screen.getByTestId('location').getAttribute('data-location');
const main = () => within(screen.getByRole('main'));
const header = () => within(screen.getByRole('banner'));
const badge = () => screen.queryByTestId('site-bag-badge');

/** Signs in on the desktop login page (demo OTP 1234). */
async function signIn(user: ReturnType<typeof userEvent.setup>) {
  const phone = await screen.findByRole('textbox', { name: /mobile|phone/i });
  await user.type(phone, '9876543210');
  await user.click(screen.getByRole('button', { name: /Get OTP/i }));
  await user.click(await screen.findByLabelText('Digit 1', {}, { timeout: 3000 }));
  await user.keyboard('1234');
}

describe('website · shop dresses end to end', () => {
  beforeEach(() => setViewport(VIEWPORTS.desktop));

  it('home → category → product → save + size + bag → qty/remove → sign in at checkout → new address → pay → My Orders → order → Saved', async () => {
    const user = userEvent.setup();
    renderApp('/logout');
    expect(await screen.findByText('You’re logged out')).toBeInTheDocument();
    await waitFor(() => expect(location()).toBe('/'));

    // Header → Shop Dresses → Lehengas.
    await user.click(within(screen.getByRole('navigation', { name: 'Main' })).getByRole('link', { name: 'Shop Dresses' }));
    expect(await screen.findByRole('heading', { level: 1, name: /Shop Dresses/ })).toBeInTheDocument();
    await user.click(within(main().getByRole('list', { name: 'Dress categories' })).getByRole('link', { name: 'Lehengas' }));
    expect(await screen.findByRole('heading', { level: 1, name: 'Lehengas' })).toBeInTheDocument();
    expect(location()).toBe('/shop/category/lehengas');

    // Product → Save, size required, Add to Bag.
    await user.click(main().getByRole('link', { name: 'Red Bridal Lehenga, Rs. 3,499' }));
    expect(await screen.findByRole('heading', { level: 1, name: 'Red Bridal Lehenga' })).toBeInTheDocument();
    expect(location()).toBe('/shop/product/red-bridal-lehenga');
    await user.click(screen.getByRole('button', { name: 'Save' }));
    expect(screen.getByRole('button', { name: 'Saved' })).toHaveAttribute('aria-pressed', 'true');
    await user.click(screen.getByRole('button', { name: 'Add to Bag' }));
    expect(await screen.findByText('Please select a size')).toBeInTheDocument();
    expect(badge()).toHaveTextContent('2');
    await user.click(screen.getByRole('button', { name: 'Size L' }));
    await user.click(screen.getByRole('button', { name: 'Add to Bag' }));
    expect(badge()).toHaveTextContent('3');

    // Bag: qty + remove.
    await user.click(screen.getByRole('link', { name: 'Go to Bag →' }));
    expect(await screen.findByRole('heading', { level: 1, name: 'My Bag' })).toBeInTheDocument();
    await user.click(screen.getByRole('button', { name: 'Increase quantity of Red Bridal Lehenga' }));
    expect(badge()).toHaveTextContent('4');
    await user.click(screen.getByRole('button', { name: 'Remove Pink Embroidered Kurti from bag' }));
    expect(badge()).toHaveTextContent('3');
    // 2 × 3,499 + 1,599 = 8,597
    await user.click(screen.getByRole('link', { name: 'Place Order, Rs. 8,597' }));

    // Signed out → login → straight back to checkout.
    await waitFor(() => expect(location()).toBe('/login?next=%2Fcheckout'));
    await signIn(user);
    expect(await screen.findByRole('heading', { level: 1, name: 'Checkout' })).toBeInTheDocument();
    expect(location()).toBe('/checkout');

    // "Add new address" really adds (and selects) the address.
    await user.click(screen.getByRole('button', { name: /Add new address/ }));
    const dialog = within(await screen.findByRole('dialog', { name: 'Add address' }));
    await user.type(dialog.getByLabelText('Flat / house no., street'), 'Villa 7, Road No. 12');
    await user.type(dialog.getByLabelText('Area'), 'Banjara Hills');
    await user.type(dialog.getByLabelText('Pincode'), '500034');
    await user.click(dialog.getByRole('button', { name: 'Save address' }));
    await waitFor(() => expect(screen.queryByRole('dialog')).toBeNull());
    const addresses = screen.getByRole('radiogroup', { name: 'Delivery address' });
    expect(within(addresses).getByRole('radio', { name: 'Home: Villa 7, Road No. 12, Banjara Hills' })).toBeChecked();

    await user.click(screen.getByRole('button', { name: /Pay Rs\. 8,597/ }));
    await waitFor(() => expect(location()).toBe('/shop/orders/SO2041'));
    expect(await screen.findByRole('heading', { name: 'Order placed!' })).toBeInTheDocument();
    expect(screen.getByText(/Villa 7, Road No\. 12, Banjara Hills/)).toBeInTheDocument();
    expect(badge()).toBeNull();

    // My Orders → Shop tab → the order.
    await user.click(main().getByRole('link', { name: 'My Orders' }));
    await waitFor(() => expect(location()).toBe('/account/orders?tab=shop'));
    expect(await screen.findByRole('tab', { name: /Shop \(2\)/ })).toHaveAttribute('aria-selected', 'true');
    await user.click(within(screen.getByRole('list', { name: 'Shop orders' })).getByRole('link', { name: /Order #SO2041/ }));
    await waitFor(() => expect(location()).toBe('/shop/orders/SO2041'));

    // Account → Addresses shows the new address; Saved shows the hearted dress.
    await user.click(header().getByRole('link', { name: /My account, Priya/ }));
    const nav = within(await screen.findByRole('navigation', { name: 'Account' }));
    await user.click(nav.getByRole('link', { name: 'Addresses' }));
    expect(await screen.findByText(/Villa 7, Road No\. 12, Banjara Hills/)).toBeInTheDocument();
    await user.click(within(screen.getByRole('navigation', { name: 'Account' })).getByRole('link', { name: 'Saved dresses, 1' }));
    expect(await screen.findByRole('heading', { level: 1, name: 'Saved dresses' })).toBeInTheDocument();
    expect(within(screen.getByRole('list', { name: 'Saved dresses' })).getByRole('link', { name: 'Red Bridal Lehenga, Rs. 3,499' })).toHaveAttribute(
      'href',
      '/shop/product/red-bridal-lehenga',
    );
  });

  it('header search → dress result → product page', async () => {
    const user = userEvent.setup();
    renderApp('/');
    await screen.findByRole('heading', { level: 1, name: /Your Complete Fashion Destination/i });
    // (The inline header field is ≥1200px only; jsdom applies no media queries, so use the icon link.)
    await user.click(header().getAllByRole('link', { name: 'Search' })[0]);
    await waitFor(() => expect(location()).toBe('/search'));
    await user.type(await screen.findByLabelText('Search boutiques, dresses and styles'), 'western');
    await waitFor(() => expect(location()).toBe('/search?q=western'));
    const dresses = within(await screen.findByRole('list', { name: 'Dress results' }));
    await user.click(dresses.getByRole('link', { name: /^Blue Flared Western Dress/ }));
    expect(await screen.findByRole('heading', { level: 1, name: 'Blue Flared Western Dress' })).toBeInTheDocument();
    expect(location()).toBe('/shop/product/blue-flared-western');
  });

  it('saved page is empty until a dress is saved', async () => {
    renderApp('/saved');
    expect(await screen.findByRole('heading', { level: 1, name: 'No saved dresses yet' })).toBeInTheDocument();
    expect(main().getByRole('link', { name: 'Browse dresses' })).toHaveAttribute('href', '/shop/category/all');
  });

  it('footer links go to real places', async () => {
    renderApp('/shop');
    await screen.findByRole('heading', { level: 1, name: /Shop Dresses/ });
    const footer = within(screen.getByRole('contentinfo'));
    expect(footer.getByRole('link', { name: 'Saved dresses' })).toHaveAttribute('href', '/saved');
    expect(footer.getByRole('link', { name: 'Lehengas' })).toHaveAttribute('href', '/tailoring?style=lehenga');
    expect(footer.getByRole('link', { name: 'FAQs' })).toHaveAttribute('href', '/#faq');
    expect(footer.getByRole('link', { name: 'How it works' })).toHaveAttribute('href', '/#how');
    expect(footer.getByRole('link', { name: 'Contact us' })).toHaveAttribute('href', '/account/help');
    expect(footer.queryByRole('link', { name: /Careers|Press|About us/ })).toBeNull();
  });

  it('signed-out visitors don’t see someone’s order on Home; help offers a real WhatsApp link', async () => {
    renderApp('/logout');
    await screen.findByRole('heading', { level: 1, name: /Your Complete Fashion Destination/i });
    expect(screen.queryByTestId('order-spotlight')).toBeNull();
  });

  it('help: WhatsApp opens a chat in a new tab', async () => {
    renderApp('/account/help');
    const wa = await screen.findByRole('link', { name: /Chat on WhatsApp/ });
    expect(wa.getAttribute('href')).toMatch(/^https:\/\/wa\.me\/914045678900/);
    expect(wa).toHaveAttribute('target', '_blank');
  });
});
