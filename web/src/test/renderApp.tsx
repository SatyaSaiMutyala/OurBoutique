import { CssBaseline, ThemeProvider } from '@mui/material';
import { ApiProvider } from '@reduxjs/toolkit/query/react';
import { render } from '@testing-library/react';
import { MemoryRouter } from 'react-router-dom';
import { LocationProbe } from './LocationProbe';
import { SnackbarProvider } from '../components/feedback';
import AppRoutes from '../routes/AppRoutes';
import { api } from '../services/api/api';
import { AccountSync } from '../services/account/AccountSync';
import { StartupGate } from '../services/startup/StartupGate';
import { BoutiqueSync } from '../services/boutiques/BoutiqueSync';
import { ConfigSync } from '../services/config/ConfigSync';
import { SeoHead } from '../services/seo/SeoHead';
import { AppStoreProvider } from '../store';
import theme from '../theme';

export const VIEWPORTS = { phone: 360, tablet: 820, laptop: 1280, desktop: 1440 } as const;

export function setViewport(width: number) {
  Object.defineProperty(window, 'innerWidth', { configurable: true, value: width });
  window.matchMedia = (query: string) => {
    const min = /min-width:\s*([\d.]+)px/.exec(query);
    const max = /max-width:\s*([\d.]+)px/.exec(query);
    const matches = (!min || width >= Number(min[1])) && (!max || width <= Number(max[1]));
    return {
      matches,
      media: query,
      onchange: null,
      addListener: () => {},
      removeListener: () => {},
      addEventListener: () => {},
      removeEventListener: () => {},
      dispatchEvent: () => false,
    } as MediaQueryList;
  };
  window.dispatchEvent(new Event('resize'));
}

/** Full app (config from the API, layout, routes, store) at a given URL — like AppProviders. */
export function renderApp(path = '/') {
  return render(
    <ApiProvider api={api}>
      <ThemeProvider theme={theme}>
        <CssBaseline />
        <SnackbarProvider>
          <AppStoreProvider>
            <MemoryRouter initialEntries={[path]}>
              <ConfigSync>
                <BoutiqueSync>
                  <AccountSync>
                    <StartupGate>
                      <SeoHead />
                    </StartupGate>
                    <AppRoutes />
                  </AccountSync>
                </BoutiqueSync>
              </ConfigSync>
              <LocationProbe />
            </MemoryRouter>
          </AppStoreProvider>
        </SnackbarProvider>
      </ThemeProvider>
    </ApiProvider>,
  );
}
