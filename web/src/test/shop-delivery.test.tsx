import { act, screen, waitFor, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { describe, expect, it } from 'vitest';
import { dressStep, fakeDresses } from './fakeDresses';
import { renderApp, setViewport, VIEWPORTS } from './renderApp';

const location = () => screen.getByTestId('location').getAttribute('data-location');
const step = (name: string) => within(screen.getByRole('list', { name: 'Order tracking' })).getByText(name).closest('li');

describe.each(['phone', 'desktop'] as const)('dress orders on %s', viewport => {
  it('pays for the bag, then shows the boutique packing it when she comes back (no polling)', async () => {
    setViewport(VIEWPORTS[viewport]);
    const user = userEvent.setup();
    renderApp('/checkout');
    await user.click((await screen.findAllByRole('button', { name: /^Pay / }))[0]!);
    await waitFor(() => expect(location()).toBe('/shop/orders/SO2043'));
    expect(await screen.findByText('Payment successful · Order #SO2043 placed')).toBeInTheDocument();
    expect(step('Order placed')).toHaveAttribute('aria-current', 'step');
    // The stock was taken when the payment went through.
    expect(fakeDresses.dresses.find(d => d.id === 'pink-embroidered-kurti')!.stock).toBe(11);

    dressStep('SO2043', 'packed');
    act(() => void window.dispatchEvent(new Event('focus')));
    await waitFor(() => expect(step('Packed by boutique')).toHaveAttribute('aria-current', 'step'));
    expect(screen.queryByRole('button', { name: 'Cancel order' })).toBeNull();
  });

  it('cancels before the boutique packs it: refunded and back on sale', async () => {
    setViewport(VIEWPORTS[viewport]);
    const user = userEvent.setup();
    renderApp('/checkout');
    await user.click((await screen.findAllByRole('button', { name: /^Pay / }))[0]!);
    await waitFor(() => expect(location()).toBe('/shop/orders/SO2043'));
    await user.click(await screen.findByRole('button', { name: 'Cancel order' }));
    await user.click(await screen.findByRole('button', { name: viewport === 'phone' ? 'Yes, cancel' : 'Cancel order' }));
    expect(await screen.findByText('#SO2043 cancelled · ₹2,398 will be refunded.')).toBeInTheDocument();
    expect(await screen.findByRole('heading', { name: 'Order cancelled' })).toBeInTheDocument();
    expect(fakeDresses.dresses.find(d => d.id === 'pink-embroidered-kurti')!.stock).toBe(12);
  });
});
