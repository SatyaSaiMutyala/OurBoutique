/**
 * A booking the customer cancelled before the visit shows in the Orders tab's closed group
 * ("Completed") with a grey "Cancelled by customer" pill, and never on the work board.
 */
import { fireEvent, screen } from '@testing-library/react-native';
import { setDevice } from './helpers/device';
import { renderApp, settle, tabState } from './helpers/renderApp';

jest.mock('../src/data/orders', () => {
  const actual = jest.requireActual('../src/data/orders');
  // Anitha cancels her free booking MB1035 before the visit.
  return {
    ...actual,
    seedOrders: actual.seedOrders.map((o: { id: string }) =>
      o.id === 'MB1035' ? { ...o, stage: 'cancelled', respondMins: undefined } : o,
    ),
  };
});

jest.useFakeTimers();

describe('cancelled order', () => {
  beforeEach(() => setDevice('phone'));

  it('is listed with the closed orders, not as new or active', async () => {
    const view = await renderApp(tabState('Orders'));
    // Opens on "New": only MB1024 is still a request.
    expect(screen.getByText('New (1)')).toBeTruthy();
    expect(screen.queryAllByText('Cancelled by customer')).toHaveLength(0);
    await fireEvent.press(screen.getByText(/^Completed \(\d+\)$/));
    await settle();
    expect(screen.getAllByText('Cancelled by customer').length).toBe(1);
    expect(screen.getByLabelText('Order MB1035, Anitha R')).toBeTruthy();
    await view.unmount();
  });

  it('stays off the work board', async () => {
    const view = await renderApp(tabState('Work'));
    expect(screen.queryByLabelText('Order MB1035, Anitha R')).toBeNull();
    await view.unmount();
  });
});
