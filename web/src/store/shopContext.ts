import { createContext, useContext, type Dispatch } from 'react';
import type { ShopAction, ShopState } from './shopState';

export const ShopContext = createContext<{ state: ShopState; dispatch: Dispatch<ShopAction> } | null>(null);

export function useShopStore() {
  const ctx = useContext(ShopContext);
  if (!ctx) throw new Error('useShopStore must be used inside <ShopProvider>');
  return ctx;
}
