import { ApiProvider } from '@reduxjs/toolkit/query/react';
import { CssBaseline, ThemeProvider } from '@mui/material';
import { render, screen, waitFor, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { MemoryRouter } from 'react-router-dom';
import { beforeEach, describe, expect, it } from 'vitest';
import { SnackbarProvider } from '../../components/feedback';
import AppRoutes from '../../routes/AppRoutes';
import { api } from '../../services/api/api';
import { AccountSync } from '../../services/account/AccountSync';
import { StartupGate } from '../../services/startup/StartupGate';
import { BoutiqueSync } from '../../services/boutiques/BoutiqueSync';
import { AppStoreProvider, useShopOrders } from '../../store';
import theme from '../../theme';
import { LocationProbe } from '../LocationProbe';
import { fakeApi } from '../fakeApi';
import { rewardsOf } from '../fakeOrders';
import { renderApp, setViewport, VIEWPORTS } from '../renderApp';

const location = () => screen.getByTestId('location').getAttribute('data-location');
const expectLocation = (path: string) => waitFor(() => expect(location()).toBe(path));
const tabBar = async () => screen.findByTestId('bottom-tab-bar');

/** Places a shop order from the seeded bag (test-only trigger outside the routes). */
function PlaceShopOrder() {
  const { placeOrder } = useShopOrders();
  return (
    <button type="button" onClick={() => void placeOrder(fakeApi.customers[0]!.addresses[0]!.id, 'UPI')}>
      test: place shop order
    </button>
  );
}

function renderWithShopOrderTrigger(path: string) {
  return render(
    <ApiProvider api={api}>
      <ThemeProvider theme={theme}>
        <CssBaseline />
        <SnackbarProvider>
          <AppStoreProvider>
            <MemoryRouter initialEntries={[path]}>
              <BoutiqueSync>
                <AccountSync>
                  <AppRoutes />
                  <StartupGate>
                    <PlaceShopOrder />
                  </StartupGate>
                </AccountSync>
              </BoutiqueSync>
              <LocationProbe />
            </MemoryRouter>
          </AppStoreProvider>
        </SnackbarProvider>
      </ThemeProvider>
    </ApiProvider>,
  );
}

describe('phone UI · account, login & 404', () => {
  beforeEach(() => setViewport(VIEWPORTS.phone));

  it('My Account tab root: logo header, profile card, tiles, menu, logout pill and tab bar', async () => {
    const user = userEvent.setup();
    renderApp('/account');

    expect(await screen.findByRole('heading', { level: 1, name: 'My Account' })).toBeInTheDocument();
    expect(screen.getAllByRole('heading', { level: 1 })).toHaveLength(1);
    expect(screen.queryByRole('button', { name: 'Back' })).toBeNull();
    expect(screen.getByRole('heading', { level: 2, name: 'Priya Sharma' })).toBeInTheDocument();
    expect(screen.getByText('+91 98765 43210')).toBeInTheDocument();
    expect(screen.getByRole('link', { name: 'Edit profile' })).toHaveAttribute('href', '/account/addresses');
    expect(screen.getByRole('link', { name: /Saved addresses/ })).toHaveAttribute('href', '/account/addresses');
    expect(screen.getByRole('link', { name: 'Logout' })).toHaveAttribute('href', '/logout');

    // My Bag row shows the bag count and opens the bag.
    expect(screen.getByRole('link', { name: 'My Bag, 2 items' })).toHaveAttribute('href', '/cart');

    const shortcuts = screen.getByRole('navigation', { name: 'Shortcuts' });
    expect(within(shortcuts).getByRole('link', { name: 'Rewards' })).toHaveAttribute('href', '/account/rewards');

    const bar = await tabBar();
    expect(within(bar).getByRole('link', { name: 'My Account' })).toHaveAttribute('aria-current', 'page');

    await user.click(within(shortcuts).getByRole('link', { name: 'Orders' }));
    await expectLocation('/account/orders');
    expect(await screen.findByRole('heading', { level: 1, name: 'My Orders' })).toBeInTheDocument();
    expect(within(await tabBar()).getByRole('link', { name: 'My Account' })).toHaveAttribute('aria-current', 'page');

    await user.click(within(await tabBar()).getByRole('link', { name: 'Tailoring' }));
    await expectLocation('/tailoring');
  });

  it('settings rows work: notifications toggle, language and privacy explain themselves', async () => {
    const user = userEvent.setup();
    renderApp('/account');
    await user.click(await screen.findByRole('button', { name: 'Notifications, on' }));
    expect(await screen.findByText('Order updates turned off · you still see them in the app.')).toBeInTheDocument();
    expect(screen.getByRole('button', { name: 'Notifications, off' })).toHaveTextContent('Order updates on your phone off');
    expect(fakeApi.customers[0]!.pushOn).toBe(false);
    await user.click(screen.getByRole('button', { name: /Language/ }));
    expect(await screen.findByText(/Telugu and Hindi are coming soon/)).toBeInTheDocument();
    await user.click(screen.getByRole('button', { name: /Privacy & security/ }));
    expect(await screen.findByText(/Your number stays private/)).toBeInTheDocument();
    expect(screen.queryByText('Coming soon')).toBeNull();
  });

  it('My Orders · Tailoring filters orders and links cards to tracking and payment', async () => {
    const user = userEvent.setup();
    renderApp('/account/orders');

    expect(await screen.findByRole('heading', { level: 1, name: 'My Orders' })).toBeInTheDocument();
    expect(screen.getAllByRole('heading', { level: 1 })).toHaveLength(1);
    expect(screen.getByRole('button', { name: 'Back' })).toBeInTheDocument();
    expect(await tabBar()).toBeInTheDocument();
    expect(screen.getByRole('tab', { name: 'Tailoring' })).toHaveAttribute('aria-selected', 'true');
    expect(screen.getByRole('tabpanel')).toHaveAttribute('aria-labelledby', screen.getByRole('tab', { name: 'Tailoring' }).id);
    expect(screen.getByRole('link', { name: /Pay ₹[\d,]+ order MB1039/ })).toHaveAttribute('href', '/orders/MB1039/pay');
    expect(screen.getByRole('link', { name: 'View my measurements' })).toHaveAttribute('href', '/account/measurements');

    await user.click(screen.getByRole('tab', { name: 'Completed' }));
    expect(screen.getByRole('tab', { name: 'Completed' })).toHaveAttribute('aria-selected', 'true');
    expect(screen.queryByText('#MB1024')).toBeNull();
    expect(screen.getByText('#MB0987')).toBeInTheDocument();

    await user.click(screen.getByRole('tab', { name: /^All$/ }));
    await user.click(screen.getByRole('link', { name: /order #MB1024/ }));
    await expectLocation('/orders/MB1024');
  });

  it('My Orders · Shop shows past dress orders, then newly placed ones', async () => {
    const user = userEvent.setup();
    renderWithShopOrderTrigger('/account/orders');

    await user.click(await screen.findByRole('tab', { name: 'Shop' }));
    await expectLocation('/account/orders?tab=shop');
    expect(screen.getByRole('tab', { name: 'Shop' })).toHaveAttribute('aria-selected', 'true');
    const panel = screen.getByRole('tabpanel');
    expect(within(panel).getByRole('link', { name: /Order #SO2038/ })).toHaveAttribute('href', '/shop/orders/SO2038');

    await user.click(screen.getByRole('button', { name: 'test: place shop order' }));
    await waitFor(() => expect(within(panel).queryByRole('link', { name: /Order #SO2043/ })).not.toBeNull());
    const links = within(screen.getByRole('region', { name: 'Dress orders' })).getAllByRole('link');
    expect(links.some(a => a.getAttribute('href') === '/shop/orders/SO2043')).toBe(true);

    // Tailoring tab still lists the stitching orders.
    await user.click(screen.getByRole('tab', { name: 'Tailoring' }));
    await expectLocation('/account/orders');
    expect(screen.getByText('#MB1024')).toBeInTheDocument();
  });

  it('?tab=shop opens the Shop tab directly', async () => {
    renderApp('/account/orders?tab=shop');
    expect(await screen.findByRole('tab', { name: 'Shop' })).toHaveAttribute('aria-selected', 'true');
    expect(screen.getByRole('link', { name: /Order #SO2038/ })).toHaveAttribute('href', '/shop/orders/SO2038');
  });

  it('rewards section reveals a scratch card (from the server) and adds it to her rewards', async () => {
    // She rated MB1024: the server gave her a card she hasn't scratched yet.
    rewardsOf('cus-priya').cards.unshift({ id: 'sc-MB1024', orderId: 'MB1024', amount: 0, scratched: false, createdAt: '2026-12-24T10:00:00.000Z' });
    const user = userEvent.setup();
    renderApp('/account/rewards');
    expect(await screen.findByRole('heading', { level: 1, name: 'Rewards' })).toBeInTheDocument();
    expect(screen.getByRole('group', { name: 'Refer code: PRIYA100' })).toBeInTheDocument();
    expect(await screen.findByRole('group', { name: 'To scratch: 1' })).toBeInTheDocument();
    await user.click(screen.getByRole('button', { name: /Tap to scratch, from order #MB1024/ }));
    expect(await screen.findByText('You won ₹75 · it comes off your next booking.')).toBeInTheDocument();
    expect(await screen.findByRole('group', { name: 'Total won: ₹200' })).toBeInTheDocument();
    expect(screen.getByRole('group', { name: '₹75 Off next booking' })).toBeInTheDocument();
  });

  it('measurements page shows what the tailor took, read-only, with links to the order', async () => {
    const user = userEvent.setup();
    renderApp('/account/measurements');
    expect(await screen.findByRole('heading', { level: 1, name: 'My measurements' })).toBeInTheDocument();
    expect(screen.getByText('2 people · taken by your tailor')).toBeInTheDocument();
    const priya = screen.getByRole('region', { name: "Priya's measurements" });
    const amma = screen.getByRole('region', { name: "Amma's measurements" });
    expect(within(priya).getAllByRole('term')).toHaveLength(8);
    expect(within(priya).getByText('Bust / Chest').nextElementSibling).toHaveTextContent('36 in');
    expect(within(amma).getByText('Waist').nextElementSibling).toHaveTextContent('32 in');
    expect(within(amma).getByText(/Taken by Lakshmi Devi at your home visit on Wed, 3 Dec · 4:30 PM/)).toBeInTheDocument();
    expect(screen.queryByRole('button', { name: /Edit|Add person/ })).toBeNull();
    await user.click(within(priya).getByRole('link', { name: 'order #MB1024' }));
    await expectLocation('/orders/MB1024');
  });

  it.each([
    ['addresses', 'Saved addresses', /Edit Home address/],
    ['payments', 'Payment methods', /Remove PhonePe UPI/],
    ['help', 'Help & support', /Do I pay anything when I book\?/],
  ])('renders the %s section as a pushed screen with one h1', async (section, title, control) => {
    renderApp(`/account/${section}`);
    expect(await screen.findByRole('heading', { level: 1, name: title })).toBeInTheDocument();
    expect(screen.getAllByRole('heading', { level: 1 })).toHaveLength(1);
    expect(screen.getByRole('button', { name: 'Back' })).toBeInTheDocument();
    expect(screen.getByRole('button', { name: control })).toBeInTheDocument();
    expect(await tabBar()).toBeInTheDocument();
  });

  it('adds a UPI ID with snackbar validation', async () => {
    const user = userEvent.setup();
    renderApp('/account/payments');
    await user.click(await screen.findByRole('button', { name: /Add UPI ID/ }));
    const input = screen.getByLabelText('UPI ID');
    await user.type(input, 'nope');
    await user.click(screen.getByRole('button', { name: /Verify & save/ }));
    expect(await screen.findByText(/Enter a valid UPI ID/)).toBeInTheDocument();
    await user.clear(input);
    await user.type(input, 'priya@okaxis');
    await user.click(screen.getByRole('button', { name: /Verify & save/ }));
    expect(await screen.findByText('priya@okaxis saved')).toBeInTheDocument();
  });

  it('unknown account sections fall back to My Account', async () => {
    renderApp('/account/nope');
    expect(await screen.findByRole('heading', { level: 1, name: 'My Account' })).toBeInTheDocument();
    await expectLocation('/account');
  });

  it('logout → protected page → login with OTP → back to the protected page', async () => {
    const user = userEvent.setup();
    renderApp('/account');

    await user.click(await screen.findByRole('link', { name: 'Logout' }));
    await expectLocation('/');
    expect(await screen.findByText('You’re logged out')).toBeInTheDocument();

    await user.click(within(await tabBar()).getByRole('link', { name: 'My Account' }));
    await expectLocation('/login?next=%2Faccount');
    expect(await screen.findByRole('heading', { level: 1, name: 'Welcome back' })).toBeInTheDocument();
    expect(screen.getAllByRole('heading', { level: 1 })).toHaveLength(1);
    expect(screen.queryByTestId('bottom-tab-bar')).toBeNull();

    // Validation errors go to the snackbar.
    await user.click(screen.getByRole('button', { name: 'Continue' }));
    expect(await screen.findByText('Enter a valid 10-digit mobile number')).toBeInTheDocument();

    const phone = screen.getByLabelText('Mobile number');
    expect(phone).toHaveAttribute('inputmode', 'numeric');
    await user.type(phone, '9876543210');
    expect(phone).toHaveValue('98765 43210');
    await user.click(screen.getByRole('button', { name: 'Continue' }));

    expect(await screen.findByRole('heading', { level: 1, name: 'Verify OTP' })).toBeInTheDocument();
    expect(screen.getByText('Code sent to +91 98765 43210')).toBeInTheDocument();
    expect(screen.getByText(/Demo OTP:/)).toBeInTheDocument();
    const otp = screen.getByLabelText('4-digit one-time password');
    expect(otp).toHaveAttribute('autocomplete', 'one-time-code');

    await user.type(otp, '1111');
    await user.click(screen.getByRole('button', { name: 'Verify' }));
    expect(await screen.findByText('That code isn’t right. 2 tries left.')).toBeInTheDocument();
    expect(otp).toHaveValue('');

    // "Change number" goes back to the phone step with the number kept.
    await user.click(screen.getByRole('button', { name: 'Change number' }));
    expect(await screen.findByRole('heading', { level: 1, name: 'Welcome back' })).toBeInTheDocument();
    expect(screen.getByLabelText('Mobile number')).toHaveValue('98765 43210');
    await user.click(screen.getByRole('button', { name: 'Continue' }));

    await user.type(await screen.findByLabelText('4-digit one-time password'), '1234');
    await user.click(screen.getByRole('button', { name: 'Verify' }));
    await expectLocation('/account');
    expect(await screen.findByRole('heading', { level: 1, name: 'My Account' })).toBeInTheDocument();
    expect(await screen.findByText('Welcome back, Priya!')).toBeInTheDocument();
  });

  it('a new number signs up: OTP → name → signed in with that name', async () => {
    const user = userEvent.setup();
    localStorage.clear();
    renderApp('/login?next=%2Faccount');
    await user.type(await screen.findByLabelText('Mobile number'), '9000012345');
    await user.click(screen.getByRole('button', { name: 'Continue' }));
    await user.type(await screen.findByLabelText('4-digit one-time password'), '1234');
    await user.click(screen.getByRole('button', { name: 'Verify' }));
    expect(await screen.findByRole('heading', { level: 1, name: 'What should we call you?' })).toBeInTheDocument();
    await user.click(screen.getByRole('button', { name: 'Continue' }));
    expect(await screen.findByText('Enter your name (at least 2 letters)')).toBeInTheDocument();
    await user.type(screen.getByLabelText('Your name'), 'Kavya Nair');
    await user.click(screen.getByRole('button', { name: 'Continue' }));
    await expectLocation('/account');
    expect(await screen.findByText('Welcome, Kavya!')).toBeInTheDocument();
    expect(await screen.findByText('Kavya Nair')).toBeInTheDocument();
  });

  it('an unknown route shows the app-styled 404', async () => {
    renderApp('/no-such-page');
    expect(await screen.findByRole('heading', { level: 1, name: 'Page not found' })).toBeInTheDocument();
    expect(screen.getAllByRole('heading', { level: 1 })).toHaveLength(1);
    expect(screen.getByRole('link', { name: /Go home/ })).toHaveAttribute('href', '/');
    expect(screen.getByRole('link', { name: /Find a tailor/ })).toHaveAttribute('href', '/tailoring');
    expect(screen.getByTestId('mobile-shell')).toBeInTheDocument();
  });
});
