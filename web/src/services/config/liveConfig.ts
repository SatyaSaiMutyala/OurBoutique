import { useSyncExternalStore } from 'react';
import { applyAppConfig, type AppConfig } from '../../contract';
import { syncSupport } from '../../data/account';
import { syncLooks } from '../../data/looks';
import { syncShopCategories } from '../../data/shop';

/**
 * Puts the admin's values into the shared contract (prices, advance %, services…) and tells the
 * pages to re-render. Only when something really changed, so a repeat answer does nothing.
 */
let applied = '';
let version = 0;
const listeners = new Set<() => void>();

export function applyConfig(config: AppConfig) {
  const key = JSON.stringify(config);
  if (key === applied) return false;
  applied = key;
  applyAppConfig(config);
  // The website's own lists built from the admin's content (looks, shop tiles, support links).
  syncLooks();
  syncShopCategories();
  syncSupport();
  version += 1;
  listeners.forEach(l => l());
  return true;
}

const subscribe = (l: () => void) => {
  listeners.add(l);
  return () => listeners.delete(l);
};

/** Re-renders the calling page when new settings or services arrive. */
export const useConfigVersion = () => useSyncExternalStore(subscribe, () => version, () => version);
