/**
 * Phase 3: the boutiques come from the API — the list shows the ones the admin approved, a boutique's
 * page shows its uploaded photos, and one that isn't live any more is "not found".
 */
import { screen } from '@testing-library/react-native';
import { fakeApi } from './helpers/fakeApi';
import { renderApp, stackState, tabState } from './helpers/renderApp';

jest.useFakeTimers();
jest.setTimeout(30000);

const boutique = (id: string) => fakeApi.boutiques.find(b => b.id === id)!;

describe('boutiques from the API', () => {
  it('lists the boutiques the API sends — a new one shows, a removed one is gone', async () => {
    fakeApi.boutiques = fakeApi.boutiques.filter(b => b.id !== 'trendy-stitches');
    fakeApi.boutiques.unshift({ ...boutique('sri-vani'), id: 'navya-designs', name: 'Navya Designs', distanceKm: 0.4, gallery: [] });
    const view = await renderApp(tabState('Boutiques'));
    expect(screen.getAllByText('Navya Designs').length).toBeGreaterThan(0);
    expect(screen.queryByText('Trendy Stitches')).toBeNull();
    expect(fakeApi.calls).toContain('GET /boutiques');
    await view.unmount();
  });

  it('shows the photos the boutique uploaded on its page', async () => {
    boutique('sri-vani').gallery = [{ id: 'up-1', url: 'https://photos.example.com/peacock.jpg', caption: 'Peacock maggam' }];
    const view = await renderApp(stackState('BoutiqueDetail', { boutiqueId: 'sri-vani' }));
    expect(screen.getByLabelText('Open photo 1 of 1: Peacock maggam')).toBeTruthy();
    expect(fakeApi.calls).toContain('GET /boutiques/sri-vani');
    await view.unmount();
  });

  it('a boutique that is not live any more is not found', async () => {
    fakeApi.boutiques = fakeApi.boutiques.filter(b => b.id !== 'elegant-trends');
    const view = await renderApp(stackState('BoutiqueDetail', { boutiqueId: 'elegant-trends' }));
    expect(screen.getByText('We couldn’t find this boutique')).toBeTruthy();
    await view.unmount();
  });

  it('when the server can’t be reached, says so and shows no boutiques', async () => {
    fakeApi.down = true;
    const view = await renderApp(tabState('Boutiques'));
    expect(screen.getAllByText(/We can’t reach our servers right now/).length).toBeGreaterThan(0);
    expect(screen.queryByText('Sri Vani Boutique')).toBeNull();
    await view.unmount();
  });
});
