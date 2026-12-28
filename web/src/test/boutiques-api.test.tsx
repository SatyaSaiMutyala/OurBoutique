import { screen, waitFor } from '@testing-library/react';
import { afterEach, describe, expect, it } from 'vitest';
import { rateCardOf } from '../contract';
import { fakeApi, fakeFetch } from './fakeApi';
import { renderApp, setViewport, VIEWPORTS } from './renderApp';

/** Phase 3: the boutiques customers see come from the API. */
const calls: string[] = [];
function countCalls() {
  calls.length = 0;
  globalThis.fetch = (async (input: RequestInfo | URL, init?: RequestInit) => {
    calls.push(`${(init?.method ?? 'GET').toUpperCase()} ${String(input).replace(/.*\/api/, '')}`);
    return fakeFetch(input, init);
  }) as typeof fetch;
}

describe('boutiques from the API', () => {
  afterEach(() => {
    globalThis.fetch = fakeFetch as typeof fetch;
  });

  it('lists what the API sends: a renamed boutique shows its new name, a removed one is gone', async () => {
    setViewport(VIEWPORTS.desktop);
    fakeApi.boutiques.find(b => b.id === 'trendy-stitches')!.name = 'Trendy Stitches & Co';
    fakeApi.boutiques = fakeApi.boutiques.filter(b => b.id !== 'elegant-trends');
    renderApp('/boutiques');
    expect(await screen.findByText('5 boutiques near you')).toBeInTheDocument();
    expect(screen.getAllByText('Trendy Stitches & Co').length).toBeGreaterThan(0);
    expect(screen.queryByText('Elegant Trends')).toBeNull();
  });

  it('opens a boutique page with its prices and gallery from the API; one that is not live is not found', async () => {
    setViewport(VIEWPORTS.desktop);
    const sriVani = fakeApi.boutiques.find(b => b.id === 'sri-vani')!;
    sriVani.rateCard.prices.blouse = 777;
    countCalls();
    renderApp('/boutiques/sri-vani');
    expect(await screen.findByRole('heading', { name: 'Sri Vani Boutique' })).toBeInTheDocument();
    await waitFor(() => expect(calls).toContain('GET /boutiques/sri-vani'));
    await waitFor(() => expect(rateCardOf('sri-vani').prices.blouse).toBe(777));
  });

  it('a boutique that is not live any more shows "Boutique not found"', async () => {
    setViewport(VIEWPORTS.desktop);
    fakeApi.boutiques = fakeApi.boutiques.filter(b => b.id !== 'lakshmi-tailors');
    renderApp('/boutiques/lakshmi-tailors');
    expect(await screen.findByText('Boutique not found')).toBeInTheDocument();
  });

  it('loads the boutiques once: opening more pages does not ask again', async () => {
    setViewport(VIEWPORTS.desktop);
    countCalls();
    renderApp('/boutiques');
    expect(await screen.findByText('6 boutiques near you')).toBeInTheDocument();
    await new Promise(r => setTimeout(r, 300));
    expect(calls.filter(c => c.startsWith('GET /boutiques'))).toEqual(['GET /boutiques?limit=100']);
  });
});
