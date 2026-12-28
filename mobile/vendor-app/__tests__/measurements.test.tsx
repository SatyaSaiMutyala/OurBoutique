/**
 * Measurements are taken ONLY by the tailor at the home visit:
 *  - requests have none ("Taken at home visit" / "To be measured at visit");
 *  - "Take measurements" validates every person (errors in the snackbar) and stores all 8
 *    values on the order, which moves to awaitingPayment; it can't be submitted twice.
 */
import { fireEvent, screen } from '@testing-library/react-native';
import { setDevice } from './helpers/device';
import { renderApp, settle, stackState } from './helpers/renderApp';
import { MEASUREMENT_FIELDS } from '../src/contract';
import { fakeOrders } from './helpers/fakeOrders';

jest.useFakeTimers();

async function press(label: string | RegExp) {
  const byLabel = screen.queryAllByLabelText(label);
  const nodes = byLabel.length ? byLabel : screen.getAllByText(label);
  await fireEvent.press(nodes[nodes.length - 1]);
  await settle(300);
}

async function type(person: string, values: string[]) {
  for (const [i, field] of MEASUREMENT_FIELDS.entries()) {
    await fireEvent.changeText(screen.getByLabelText(`${person} ${field} in inches`), values[i]);
  }
  await settle(100);
}

const seen = (matcher: string | RegExp) => expect(screen.getAllByText(matcher).length).toBeGreaterThan(0);

/** The visit screen as Verify opens it: with the code the customer showed at the door. */
const visit = (orderId: string) => stackState('CollectFabric', { orderId, code: orderId.replace('MB', 'TV') });

describe('measurements in the partner app', () => {
  beforeEach(() => {
    setDevice('phone');
    // MB1024 starts accepted (and MB1035 too, for its custom design), so the visit screen can be opened directly.
    fakeOrders.list.filter(o => o.id === 'MB1024' || o.id === 'MB1035').forEach(o => (o.status = 'accepted'));
  });

  it('a request has no measurements — the tailor takes them at the visit', async () => {
    fakeOrders.list.find(o => o.id === 'MB1035')!.status = 'request';
    const view = await renderApp(stackState('IncomingOrder', { orderId: 'MB1035' }));
    seen('Taken at home visit');
    expect(screen.queryByText('Shared ✓')).toBeNull();
    await view.unmount();

    const details = await renderApp(stackState('OrderDetails', { orderId: 'MB1035' }));
    seen('To be measured at visit');
    expect(screen.queryByText(/^Bust \d/)).toBeNull();
    await details.unmount();
  });

  it('shows the summary of a measured order and expands to all 8 fields', async () => {
    const view = await renderApp(stackState('OrderDetails', { orderId: 'MB1033' }));
    seen('Bust 34 · Waist 28 · Hip 36');
    seen(/Measured by Lakshmi Devi · Wed, 3 Dec · 12:10 PM/);
    expect(screen.queryByText('Neck depth front')).toBeNull();
    await press(/^Gown for Sneha, .*Show all measurements$/);
    seen('Neck depth front');
    seen('13.5 in');
    await view.unmount();
  });

  it('validates every person before submitting (snackbar, no status change)', async () => {
    const view = await renderApp(visit('MB1024'));
    seen('Take measurements');
    // Names are pre-filled from the booking and editable
    expect(screen.getByLabelText('Person 1 name').props.value).toBe('Priya');
    expect(screen.getByLabelText('Person 2 name').props.value).toBe('Amma');
    seen('0/8 filled');

    await press('Submit & Request Advance');
    seen('Fill all 8 measurements for Priya · 8 left');

    // Six fields typed → "6/8 filled"
    for (const [i, field] of MEASUREMENT_FIELDS.slice(0, 6).entries()) {
      await fireEvent.changeText(screen.getByLabelText(`Priya ${field} in inches`), ['36', '30', '38', '14', '10', '16'][i]);
    }
    await settle(100);
    seen('6/8 filled');
    await press('Submit & Request Advance');
    seen('Fill all 8 measurements for Priya · 2 left');

    // Out of range is reported by field
    await fireEvent.changeText(screen.getByLabelText('Priya Blouse length in inches'), '95');
    await press('Submit & Request Advance');
    seen('Priya: Blouse length must be 1–80 in');

    // An empty name is not allowed
    await fireEvent.changeText(screen.getByLabelText('Person 2 name'), '  ');
    await fireEvent.changeText(screen.getByLabelText('Priya Blouse length in inches'), '14');
    await fireEvent.changeText(screen.getByLabelText('Priya Neck depth front in inches'), '6');
    await press('Submit & Request Advance');
    seen('Enter the name of person 2');
    seen('Take measurements'); // still on the visit screen
    await view.unmount();
  });

  it('steppers move by half an inch', async () => {
    const view = await renderApp(visit('MB1024'));
    const bust = () => screen.getByLabelText('Priya Bust / Chest in inches').props.value;
    await press('Increase Priya Bust / Chest'); // empty → typical start
    expect(bust()).toBe('34');
    await press('Increase Priya Bust / Chest');
    expect(bust()).toBe('34.5');
    await press('Decrease Priya Bust / Chest');
    await press('Decrease Priya Bust / Chest');
    expect(bust()).toBe('33.5');
    await view.unmount();
  });

  it('a custom / bridal design needs the tailor’s price, and the advance follows it', async () => {
    const view = await renderApp(visit('MB1035'));
    seen('Custom design price');
    // ₹1,000 Kurthi Set, no design charge yet: 40% of ₹1,100 (visit fee under ₹1,500)
    seen(/pays 40% \(₹440\) in her app.*rest ₹660 at delivery/);
    await press('Submit & Request Advance');
    seen('Enter your price for Anitha’s custom design');
    await fireEvent.changeText(screen.getByLabelText('Custom design price for Anitha'), '₹1,500');
    await settle(100);
    expect(screen.getByLabelText('Custom design price for Anitha').props.value).toBe('1500');
    // ₹2,500 stitching → home visit free → 40% = ₹1,000
    seen(/pays 40% \(₹1,000\) in her app.*rest ₹1,500 at delivery/);
    await view.unmount();
  });

  it('stores the measurements and asks for the advance', async () => {
    const view = await renderApp(visit('MB1024'));
    await type('Priya', ['36', '30', '38', '14', '10', '16', '14', '6']);
    await fireEvent.changeText(screen.getByLabelText('Person 2 name'), 'Kamala');
    await type('Kamala', ['38.5', '32', '40', '15', '11', '17', '15', '7']);
    seen('✓ Complete');
    seen('2/2 done · inches');

    await press('Submit & Request Advance');
    seen('Advance request of ₹600 sent to Priya');
    seen('Waiting for the advance');
    seen('Bust 36 · Waist 30 · Hip 38');
    seen('Blouse · Kamala');
    seen('Bust 38.5 · Waist 32 · Hip 40');
    seen(/Measured by Lakshmi Devi · Wed, 3 Dec · \d{1,2}:\d{2} AM/); // when the server saved them
    await view.unmount();
  });

  it('cannot be submitted twice', async () => {
    const view = await renderApp(visit('MB1033'));
    await press('Submit & Request Advance');
    seen('Measurements already submitted · order is awaiting payment');
    seen('Take measurements');
    await view.unmount();
  });
});
