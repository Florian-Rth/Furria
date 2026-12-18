import { createContext, useContext } from 'react';
import type { PinEngineSnapshot } from '../../../../engine/engine-store';
import type { PinEngine } from '../../../../engine/pin-engine';

export interface PinExperienceContextValue {
  engine: PinEngine;
  snapshot: PinEngineSnapshot;
}

export const PinExperienceContext = createContext<PinExperienceContextValue | null>(null);

export const usePinExperience = (): PinExperienceContextValue => {
  const value = useContext(PinExperienceContext);
  if (value === null) {
    throw new Error('usePinExperience must be used inside PinExperience');
  }
  return value;
};
