import { useMemo, useReducer, type ReactNode } from 'react';
import { ShopContext } from './shopContext';
import { initialShopState, shopReducer } from './shopState';

/** "Shop Now" state kept on this device: the bag, saved dresses and preferences (dress orders come from the API). */
export function ShopProvider({ children }: { children: ReactNode }) {
  const [state, dispatch] = useReducer(shopReducer, initialShopState);
  const value = useMemo(() => ({ state, dispatch }), [state]);
  return (
    <ShopContext.Provider value={value}>
      {children}
    </ShopContext.Provider>
  );
}
