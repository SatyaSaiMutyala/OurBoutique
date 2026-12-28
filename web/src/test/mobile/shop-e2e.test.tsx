import { screen, waitFor, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { beforeEach, describe, expect, it } from 'vitest';
import { renderApp, setViewport, VIEWPORTS } from '../renderApp';

const location = () => screen.getByTestId('location').getAttribute('data-location');
const tabBar = () => within(screen.getByTestId('bottom-tab-bar'));
const badge = () => screen.queryByTestId('bag-badge');

describe('phone UI · shop dresses end to end', () => {
  beforeEach(() => setViewport(VIEWPORTS.phone));

  it('tab bar → category → product → save + size + bag → qty/remove → sign in at checkout → new address → pay → back to My Orders → Saved', async () => {
    const user = userEvent.setup();
    renderApp('/logout');
    expect(await screen.findByText('You’re logged out')).toBeInTheDocument();
    await waitFor(() => expect(location()).toBe('/'));
    expect(screen.queryByTestId('order-spotlight')).toBeNull();

    await user.click(tabBar().getByRole('link', { name: 'Shop Now' }));
    const categories = await screen.findByRole('region', { name: /Shop by Category/ });
    expect(tabBar().getByRole('link', { name: 'Shop Now' })).toHaveAttribute('aria-current', 'page');
    await user.click(within(categories).getByRole('link', { name: 'Lehengas' }));
    expect(await screen.findByRole('heading', { level: 1, name: 'Lehengas' })).toBeInTheDocument();
    expect(location()).toBe('/shop/category/lehengas');

    await user.click(screen.getByRole('link', { name: 'Red Bridal Lehenga, Rs. 3,499' }));
    expect(await screen.findByRole('heading', { level: 1, name: 'Red Bridal Lehenga' })).toBeInTheDocument();
    await user.click(screen.getByRole('button', { name: 'Save Red Bridal Lehenga' }));
    expect(screen.getByRole('button', { name: 'Remove Red Bridal Lehenga from Saved' })).toHaveAttribute('aria-pressed', 'true');
    const footer = within(screen.getByTestId('sticky-footer'));
    await user.click(footer.getByRole('button', { name: 'Add to Bag' }));
    expect(await screen.findByText('Please select a size')).toBeInTheDocument();
    await user.click(screen.getByRole('button', { name: 'Size L' }));
    await user.click(footer.getByRole('button', { name: 'Add to Bag' }));
    expect(badge()).toHaveTextContent('3');

    await user.click(screen.getByRole('link', { name: 'Bag, 3 items' }));
    expect(await screen.findByRole('heading', { level: 1, name: 'My Bag' })).toBeInTheDocument();
    await user.click(screen.getByRole('button', { name: 'Increase quantity of Red Bridal Lehenga' }));
    await user.click(screen.getByRole('button', { name: 'Remove Pink Embroidered Kurti from bag' }));
    expect(badge()).toHaveTextContent('3');
    await user.click(screen.getByRole('link', { name: 'Checkout' }));

    // Signed out → login → back to checkout.
    await waitFor(() => expect(location()).toBe('/login?next=%2Fcheckout'));
    await user.type(await screen.findByLabelText('Mobile number'), '9876543210');
    await user.click(screen.getByRole('button', { name: 'Continue' }));
    await user.type(await screen.findByLabelText('4-digit one-time password'), '1234');
    await user.click(screen.getByRole('button', { name: 'Verify' }));
    expect(await screen.findByRole('heading', { level: 1, name: 'Checkout' })).toBeInTheDocument();
    expect(location()).toBe('/checkout');

    await user.click(screen.getByRole('button', { name: /Add new address/ }));
    const dialog = within(await screen.findByRole('dialog', { name: 'Add address' }));
    await user.type(dialog.getByLabelText('Flat / house no., street'), 'Villa 7, Road No. 12');
    await user.type(dialog.getByLabelText('Area'), 'Banjara Hills');
    await user.type(dialog.getByLabelText('Pincode'), '500034');
    await user.click(dialog.getByRole('button', { name: 'Save address' }));
    await waitFor(() => expect(screen.queryByRole('dialog')).toBeNull());
    expect(screen.getByRole('radio', { name: 'Home: Villa 7, Road No. 12, Banjara Hills' })).toBeChecked();

    // 2 × 3,499 + 1,599 = 8,597
    await user.click(screen.getByRole('button', { name: /Pay Rs\. 8,597/ }));
    await waitFor(() => expect(location()).toBe('/shop/orders/SO2043'));
    expect(await screen.findByRole('heading', { name: 'Order placed!' })).toBeInTheDocument();
    expect(badge()).toBeNull();

    // Back from the order goes to My Orders → Shop (not the emptied bag).
    await user.click(screen.getByRole('button', { name: 'Back' }));
    await waitFor(() => expect(location()).toBe('/account/orders?tab=shop'));
    expect(await screen.findByRole('link', { name: /Order #SO2043, 3 items, Rs\. 8,597/ })).toHaveAttribute('href', '/shop/orders/SO2043');
    expect(screen.getByRole('link', { name: /Order #SO2038/ })).toBeInTheDocument();

    // Account → Saved tile → the hearted dress; Saved addresses shows the new one.
    await user.click(tabBar().getByRole('link', { name: 'My Account' }));
    await user.click(within(await screen.findByRole('navigation', { name: 'Shortcuts' })).getByRole('link', { name: /Saved/ }));
    await waitFor(() => expect(location()).toBe('/saved'));
    expect(await screen.findByRole('heading', { level: 1, name: 'Saved' })).toBeInTheDocument();
    expect(within(screen.getByRole('list', { name: 'Saved dresses' })).getByRole('link', { name: 'Red Bridal Lehenga, Rs. 3,499' })).toBeInTheDocument();
    expect(tabBar().getByRole('link', { name: 'My Account' })).toHaveAttribute('aria-current', 'page');

    await user.click(tabBar().getByRole('link', { name: 'My Account' }));
    expect(await screen.findByRole('link', { name: /Saved addresses/ })).toBeInTheDocument();
    await user.click(screen.getByRole('link', { name: /Saved addresses/ }));
    expect(await screen.findByText(/Villa 7, Road No\. 12, Banjara Hills/)).toBeInTheDocument();
  });

  it('Buy Now → checkout with only that dress; the bag keeps its items', async () => {
    const user = userEvent.setup();
    renderApp('/shop/product/navy-off-shoulder-gown');
    await screen.findByRole('heading', { level: 1, name: 'Navy Off-Shoulder Gown' });
    await user.click(screen.getByRole('button', { name: 'Size S' }));
    await user.click(within(screen.getByTestId('sticky-footer')).getByRole('button', { name: 'Buy Now' }));
    expect(await screen.findByRole('heading', { level: 1, name: 'Buy Now' })).toBeInTheDocument();
    expect(screen.getByRole('link', { name: 'Edit' })).toHaveAttribute('href', '/shop/product/navy-off-shoulder-gown');
    await user.click(screen.getByRole('button', { name: /Pay Rs\. 2,199/ }));
    await waitFor(() => expect(location()).toBe('/shop/orders/SO2043'));
    expect(await screen.findByText('Paid Rs. 2,199 with PhonePe UPI')).toBeInTheDocument();
    expect(badge()).toHaveTextContent('2');
  });

  it('login screen has a way back', async () => {
    const user = userEvent.setup();
    renderApp('/logout');
    await waitFor(() => expect(location()).toBe('/'));
    await user.click(tabBar().getByRole('link', { name: 'My Account' }));
    expect(await screen.findByRole('heading', { level: 1, name: 'Welcome back' })).toBeInTheDocument();
    await user.click(screen.getByRole('button', { name: 'Back' }));
    await waitFor(() => expect(location()).toBe('/'));
    await user.click(tabBar().getByRole('link', { name: 'My Account' }));
    // The admin's Terms (App content → Support & policies).
    await user.click(await screen.findByRole('button', { name: 'Terms' }));
    expect(await screen.findByText(/only for genuine orders/)).toBeInTheDocument();
  });

  it('delivered tailoring orders offer Reorder at the same boutique (services tab)', async () => {
    const user = userEvent.setup();
    renderApp('/account/orders');
    await screen.findByRole('heading', { level: 1, name: 'My Orders' });
    await user.click(screen.getByRole('tab', { name: 'Completed' }));
    const reorder = screen.getAllByRole('link', { name: /^Reorder/ });
    expect(reorder.length).toBeGreaterThan(0);
    reorder.forEach(a => expect(a.getAttribute('href')).toMatch(/^\/boutiques\/[a-z-]+\?tab=services$/));
  });
});
