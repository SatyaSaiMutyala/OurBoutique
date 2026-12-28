import { act, screen } from '@testing-library/react';
import { afterEach, describe, expect, it, vi } from 'vitest';
import { ADVANCE_PCT, APP_SETTINGS, DEFAULT_SERVICES, SERVICE_ITEMS, applyAppConfig, type AppConfig } from '../contract';
import { renderApp, setViewport, VIEWPORTS } from './renderApp';
import { testApi } from './setup';
import { liveSend } from './fakeSocket';

const defaults = (): AppConfig => ({ settings: structuredClone(APP_SETTINGS), services: structuredClone([...DEFAULT_SERVICES]) });

describe('settings and services come from the API (admin → Settings / Services)', () => {
  afterEach(() => {
    testApi.config = defaults();
    applyAppConfig(defaults());
  });

  it('shows the admin’s advance % and new service from the first load', async () => {
    setViewport(VIEWPORTS.desktop);
    testApi.config = defaults();
    testApi.config.settings.advancePct = 50;
    testApi.config.services.push({ id: 'salwar-suit', name: 'Salwar Suit', active: true, subServices: [], designLevels: [] });
    renderApp('/');
    expect(await screen.findByText('Pay 50% after measuring, rest at delivery')).toBeInTheDocument();
    expect(ADVANCE_PCT).toBe(50);
    expect(SERVICE_ITEMS.map(i => i.id)).toContain('salwar-suit');
  });

  it('picks up a change when the customer comes back to the site — no polling', async () => {
    setViewport(VIEWPORTS.desktop);
    testApi.config = defaults();
    renderApp('/');
    expect(await screen.findByText('Pay 40% after measuring, rest at delivery')).toBeInTheDocument();
    testApi.config.settings.advancePct = 50;
    await act(async () => {
      window.dispatchEvent(new Event('focus'));
    });
    expect(await screen.findByText('Pay 50% after measuring, rest at delivery')).toBeInTheDocument();
  });

  it('live: the admin saves a new advance % and the open page shows it (each customer at her own moment)', async () => {
    setViewport(VIEWPORTS.desktop);
    testApi.config = defaults();
    renderApp('/');
    expect(await screen.findByText('Pay 40% after measuring, rest at delivery')).toBeInTheDocument();
    testApi.config.settings.advancePct = 50;
    const spread = vi.spyOn(Math, 'random').mockReturnValue(0);
    try {
      liveSend({ tags: ['config'], everyone: true });
      expect(await screen.findByText('Pay 50% after measuring, rest at delivery')).toBeInTheDocument();
      expect(spread).toHaveBeenCalled();
    } finally {
      spread.mockRestore();
    }
  });

  it('keeps the built-in values and says so when the server can’t be reached', async () => {
    setViewport(VIEWPORTS.desktop);
    const realFetch = globalThis.fetch;
    globalThis.fetch = (async () => {
      throw new TypeError('Failed to fetch');
    }) as typeof fetch;
    try {
      renderApp('/');
      expect(await screen.findByText('We can’t reach our servers right now. Please try again in a moment.')).toBeInTheDocument();
      expect(await screen.findByText('Pay 40% after measuring, rest at delivery')).toBeInTheDocument();
    } finally {
      globalThis.fetch = realFetch;
    }
  });
});
