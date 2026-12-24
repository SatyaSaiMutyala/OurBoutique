import { screen, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { afterEach, describe, expect, it } from 'vitest';
import { DEFAULT_DEMO_TIMELINE, setDemoTimeline } from '../store/demo';
import { renderApp, setViewport, VIEWPORTS } from './renderApp';

afterEach(() => setDemoTimeline(DEFAULT_DEMO_TIMELINE));

describe.each(['phone', 'desktop'] as const)('dress order progress on %s', viewport => {
  it('paid → packed by the boutique → shipped → delivered', async () => {
    setDemoTimeline({ shopStepMs: 400 });
    setViewport(VIEWPORTS[viewport]);
    const user = userEvent.setup();
    renderApp('/checkout');
    await user.click((await screen.findAllByRole('button', { name: /^Pay / }))[0]);
    await waitFor(() => expect(screen.getByTestId('location').getAttribute('data-location')).toBe('/shop/orders/SO2041'));
    expect(await screen.findByText('Order #SO2041 is packed — our delivery partner is picking it up')).toBeInTheDocument();
    expect(await screen.findByText('Order #SO2041 is on the way to you')).toBeInTheDocument();
    expect(await screen.findByText('Order #SO2041 delivered')).toBeInTheDocument();
  });
});
