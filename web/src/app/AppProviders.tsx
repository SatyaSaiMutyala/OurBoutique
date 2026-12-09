import type { ReactNode } from 'react';
import { BrowserRouter } from 'react-router-dom';
import { CssBaseline, ThemeProvider } from '@mui/material';
import { SnackbarProvider } from '../components/feedback';
import { AppStoreProvider } from '../store';
import theme from '../theme';

export default function AppProviders({ children }: { children: ReactNode }) {
  return (
    <ThemeProvider theme={theme}>
      <CssBaseline />
      <SnackbarProvider>
        <AppStoreProvider>
          <BrowserRouter>{children}</BrowserRouter>
        </AppStoreProvider>
      </SnackbarProvider>
    </ThemeProvider>
  );
}
