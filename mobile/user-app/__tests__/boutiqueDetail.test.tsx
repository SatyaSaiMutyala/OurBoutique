/**
 * Boutique detail: Photos (explore grid + full-screen viewer) come first, Services second,
 * and the footer CTA goes straight to Choose design (no measurements step).
 */
import { act, fireEvent, screen } from '@testing-library/react-native';
import { getBoutiqueGallery } from '../src/data/boutiqueGallery';
import { setDevice } from './helpers/device';
import { renderApp, settle, stackState } from './helpers/renderApp';

jest.useFakeTimers();
// Whole-app renders; give headroom when the full suite runs in parallel.
jest.setTimeout(30000);

const BOUTIQUE_ID = 'sri-vani';
const PHOTOS = getBoutiqueGallery(BOUTIQUE_ID);

const openBoutique = () => renderApp(stackState('BoutiqueDetail', { boutiqueId: BOUTIQUE_ID }));

async function press(node: Parameters<typeof fireEvent.press>[0]) {
  await fireEvent.press(node);
  await settle();
}

const tab = (name: string) => screen.getByRole('tab', { name });
const tiles = () => screen.getAllByLabelText(/^Open photo \d+ of \d+/);

describe.each(['phone', 'tablet'] as const)('boutique detail on %s', device => {
  beforeEach(() => setDevice(device));

  it('has 9–12 gallery photos for every boutique', () => {
    for (const id of ['sri-vani', 'ritu-designer-studio', 'manju-fashion-hub', 'trendy-stitches', 'elegant-trends']) {
      const photos = getBoutiqueGallery(id);
      expect(photos.length).toBeGreaterThanOrEqual(9);
      expect(photos.length).toBeLessThanOrEqual(12);
    }
  });

  it('opens on the Photos tab, first in the tab bar, with the gallery tiles', async () => {
    const view = await openBoutique();
    const labels = screen.getAllByRole('tab').map(t => t.props.accessibilityLabel);
    expect(labels).toEqual(['Photos', 'Services', 'Shop', 'Reviews', 'About']);
    expect(tab('Photos').props.accessibilityState).toEqual({ selected: true });

    expect(tiles()).toHaveLength(PHOTOS.length);
    expect(screen.getByLabelText(`Open photo 1 of ${PHOTOS.length}: ${PHOTOS[0].caption}`)).toBeTruthy();
    // Services are not listed until their tab is chosen.
    expect(screen.queryByLabelText('Add Gown')).toBeNull();
    await view.unmount();
  });

  it('opens the tapped photo full screen and closes it', async () => {
    const view = await openBoutique();
    expect(screen.queryByLabelText('Close photo')).toBeNull();

    await press(tiles()[2]);
    expect(screen.getByText(`3 / ${PHOTOS.length}`)).toBeTruthy();
    expect(screen.getAllByText('Sri Vani Boutique').length).toBeGreaterThan(0);
    const list = screen.getByTestId('photo-viewer-list');
    expect(list.props.initialScrollIndex).toBe(2);
    expect(list.props.horizontal).toBe(true);
    expect(list.props.pagingEnabled).toBe(true);

    await press(screen.getByLabelText('Close photo'));
    expect(screen.queryByLabelText('Close photo')).toBeNull();
    expect(screen.queryByText(`3 / ${PHOTOS.length}`)).toBeNull();

    // Android back button (Modal onRequestClose) closes it too.
    await press(tiles()[0]);
    expect(screen.getByText(`1 / ${PHOTOS.length}`)).toBeTruthy();
    await act(async () => screen.getByTestId('photo-viewer').props.onRequestClose());
    expect(screen.queryByLabelText('Close photo')).toBeNull();
    await view.unmount();
  });

  it('adds a service on the Services tab and continues to Choose design', async () => {
    const view = await openBoutique();
    await press(tab('Services'));
    expect(tab('Services').props.accessibilityState).toEqual({ selected: true });

    await press(screen.getByLabelText('Add Gown'));
    expect(screen.getByText(/^3 items · Sri Vani/)).toBeTruthy(); // Blouse × 2 (default) + Gown
    expect(screen.queryByText('Add measurements')).toBeNull();

    await press(screen.getByText('Continue'));
    expect(screen.getAllByText('Choose Design').length).toBeGreaterThan(0);
    await view.unmount();
  });

  it('with an empty cart, the Photos CTA leads to the services', async () => {
    const view = await openBoutique();
    await press(tab('Services'));
    await press(screen.getByLabelText('Remove one Blouse'));
    await press(screen.getByLabelText('Remove one Blouse'));
    expect(screen.getByText(/^0 items/)).toBeTruthy();

    // On Services an empty cart is a snackbar error, not navigation.
    await press(screen.getByText('Continue'));
    expect(screen.getByText('Add at least one service to continue')).toBeTruthy();
    expect(screen.queryAllByText('Reference photo')).toHaveLength(0);

    await press(tab('Photos'));
    await press(screen.getByText('Choose services'));
    expect(tab('Services').props.accessibilityState).toEqual({ selected: true });
    expect(screen.getByLabelText('Add Gown')).toBeTruthy();
    await view.unmount();
  });
});
