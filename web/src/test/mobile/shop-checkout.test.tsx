import { ApiProvider } from '@reduxjs/toolkit/query/react';
import { render, screen, waitFor, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { ThemeProvider } from '@mui/material';
import { Link, MemoryRouter } from 'react-router-dom';
import { SnackbarProvider } from '../../components/feedback';
import AppRoutes from '../../routes/AppRoutes';
import { api } from '../../services/api/api';
import { AccountSync } from '../../services/account/AccountSync';
import { BoutiqueSync } from '../../services/boutiques/BoutiqueSync';
import { AppStoreProvider } from '../../store';
import theme from '../../theme';
import { LocationProbe } from '../LocationProbe';
import { beforeEach, describe, expect, it } from 'vitest';
import type { ShopOrder } from '../../data/shop';
import { ShopOrderCard } from '../../mobile/screens/ShopOrderScreen';
import { renderApp, setViewport, VIEWPORTS } from '../renderApp';

const location = () => screen.getByTestId('location').getAttribute('data-location');

describe('phone UI · shop bag, checkout and order', () => {
  beforeEach(() => setViewport(VIEWPORTS.phone));

  it('shows the seeded bag with totals, qty stepper and remove', async () => {
    const user = userEvent.setup();
    renderApp('/cart');
    expect(await screen.findByRole('heading', { level: 1, name: 'My Bag' })).toBeInTheDocument();
    expect(screen.getAllByRole('heading', { level: 1 })).toHaveLength(1);
    expect(screen.getByTestId('bag-badge')).toHaveTextContent('2');
    expect(screen.getByText('2 items')).toBeInTheDocument();

    const list = screen.getByRole('list', { name: 'Items in your bag' });
    expect(within(list).getAllByRole('listitem')).toHaveLength(2);
    // 799 + 1,599 = 2,398; MRP 1,599 + 2,999 = 4,598
    const footer = screen.getByTestId('sticky-footer');
    expect(within(footer).getByText('Rs. 2,398')).toBeInTheDocument();
    expect(within(footer).getByRole('link', { name: /Checkout/ })).toHaveAttribute('href', '/checkout');
    expect(screen.getByText('₹4,598')).toBeInTheDocument();
    expect(screen.getByText('− ₹2,200')).toBeInTheDocument();
    expect(screen.getByText('You save ₹2,200 on this order')).toBeInTheDocument();
    expect(screen.queryByText(/platform fee/i)).toHaveTextContent(/no platform fee/i);

    // − is disabled at qty 1; + increases the line, totals and badge.
    expect(screen.getByRole('button', { name: 'Decrease quantity of Pink Embroidered Kurti' })).toBeDisabled();
    await user.click(screen.getByRole('button', { name: 'Increase quantity of Pink Embroidered Kurti' }));
    expect(screen.getByTestId('bag-badge')).toHaveTextContent('3');
    expect(within(footer).getByText('Rs. 3,197')).toBeInTheDocument();
    await user.click(screen.getByRole('button', { name: 'Decrease quantity of Pink Embroidered Kurti' }));
    expect(within(footer).getByText('Rs. 2,398')).toBeInTheDocument();

    // Remove both → empty bag state.
    await user.click(screen.getByRole('button', { name: 'Remove Pink Embroidered Kurti from bag' }));
    expect(screen.getByTestId('bag-badge')).toHaveTextContent('1');
    expect(within(footer).getByText('Rs. 1,599')).toBeInTheDocument();
    await user.click(screen.getByRole('button', { name: 'Remove Blue Flared Western Dress from bag' }));
    expect(await screen.findByRole('heading', { name: 'Your bag is empty' })).toBeInTheDocument();
    expect(screen.queryByTestId('bag-badge')).toBeNull();
    expect(screen.queryByTestId('sticky-footer')).toBeNull();
    expect(screen.getByRole('link', { name: /Shop Now/ })).toHaveAttribute('href', '/shop');
  });

  it('checks out: address + payment → Pay → order #SO2043, bag emptied', async () => {
    const user = userEvent.setup();
    renderApp('/cart');
    await user.click(await screen.findByRole('link', { name: /Checkout/ }));
    expect(await screen.findByRole('heading', { level: 1, name: 'Checkout' })).toBeInTheDocument();
    expect(location()).toBe('/checkout');

    const addresses = screen.getByRole('radiogroup', { name: 'Delivery address' });
    expect(within(addresses).getAllByRole('radio')).toHaveLength(2);
    expect(within(addresses).getByRole('radio', { name: /^Home:/ })).toBeChecked();
    await user.click(within(addresses).getByRole('radio', { name: /^Work:/ }));
    expect(within(addresses).getByRole('radio', { name: /^Work:/ })).toBeChecked();

    const methods = screen.getByRole('radiogroup', { name: 'Payment method' });
    expect(within(methods).getByRole('radio', { name: 'PhonePe UPI' })).toBeChecked();
    await user.click(within(methods).getByRole('radio', { name: 'Google Pay' }));
    expect(within(methods).getByRole('radio', { name: 'Google Pay' })).toBeChecked();


    await user.click(screen.getByRole('button', { name: /Pay Rs\. 2,398/ }));
    await waitFor(() => expect(location()).toBe('/shop/orders/SO2043'));
    expect(await screen.findByRole('heading', { level: 1, name: '#SO2043' })).toBeInTheDocument();
    expect(screen.getAllByRole('heading', { level: 1 })).toHaveLength(1);
    expect(screen.getByRole('heading', { name: 'Order placed!' })).toBeInTheDocument();
    expect(screen.getByText('Paid Rs. 2,398 with Google Pay')).toBeInTheDocument();
    expect(screen.getByText(/Cyber Towers, HITEC City/)).toBeInTheDocument();
    const track = screen.getByRole('list', { name: 'Order tracking' });
    expect(within(track).getAllByRole('listitem')).toHaveLength(4);
    expect(within(track).getByText('Order placed').closest('li')).toHaveAttribute('aria-current', 'step');
    expect(screen.queryByTestId('bag-badge')).toBeNull();
    expect(screen.getByRole('link', { name: /Continue Shopping/ })).toHaveAttribute('href', '/shop');
    expect(screen.getByRole('link', { name: 'My Orders' })).toHaveAttribute('href', '/account/orders?tab=shop');
  });

  it('redirects /checkout with an empty bag to /cart', async () => {
    const user = userEvent.setup();
    render(
      <ApiProvider api={api}>
        <ThemeProvider theme={theme}>
          <SnackbarProvider>
            <AppStoreProvider>
              <MemoryRouter initialEntries={['/cart']}>
                <BoutiqueSync>
                  <AccountSync>
                    <AppRoutes />
                  </AccountSync>
                </BoutiqueSync>
                <LocationProbe />
                <Link to="/checkout">Go to checkout</Link>
              </MemoryRouter>
            </AppStoreProvider>
          </SnackbarProvider>
        </ThemeProvider>
      </ApiProvider>,
    );
    await user.click(await screen.findByRole('button', { name: 'Remove Pink Embroidered Kurti from bag' }));
    await user.click(screen.getByRole('button', { name: 'Remove Blue Flared Western Dress from bag' }));
    await user.click(screen.getByRole('link', { name: 'Go to checkout' }));
    await waitFor(() => expect(location()).toBe('/cart'));
    expect(await screen.findByRole('heading', { name: 'Your bag is empty' })).toBeInTheDocument();
  });

  it('shows a not-found state for an unknown shop order', async () => {
    renderApp('/shop/orders/SO9999');
    expect(await screen.findByRole('heading', { level: 1, name: 'Order not found' })).toBeInTheDocument();
  });

  it('renders ShopOrderCard as a link to the order', () => {
    const order: ShopOrder = {
      id: 'SO2043',
      lines: [
        { productId: 'pink-embroidered-kurti', name: 'Pink Embroidered Kurti', image: 'pink.jpg', size: 'M', qty: 2, price: 799 },
        { productId: 'blue-flared-western', name: 'Blue Flared Western Dress', image: 'blue.jpg', size: 'S', qty: 1, price: 1599 },
      ],
      total: 3197,
      mrpTotal: 6197,
      address: 'Home — Flat 302',
      paidWith: 'PhonePe UPI',
      placedOn: 'Wed, 17 Dec · 10:30 AM',
      status: 'placed',
      stepOn: { placed: 'Wed, 17 Dec · 10:30 AM' },
      cancelReason: null,
      refunded: 0,
      canCancel: true,
    };
    render(
      <MemoryRouter>
        <ShopOrderCard order={order} />
      </MemoryRouter>,
    );
    const link = screen.getByRole('link', { name: 'Order #SO2043, 3 items, Rs. 3,197' });
    expect(link).toHaveAttribute('href', '/shop/orders/SO2043');
    expect(within(link).getByText('#SO2043 · 3 items')).toBeInTheDocument();
    expect(within(link).getByText('Placed')).toBeInTheDocument();
    expect(within(link).getByText('Pink Embroidered Kurti + 1 more')).toBeInTheDocument();
    expect(within(link).getByText('Wed, 17 Dec · 10:30 AM')).toBeInTheDocument();
  });
});
