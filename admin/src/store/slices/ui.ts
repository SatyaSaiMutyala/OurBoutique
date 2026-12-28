import { createSlice, type PayloadAction } from '@reduxjs/toolkit';
import { api } from '../../api';
import { loadSession } from '../../api/session';

/** success = done (green) · info = done, but something was turned off/removed (blue) · warning = check this (amber) · error = not done (red). */
export type Severity = 'success' | 'info' | 'warning' | 'error';

type UiState = {
  signedIn: boolean;
  adminName: string;
  snackbar: { key: number; message: string; severity: Severity } | null;
};

/** Signed in when this browser still holds a login (the API checks it on the first call). */
const initialState = (): UiState => ({ signedIn: !!loadSession(), adminName: 'Admin', snackbar: null });

const ui = createSlice({
  name: 'ui',
  initialState,
  reducers: {
    signIn: (s, a: PayloadAction<string>) => {
      s.signedIn = true;
      s.adminName = a.payload;
    },
    signOut: s => {
      s.signedIn = false;
    },
    /** Bottom-centre snackbar: results of admin actions and friendly API errors. */
    notify: (s, a: PayloadAction<{ message: string; severity?: Severity }>) => {
      s.snackbar = { key: (s.snackbar?.key ?? 0) + 1, message: a.payload.message, severity: a.payload.severity ?? 'success' };
    },
    closeSnackbar: s => {
      s.snackbar = null;
    },
  },
  extraReducers: b => {
    b.addMatcher(api.endpoints.me.matchFulfilled, (s, a) => {
      s.adminName = a.payload.name;
    });
  },
});

export const { signIn, signOut, notify, closeSnackbar } = ui.actions;
export default ui.reducer;
