import { createContext, useContext, type Dispatch } from 'react';
import type { Action, State } from './state';

export type Store = { state: State; dispatch: Dispatch<Action> };

export const StoreContext = createContext<Store | null>(null);

export function useStore(): Store {
  const ctx = useContext(StoreContext);
  if (!ctx) throw new Error('AppStoreProvider is missing');
  return ctx;
}
