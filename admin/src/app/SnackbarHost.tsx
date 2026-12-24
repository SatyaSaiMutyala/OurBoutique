import { Alert, Snackbar, type SnackbarCloseReason } from '@mui/material';
import { useAppDispatch, useAppSelector } from '../store/hooks';
import { closeSnackbar } from '../store/slices/ui';

/** Errors and warnings stay longer so they can be read. */
const DURATION = { success: 3500, info: 4000, warning: 6000, error: 6000 } as const;

/** One message at a time at the bottom centre: results of admin actions and (later) friendly API errors. */
export function SnackbarHost() {
  const snackbar = useAppSelector(s => s.ui.snackbar);
  const dispatch = useAppDispatch();
  const severity = snackbar?.severity ?? 'success';
  const close = (_?: unknown, reason?: SnackbarCloseReason) => {
    if (reason === 'clickaway') return; // a click elsewhere on the page must not hide an error
    dispatch(closeSnackbar());
  };
  return (
    <Snackbar key={snackbar?.key} open={!!snackbar} autoHideDuration={DURATION[severity]} onClose={close} anchorOrigin={{ vertical: 'bottom', horizontal: 'center' }}>
      <Alert onClose={() => close()} severity={severity} variant="filled" role="alert" sx={{ fontWeight: 600, maxWidth: 560, alignItems: 'center' }}>
        {snackbar?.message}
      </Alert>
    </Snackbar>
  );
}
