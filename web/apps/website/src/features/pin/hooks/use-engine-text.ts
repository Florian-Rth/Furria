import type { RefCallback } from 'react';
import { useState } from 'react';
import type { PinEngine } from '../engine/pin-engine';

export const useEngineText = (engine: PinEngine, key: string): RefCallback<HTMLElement> => {
  const [ref] = useState(
    (): RefCallback<HTMLElement> => (element) =>
      element === null ? undefined : engine.registerText(key, element),
  );
  return ref;
};
