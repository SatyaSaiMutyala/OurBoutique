import { useMemo, useReducer, type ReactNode } from 'react';
import { DemoShopDelivery } from './DemoShopDelivery';
import { ShopContext } from './shopContext';
import { initialShopState, shopReducer } from './shopState';

/** "Shop Now" state: bag (cart) and placed shop orders. In memory until the backend exists. */
export function ShopProvider({ children }: { children: ReactNode }) {
  const [state, dispatch] = useReducer(shopReducer, initialShopState);
  const value = useMemo(() => ({ state, dispatch }), [state]);
  return (
    <ShopContext.Provider value={value}>
      <DemoShopDelivery />
      {children}
    </ShopContext.Provider>
  );
}
