import { type ComponentType } from 'react';
import { createElement, useSyncExternalStore } from 'react';
import { applyAppConfig, type AppConfig } from '../../contract';

/**
 * Puts the admin's values into the shared contract (prices, advance %, services, slots…) and tells
 * the screens to re-render. Only when something really changed, so a repeat answer does nothing.
 */
let applied = '';
let version = 0;
const listeners = new Set<() => void>();

export function applyConfig(config: AppConfig) {
  const key = JSON.stringify(config);
  if (key === applied) return false;
  applied = key;
  applyAppConfig(config);
  version += 1;
  listeners.forEach(l => l());
  return true;
}

/** Re-renders every screen (the partner's profile changed). Call it from an effect, never during a render. */
export function refreshLiveScreens() {
  version += 1;
  listeners.forEach(l => l());
}

const subscribe = (l: () => void) => {
  listeners.add(l);
  return () => {
    listeners.delete(l);
  };
};

/** Re-renders the caller when new settings or services arrive. */
export const useConfigVersion = () => useSyncExternalStore(subscribe, () => version, () => version);

/**
 * Wraps a navigator screen so it re-renders (keeping its state) when the admin's values change.
 * Use once per screen, at module level: `component={live(HomeScreen)}` must stay the same function.
 */
export function live<P extends object>(Screen: ComponentType<P>): ComponentType<P> {
  function LiveScreen(props: P) {
    useConfigVersion();
    return createElement(Screen, props);
  }
  LiveScreen.displayName = `Live(${Screen.displayName ?? Screen.name ?? 'Screen'})`;
  return LiveScreen;
}
