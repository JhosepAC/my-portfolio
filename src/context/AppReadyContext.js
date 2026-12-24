import { createContext, useContext } from 'react';

// The app renders its content immediately so prerendered HTML is never gated
// behind a client-only loader. Context remains for components that read it.
export const AppReadyContext = createContext(true);

export const useAppReady = () => useContext(AppReadyContext);
