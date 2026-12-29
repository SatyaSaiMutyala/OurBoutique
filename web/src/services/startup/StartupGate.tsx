import { useContext, type ReactNode } from 'react';
import { StartupPending } from './startupContext';

/**
 * One startup load (ConfigSync, BoutiqueSync, AccountSync) says whether it is still waiting. The loads run
 * side by side; the layouts (AppLayout, MobileShell) keep the header and tab bar on screen and show the
 * page-shaped shimmer in place of the page until every one has answered.
 */
export function StartupStage({ loading, children }: { loading: boolean; children: ReactNode }) {
  const outer = useContext(StartupPending);
  return <StartupPending.Provider value={outer || loading}>{children}</StartupPending.Provider>;
}

/** Holds back something outside the layouts that needs the loaded data (the page's SEO tags). */
export function StartupGate({ children, fallback = null }: { children: ReactNode; fallback?: ReactNode }) {
  return useContext(StartupPending) ? fallback : children;
}
