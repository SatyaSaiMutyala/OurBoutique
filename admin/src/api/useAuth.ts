import { useCallback } from 'react';
import { useAppDispatch } from '../store/hooks';
import { notify, signIn, signOut } from '../store/slices/ui';
import { api, useLogoutMutation, type LoginResult } from '.';
import { clearSession, loadSession, saveSession } from './session';

/** Keeps the tokens and marks the panel signed in. */
export function useSignIn() {
  const dispatch = useAppDispatch();
  return useCallback(
    (r: LoginResult) => {
      saveSession({ accessToken: r.accessToken, refreshToken: r.refreshToken });
      dispatch(api.util.resetApiState());
      dispatch(signIn(r.account.name));
    },
    [dispatch],
  );
}

/** Ends this browser's session on the server (best effort) and forgets everything loaded. */
export function useSignOut() {
  const dispatch = useAppDispatch();
  const [logout] = useLogoutMutation();
  return useCallback(() => {
    const s = loadSession();
    if (s) void logout({ refreshToken: s.refreshToken });
    clearSession();
    dispatch(signOut());
    dispatch(api.util.resetApiState());
    dispatch(notify({ message: 'You’ve been logged out.', severity: 'info' }));
  }, [dispatch, logout]);
}
