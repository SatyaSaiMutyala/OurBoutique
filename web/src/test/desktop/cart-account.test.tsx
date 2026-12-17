import { screen, waitFor, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { describe, expect, it } from 'vitest';
import { renderApp, setViewport, VIEWPORTS } from '../renderApp';

const location = () => screen.getByTestId('location').getAttribute('data-location');
const main = () => screen.getByRole('main');

describe('website · My Bag, checkout, shop order and account', () => {
  it('shows the seeded bag with qty stepper, remove and price details', async () => {
    setViewport(VIEWPORTS.laptop);
    const user = userEvent.setup();
    renderApp('/cart');
    expect(await screen.findByRole('heading', { level: 1, name: 'My Bag' })).toBeInTheDocument();
    expect(screen.queryByTestId('mobile-shell')).toBeNull();

    const list = screen.getByRole('list', { name: 'Items in your bag' });
    expect(within(list).getAllByRole('listitem')).toHaveLength(2);
    const bill = screen.getByRole('region', { name: 'Price details' });
    // 799 + 1,599 = 2,398; MRP 1,599 + 2,999 = 4,598
    expect(within(bill).getByText('₹4,598')).toBeInTheDocument();
    expect(within(bill).getByText('− ₹2,200')).toBeInTheDocument();
    expect(within(bill).getByText('₹2,398')).toBeInTheDocument();
    expect(within(bill).getByText('You save ₹2,200 on this order')).toBeInTheDocument();
    expect(within(bill).getByRole('link', { name: /Place Order/ })).toHaveAttribute('href', '/checkout');
    expect(within(main()).queryByText(/platform fee/i)).toHaveTextContent(/no platform fee/i);

    expect(screen.getByRole('button', { name: 'Decrease quantity of Pink Embroidered Kurti' })).toBeDisabled();
    await user.click(screen.getByRole('button', { name: 'Increase quantity of Pink Embroidered Kurti' }));
    expect(within(bill).getByText('₹3,197')).toBeInTheDocument();
    await user.click(screen.getByRole('button', { name: 'Decrease quantity of Pink Embroidered Kurti' }));
    expect(within(bill).getByText('₹2,398')).toBeInTheDocument();

    await user.click(screen.getByRole('button', { name: 'Remove Pink Embroidered Kurti from bag' }));
    expect(within(list).getAllByRole('listitem')).toHaveLength(1);
    expect(within(bill).getByText('₹1,599')).toBeInTheDocument();
    await user.click(screen.getByRole('button', { name: 'Remove Blue Flared Western Dress from bag' }));
    expect(await screen.findByRole('heading', { level: 1, name: 'Your bag is empty' })).toBeInTheDocument();
    expect(within(main()).getByRole('link', { name: /Shop Dresses/ })).toHaveAttribute('href', '/shop');
  });

  it('checks out, lands on the order page, and lists it under Account → My orders → Shop', async () => {
    setViewport(VIEWPORTS.desktop);
    const user = userEvent.setup();
    renderApp('/cart');
    await user.click(await screen.findByRole('link', { name: /Place Order/ }));
    expect(await screen.findByRole('heading', { level: 1, name: 'Checkout' })).toBeInTheDocument();
    expect(location()).toBe('/checkout');

    const addresses = screen.getByRole('radiogroup', { name: 'Delivery address' });
    expect(within(addresses).getByRole('radio', { name: /^Home:/ })).toBeChecked();
    await user.click(within(addresses).getByRole('radio', { name: /^Work:/ }));
    const methods = screen.getByRole('radiogroup', { name: 'Payment method' });
    expect(within(methods).getByRole('radio', { name: 'PhonePe UPI' })).toBeChecked();
    await user.click(within(methods).getByRole('radio', { name: 'Google Pay' }));
    expect(within(methods).getByRole('radio', { name: 'Google Pay' })).toBeChecked();

    await user.click(screen.getByRole('button', { name: /Pay Rs\. 2,398/ }));
    await waitFor(() => expect(location()).toBe('/shop/orders/SO2041'));
    expect(await screen.findByRole('heading', { level: 1, name: '#SO2041' })).toBeInTheDocument();
    expect(screen.getAllByRole('heading', { level: 1 })).toHaveLength(1);
    expect(screen.getByRole('heading', { name: 'Order placed!' })).toBeInTheDocument();
    expect(screen.getByText('Paid Rs. 2,398 with Google Pay')).toBeInTheDocument();
    expect(screen.getByText(/Cyber Towers, HITEC City/)).toBeInTheDocument();
    const track = screen.getByRole('list', { name: 'Order tracking' });
    expect(within(track).getByText('Order placed').closest('li')).toHaveAttribute('aria-current', 'step');
    expect(within(main()).getByRole('link', { name: /Continue Shopping/ })).toHaveAttribute('href', '/shop');
    const myOrders = within(main()).getByRole('link', { name: 'My Orders' });
    expect(myOrders).toHaveAttribute('href', '/account/orders?tab=shop');

    await user.click(myOrders);
    await waitFor(() => expect(location()).toBe('/account/orders?tab=shop'));
    expect(await screen.findByRole('tab', { name: /Shop \(2\)/ })).toHaveAttribute('aria-selected', 'true');
    const shopList = screen.getByRole('list', { name: 'Shop orders' });
    expect(within(shopList).getByRole('link', { name: /Order #SO2041, 2 items, Rs\. 2,398/ })).toHaveAttribute('href', '/shop/orders/SO2041');

    // Back to Tailoring orders.
    await user.click(screen.getByRole('tab', { name: /Tailoring/ }));
    expect(screen.getByRole('tab', { name: /Tailoring/ })).toHaveAttribute('aria-selected', 'true');
    expect(screen.queryByRole('list', { name: 'Shop orders' })).toBeNull();
    expect(screen.getByRole('group', { name: 'Filter orders' })).toBeInTheDocument();
  });

  it('shows the account with a My Bag entry and the past dress order on the Shop tab', async () => {
    setViewport(VIEWPORTS.laptop);
    const user = userEvent.setup();
    renderApp('/account?tab=shop');
    expect(await screen.findByRole('heading', { level: 1, name: 'Hi, Priya' })).toBeInTheDocument();
    const nav = screen.getByRole('navigation', { name: 'Account' });
    expect(within(nav).getByRole('link', { name: 'My Bag, 2 items' })).toHaveAttribute('href', '/cart');
    expect(screen.getByRole('link', { name: 'View my bag' })).toHaveAttribute('href', '/cart');
    expect(screen.getByRole('tab', { name: /Shop \(1\)/ })).toHaveAttribute('aria-selected', 'true');
    expect(within(screen.getByRole('list', { name: 'Shop orders' })).getByRole('link', { name: /Order #SO2038/ })).toHaveAttribute('href', '/shop/orders/SO2038');
    await user.click(screen.getByRole('tab', { name: /Tailoring/ }));
    expect(location()).toBe('/account');
  });

  it('shows a not-found state for an unknown shop order', async () => {
    setViewport(VIEWPORTS.desktop);
    renderApp('/shop/orders/SO9999');
    expect(await screen.findByRole('heading', { level: 1, name: 'Order not found' })).toBeInTheDocument();
    expect(within(main()).getByRole('link', { name: 'My Orders' })).toHaveAttribute('href', '/account/orders?tab=shop');
  });
});
