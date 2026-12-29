import { createContext, useContext } from 'react';

/** True while any startup load (settings, boutiques, account) is still on its first answer. */
export const StartupPending = createContext(false);

/** The layouts show the page-shaped shimmer in place of the page while this is true. */
export const useStartupPending = () => useContext(StartupPending);
