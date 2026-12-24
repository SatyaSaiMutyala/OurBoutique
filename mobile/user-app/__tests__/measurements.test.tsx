/**
 * Measurements are taken only by the tailor at the home visit (contract `measurements.ts`):
 * shown on the order after the visit and, read-only, under Account → My measurements.
 */
import { screen } from '@testing-library/react-native';
import { CUSTOMER_MEASUREMENTS, measurementRows } from '../src/contract';
import { setDevice } from './helpers/device';
import { renderApp, stackState, tabState } from './helpers/renderApp';
import { seen, tap, unseen } from './helpers/ui';

jest.useFakeTimers();

const PRIYA = CUSTOMER_MEASUREMENTS.MB1024.people[0];
const AMMA = CUSTOMER_MEASUREMENTS.MB1024.people[1];

describe.each(['phone', 'tablet'] as const)('measurements on %s', device => {
  beforeEach(() => setDevice(device));

  it('Track MB1024 shows the tailor’s measurements for Priya and Amma', async () => {
    const view = await renderApp(stackState('TrackOrder', { orderId: 'MB1024' }));
    seen('Your measurements');
    seen('Taken by Lakshmi Devi · Wed, 3 Dec · 4:30 PM');
    expect(screen.getAllByLabelText("Priya's measurements").length).toBeGreaterThan(0);
    expect(screen.getAllByLabelText("Amma's measurements").length).toBeGreaterThan(0);
    unseen(/nothing to measure yourself/);
    // Every value is on the order, for both people.
    for (const row of [...measurementRows(PRIYA.values), ...measurementRows(AMMA.values)]) {
      seen(row.label);
      seen(row.value);
    }
    await view.unmount();
  });

  it('Track MB1031 (visit not done yet) shows the home-visit note instead', async () => {
    const view = await renderApp(stackState('TrackOrder', { orderId: 'MB1031' }));
    seen(/nothing to measure yourself/);
    unseen('Your measurements');
    await view.unmount();
  });

  it('Payment says who measured', async () => {
    const view = await renderApp(stackState('Payment', { orderId: 'MB1039' }));
    seen(/Sunitha.* took your measurements on Mon, 8 Dec · 6:20 PM/);
    await view.unmount();
  });

  it('My measurements lists the latest per person, read-only', async () => {
    const view = await renderApp(stackState('MyMeasurements'));
    seen('My measurements');
    seen('2 people · taken by your tailor');
    seen(/Taken by Lakshmi Devi at your home visit on Wed, 3 Dec · 4:30 PM/);
    seen('Bust / Chest');
    seen('36 in');
    // Nothing to add or edit.
    unseen(/^Edit/);
    unseen(/^Add/);
    expect(screen.queryAllByLabelText(/edit/i)).toHaveLength(0);

    await tap('View order MB1024');
    seen('Order #MB1024');
    await view.unmount();
  });

  it('opens My measurements from Account, the Orders strip and an order', async () => {
    let view = await renderApp(tabState('Account'));
    await tap('Sizes');
    seen('2 people · taken by your tailor');
    await view.unmount();

    view = await renderApp(stackState('Orders'));
    seen('Priya, Amma · taken by your tailor');
    await tap('View my measurements');
    seen('2 people · taken by your tailor');
    await view.unmount();

    view = await renderApp(stackState('TrackOrder', { orderId: 'MB1024' }));
    await tap('My measurements');
    seen('2 people · taken by your tailor');
    await view.unmount();
  });
});
