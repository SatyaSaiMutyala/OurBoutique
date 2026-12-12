import { screen, waitFor, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { beforeEach, describe, expect, it } from 'vitest';
import { renderApp, setViewport, VIEWPORTS } from '../renderApp';

const location = () => screen.getByTestId('location').getAttribute('data-location');
const expectLocation = (path: string) => waitFor(() => expect(location()).toBe(path));
const tabBar = async () => screen.findByTestId('bottom-tab-bar');

describe('phone UI · account, login & 404', () => {
  beforeEach(() => setViewport(VIEWPORTS.phone));

  it('account tab root shows the app header, menu and bottom tab bar; tabs navigate', async () => {
    const user = userEvent.setup();
    renderApp('/account');

    expect(await screen.findByRole('heading', { level: 1, name: 'Priya Sharma' })).toBeInTheDocument();
    expect(screen.getByText('+91 98765 43210')).toBeInTheDocument();
    expect(screen.getByRole('link', { name: /Saved addresses/ })).toHaveAttribute('href', '/account/addresses');
    expect(screen.getByRole('link', { name: /Logout/ })).toHaveAttribute('href', '/logout');

    const bar = await tabBar();
    await user.click(within(bar).getByRole('link', { name: 'Orders' }));
    await expectLocation('/account/orders');
    expect(await screen.findByRole('heading', { level: 1, name: 'My orders' })).toBeInTheDocument();
    expect(within(await tabBar()).getByRole('link', { name: 'Orders' })).toHaveAttribute('aria-current', 'page');

    await user.click(within(await tabBar()).getByRole('link', { name: 'Rewards' }));
    await expectLocation('/account/rewards');
    expect(await screen.findByRole('heading', { level: 1, name: 'Rewards' })).toBeInTheDocument();
    expect(screen.getByRole('group', { name: 'Refer code: PRIYA100' })).toBeInTheDocument();

    await user.click(within(await tabBar()).getByRole('link', { name: 'Account' }));
    await expectLocation('/account');
    expect(await screen.findByRole('heading', { level: 1, name: 'Priya Sharma' })).toBeInTheDocument();

    await user.click(within(await tabBar()).getByRole('link', { name: 'Book stitching' }));
    await expectLocation('/boutiques');
  });

  it('"Coming soon" menu rows use the snackbar', async () => {
    const user = userEvent.setup();
    renderApp('/account');
    await user.click(await screen.findByRole('button', { name: /Notifications/ }));
    expect(await screen.findByText('Coming soon')).toBeInTheDocument();
  });

  it('orders tab filters orders and links cards to tracking and payment', async () => {
    const user = userEvent.setup();
    renderApp('/account/orders');

    expect(await screen.findByRole('heading', { level: 1, name: 'My orders' })).toBeInTheDocument();
    expect(await tabBar()).toBeInTheDocument();
    expect(screen.getByRole('link', { name: /Pay ₹[\d,]+ order MB1039/ })).toHaveAttribute('href', '/orders/MB1039/pay');

    await user.click(screen.getByRole('tab', { name: 'Completed' }));
    expect(screen.getByRole('tab', { name: 'Completed' })).toHaveAttribute('aria-selected', 'true');
    expect(screen.queryByText('#MB1024')).toBeNull();
    expect(screen.getByText('#MB0987')).toBeInTheDocument();

    await user.click(screen.getByRole('tab', { name: /^All$/ }));
    await user.click(screen.getByRole('link', { name: /order #MB1024/ }));
    await expectLocation('/orders/MB1024');
  });

  it('rewards tab reveals a scratch card', async () => {
    const user = userEvent.setup();
    renderApp('/account/rewards');
    await user.click(await screen.findByRole('button', { name: /Tap to scratch, from order #MB1024/ }));
    expect(await screen.findByText(/You won ₹50 cashback!/)).toBeInTheDocument();
    expect(await screen.findByRole('group', { name: 'Total won: ₹175' })).toBeInTheDocument();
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
    expect(screen.queryByTestId('bottom-tab-bar')).toBeNull();
    await user.click(within(priya).getByRole('link', { name: 'order #MB1024' }));
    await expectLocation('/orders/MB1024');
  });

  it.each([
    ['addresses', 'Saved addresses', /Edit Home address/],
    ['payments', 'Payment methods', /Remove PhonePe UPI/],
    ['help', 'Help & support', /Do I pay anything when I book\?/],
  ])('renders the %s section as a pushed app screen', async (section, title, control) => {
    renderApp(`/account/${section}`);
    expect(await screen.findByRole('heading', { level: 1, name: title })).toBeInTheDocument();
    expect(screen.getAllByRole('heading', { level: 1 })).toHaveLength(1);
    expect(screen.getByRole('button', { name: 'Back' })).toBeInTheDocument();
    expect(screen.getByRole('button', { name: control })).toBeInTheDocument();
    expect(screen.queryByTestId('bottom-tab-bar')).toBeNull();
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

  it('unknown account sections fall back to the account tab', async () => {
    renderApp('/account/nope');
    expect(await screen.findByRole('heading', { level: 1, name: 'Priya Sharma' })).toBeInTheDocument();
    await expectLocation('/account');
  });

  it('logout → protected page → login with OTP → back to the protected page', async () => {
    const user = userEvent.setup();
    renderApp('/account');

    await user.click(await screen.findByRole('link', { name: /Logout/ }));
    await expectLocation('/');
    expect(await screen.findByText('You’re logged out')).toBeInTheDocument();

    await user.click(within(await tabBar()).getByRole('link', { name: 'Orders' }));
    await expectLocation('/login?next=%2Faccount%2Forders');
    expect(await screen.findByRole('heading', { level: 1, name: 'Login or sign up' })).toBeInTheDocument();

    // Validation errors go to the snackbar.
    await user.click(screen.getByRole('button', { name: 'Continue' }));
    expect(await screen.findByText('Enter a valid 10-digit mobile number')).toBeInTheDocument();

    const phone = screen.getByLabelText('Mobile number');
    expect(phone).toHaveAttribute('inputmode', 'numeric');
    await user.type(phone, '9876543210');
    expect(phone).toHaveValue('98765 43210');
    await user.click(screen.getByRole('button', { name: 'Continue' }));

    expect(await screen.findByRole('heading', { level: 1, name: 'Verify number' })).toBeInTheDocument();
    expect(screen.getByText('Code sent to +91 98765 43210')).toBeInTheDocument();
    const otp = screen.getByLabelText('4-digit one-time password');
    expect(otp).toHaveAttribute('autocomplete', 'one-time-code');

    await user.type(otp, '1111');
    await user.click(screen.getByRole('button', { name: 'Verify' }));
    expect(await screen.findByText('Incorrect OTP. Please try again.')).toBeInTheDocument();
    expect(otp).toHaveValue('');

    await user.type(otp, '1234');
    await user.click(screen.getByRole('button', { name: 'Verify' }));
    await expectLocation('/account/orders');
    expect(await screen.findByRole('heading', { level: 1, name: 'My orders' })).toBeInTheDocument();
  });

  it('an unknown route shows the app-styled 404', async () => {
    renderApp('/no-such-page');
    expect(await screen.findByRole('heading', { level: 1, name: 'Page not found' })).toBeInTheDocument();
    expect(screen.getByRole('link', { name: /Go home/ })).toHaveAttribute('href', '/');
    expect(screen.getByTestId('mobile-shell')).toBeInTheDocument();
    expect(screen.queryByTestId('bottom-tab-bar')).toBeNull();
  });
});
