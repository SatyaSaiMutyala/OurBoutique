import { createSlice, type PayloadAction } from '@reduxjs/toolkit';

/** success = done (green) · info = done, but something was turned off/removed (blue) · warning = check this (amber) · error = not done (red). */
export type Severity = 'success' | 'info' | 'warning' | 'error';

type UiState = {
  signedIn: boolean;
  adminName: string;
  snackbar: { key: number; message: string; severity: Severity } | null;
};

const initialState: UiState = { signedIn: true, adminName: 'Admin', snackbar: null };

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
    /** Bottom-centre snackbar. Everything that was done (not warnings or errors) is also written to the activity log. */
    notify: (s, a: PayloadAction<{ message: string; severity?: Severity }>) => {
      s.snackbar = { key: (s.snackbar?.key ?? 0) + 1, message: a.payload.message, severity: a.payload.severity ?? 'success' };
    },
    closeSnackbar: s => {
      s.snackbar = null;
    },
  },
});

export const { signIn, signOut, notify, closeSnackbar } = ui.actions;
export default ui.reducer;
