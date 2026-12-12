/**
 * Measurements are taken only by the tailor at the home visit (contract `measurements.ts`):
 * shown on the order after the visit and, read-only, under Account → My measurements.
 */
import { fireEvent, screen } from '@testing-library/react-native';
import { CUSTOMER_MEASUREMENTS, measurementSummary } from '../src/contract';
import { setDevice } from './helpers/device';
import { renderApp, settle, stackState, tabState } from './helpers/renderApp';

jest.useFakeTimers();

async function tap(matcher: string | RegExp) {
  const byLabel = screen.queryAllByLabelText(matcher);
  const nodes = byLabel.length ? byLabel : screen.getAllByText(matcher);
  await fireEvent.press(nodes[nodes.length - 1]);
  await settle();
}

const seen = (matcher: string | RegExp) => expect(screen.getAllByText(matcher).length).toBeGreaterThan(0);
const unseen = (matcher: string | RegExp) => expect(screen.queryAllByText(matcher)).toHaveLength(0);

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
    seen(measurementSummary(PRIYA.values));
    seen(measurementSummary(AMMA.values));
    unseen('Your tailor takes measurements at the home visit');

    await tap('Show all');
    seen('Neck depth front');
    seen('38 in'); // Priya's hip / Amma's bust
    seen('40 in'); // Amma's hip
    await view.unmount();
  });

  it('Track MB1031 (visit not done yet) shows the home-visit note instead', async () => {
    const view = await renderApp(stackState('TrackOrder', { orderId: 'MB1031' }));
    seen('Your tailor takes measurements at the home visit');
    unseen('Your measurements');
    await view.unmount();
  });

  it('Payment says who measured', async () => {
    const view = await renderApp(stackState('Payment', { orderId: 'MB1039' }));
    seen(/Measured by Sunitha on Mon, 8 Dec · 6:20 PM/);
    await view.unmount();
  });

  it('My measurements lists the latest per person, read-only', async () => {
    const view = await renderApp(stackState('MyMeasurements'));
    seen('My measurements');
    seen('2 people · taken by your tailor');
    seen('Taken by Lakshmi Devi at your home visit on Wed, 3 Dec · 4:30 PM');
    seen('Bust / Chest');
    seen('36 in');
    seen('From order #MB1024');
    // Nothing to add or edit.
    unseen(/^Edit/);
    unseen(/^Add/);
    expect(screen.queryAllByLabelText(/edit/i)).toHaveLength(0);

    await tap('View order MB1024');
    seen('#MB1024');
    await view.unmount();
  });

  it('opens My measurements from Home, Account and the Orders strip', async () => {
    let view = await renderApp(tabState('Home'));
    await tap('My\nmeasurements');
    seen('2 people · taken by your tailor');
    await view.unmount();

    view = await renderApp(tabState('Account'));
    await tap('Sizes');
    seen('2 people · taken by your tailor');
    await view.unmount();

    view = await renderApp(tabState('Orders'));
    seen('Priya, Amma · taken by your tailor');
    await tap('View my measurements');
    seen('2 people · taken by your tailor');
    await view.unmount();
  });
});
