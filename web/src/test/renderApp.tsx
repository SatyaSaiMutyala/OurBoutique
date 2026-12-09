import { CssBaseline, ThemeProvider } from '@mui/material';
import { render } from '@testing-library/react';
import { MemoryRouter } from 'react-router-dom';
import { LocationProbe } from './LocationProbe';
import { SnackbarProvider } from '../components/feedback';
import AppRoutes from '../routes/AppRoutes';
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

/** Full app (layout + routes + store) at a given URL. */
export function renderApp(path = '/') {
  return render(
    <ThemeProvider theme={theme}>
      <CssBaseline />
      <SnackbarProvider>
        <AppStoreProvider>
          <MemoryRouter initialEntries={[path]}>
            <AppRoutes />
            <LocationProbe />
          </MemoryRouter>
        </AppStoreProvider>
      </SnackbarProvider>
    </ThemeProvider>,
  );
}
