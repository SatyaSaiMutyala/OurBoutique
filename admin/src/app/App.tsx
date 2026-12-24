import { CssBaseline, ThemeProvider } from '@mui/material';
import { useState } from 'react';
import { Provider } from 'react-redux';
import { BrowserRouter } from 'react-router-dom';
import { makeStore } from '../store';
import theme from '../theme';
import { AppRoutes } from './AppRoutes';
import { SnackbarHost } from './SnackbarHost';

export default function App() {
  const [store] = useState(makeStore);
  return (
    <Provider store={store}>
      <ThemeProvider theme={theme}>
        <CssBaseline />
        <BrowserRouter>
          <AppRoutes />
        </BrowserRouter>
        <SnackbarHost />
      </ThemeProvider>
    </Provider>
  );
}
