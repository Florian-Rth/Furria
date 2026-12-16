import { useState, useSyncExternalStore } from 'react';
import type { PinEngineSnapshot } from '../engine/engine-store';
import type { PinEngine } from '../engine/pin-engine';
import { createPinEngine } from '../engine/pin-engine';

export interface PinEngineHandle {
  engine: PinEngine;
  snapshot: PinEngineSnapshot;
}

export const usePinEngine = (): PinEngineHandle => {
  const [engine] = useState(createPinEngine);
  const snapshot = useSyncExternalStore(engine.store.subscribe, engine.store.getSnapshot);
  return { engine, snapshot };
};
