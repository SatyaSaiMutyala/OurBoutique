/**
 * Phase 3: a signed-in partner's boutique comes from the API — the profile every screen shows, the
 * online switch, prices, gallery uploads, the saved login and logout.
 */
import { fireEvent, screen } from '@testing-library/react-native';
import { fakeApi, partnerOf } from './helpers/fakeApi';
import { renderApp, settle } from './helpers/renderApp';
import { loadSession } from '../src/services/api/session';

jest.useFakeTimers();
jest.setTimeout(30000);

const launchImageLibrary = jest.mocked(jest.requireMock('react-native-image-picker').launchImageLibrary);

async function tap(matcher: string | RegExp) {
  const byLabel = screen.queryAllByLabelText(matcher);
  const nodes = byLabel.length ? byLabel : screen.getAllByText(matcher);
  await fireEvent.press(nodes[nodes.length - 1]);
  await settle();
}
const seen = (matcher: string | RegExp) => expect(screen.getAllByText(matcher).length).toBeGreaterThan(0);

/** Logs in as the approved Sri Vani partner (9876543210). */
async function login() {
  const view = await renderApp();
  await tap('Already a partner? Login');
  await tap('Continue');
  for (const d of '1234') await tap(d);
  await tap('Verify');
  return view;
}

const sriVani = () => partnerOf('9876543210')!.boutique!;

describe('signed-in partner', () => {
  it('shows the boutique from the API and goes offline / online on the server', async () => {
    sriVani().name = 'Sri Vani Couture';
    const view = await login();
    seen('Sri Vani Couture');
    await tap('Online · accepting orders');
    seen('You’re offline · new orders are paused');
    expect(sriVani().online).toBe(false);
    await tap('Offline · paused');
    expect(sriVani().online).toBe(true);
    await view.unmount();
  });

  it('a boutique waiting for approval opens on its set-up checklist', async () => {
    partnerOf('9876543210')!.status = 'pending';
    sriVani().online = false;
    const view = await login();
    seen('Set up your boutique');
    expect(fakeApi.calls).toContain('GET /partner/boutique');
    await view.unmount();
  });

  it('saves prices and uploads gallery photos to the server', async () => {
    const view = await login();
    await tap('Store');
    await tap('Services & prices');
    await tap('Toggle Gown');
    await tap('Save prices');
    seen('Prices saved · customers see them now');
    expect(sriVani().rateCard.prices.gown).toBeUndefined();

    await tap('Shop gallery');
    seen('2 photos · visible to customers');
    launchImageLibrary.mockResolvedValueOnce({ assets: [{ uri: 'file:///trial-room.jpg', type: 'image/jpeg', fileName: 'trial-room.jpg' }] });
    await tap('Add photos');
    seen('Photo added to your gallery');
    seen('3 photos · visible to customers');
    expect(sriVani().gallery).toHaveLength(3);
    expect(fakeApi.calls).toContain('POST /partner/photos');
    await view.unmount();
  });

  it('keeps the login after a restart, and logout forgets it', async () => {
    let view = await login();
    await view.unmount();
    view = await renderApp();
    await settle();
    seen('Today’s schedule');
    expect(screen.queryByText('Register your boutique')).toBeNull();

    await tap('Store');
    await tap('Logout');
    seen('Register your boutique');
    expect(fakeApi.calls).toContain('POST /auth/logout');
    expect(loadSession()).toBeNull();
    await view.unmount();
  });

  it('a rejected partner is told why at login', async () => {
    partnerOf('9876543210')!.status = 'rejected';
    const view = await renderApp();
    await tap('Already a partner? Login');
    await tap('Continue');
    seen('Your boutique wasn’t approved. Please contact our team.');
    seen('Partner login');
    await view.unmount();
  });
});
