import { createContext, useContext } from 'react';
import type { PinEngine } from '../../../../engine/pin-engine';

export const PinExploreContext = createContext<PinEngine | null>(null);

export const usePinExploreEngine = (): PinEngine => {
  const engine = useContext(PinExploreContext);
  if (engine === null) {
    throw new Error('usePinExploreEngine must be used inside PinExplore');
  }
  return engine;
};
