import type { ReactNode } from 'react';
import { ApiProvider } from '@reduxjs/toolkit/query/react';
import { BrowserRouter } from 'react-router-dom';
import { CssBaseline, ThemeProvider } from '@mui/material';
import { SnackbarProvider } from '../components/feedback';
import { api } from '../services/api/api';
import { AccountSync } from '../services/account/AccountSync';
import { BoutiqueSync } from '../services/boutiques/BoutiqueSync';
import { ConfigSync } from '../services/config/ConfigSync';
import { AppStoreProvider } from '../store';
import theme from '../theme';

export default function AppProviders({ children }: { children: ReactNode }) {
  return (
    <ApiProvider api={api}>
      <ThemeProvider theme={theme}>
        <CssBaseline />
        <SnackbarProvider>
          <AppStoreProvider>
            <BrowserRouter>
              <ConfigSync>
                <BoutiqueSync>
                  <AccountSync>{children}</AccountSync>
                </BoutiqueSync>
              </ConfigSync>
            </BrowserRouter>
          </AppStoreProvider>
        </SnackbarProvider>
      </ThemeProvider>
    </ApiProvider>
  );
}
