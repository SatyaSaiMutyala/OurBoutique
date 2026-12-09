import { createContext, useContext } from 'react';

export type SnackbarTone = 'error' | 'success' | 'info';

export type SnackbarApi = {
  /** Show a message bottom-centre. Backend error messages go through `showError`. */
  show: (message: string, tone?: SnackbarTone) => void;
  showError: (message: string) => void;
  showSuccess: (message: string) => void;
  showInfo: (message: string) => void;
};

export const SnackbarContext = createContext<SnackbarApi | null>(null);

/** Bottom-centre snackbar (errors from the backend are always shown here, never as alerts). */
export function useSnackbar(): SnackbarApi {
  const ctx = useContext(SnackbarContext);
  if (!ctx) throw new Error('SnackbarProvider is missing');
  return ctx;
}
