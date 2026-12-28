import type { setupListeners } from '@reduxjs/toolkit/query';
import { AppState } from 'react-native';

/**
 * RTK Query's "refetch on focus" for a phone: the app coming back to the foreground counts as focus
 * (the browser's window events don't exist here). Passed to <ApiProvider setupListeners>.
 */
export const listenForForeground: NonNullable<Parameters<typeof setupListeners>[1]> = (dispatch, actions) => {
  let last = AppState.currentState;
  const sub = AppState.addEventListener('change', next => {
    if (next === 'active' && last !== 'active') dispatch(actions.onFocus());
    if (next !== 'active' && last === 'active') dispatch(actions.onFocusLost());
    last = next;
  });
  return () => sub.remove();
};
