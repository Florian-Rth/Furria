import type { RefCallback } from 'react';
import { useState } from 'react';
import type { PinEngine } from '../engine/pin-engine';

export const useEngineRef = (engine: PinEngine): RefCallback<HTMLDivElement> => {
  const [ref] = useState(
    (): RefCallback<HTMLDivElement> => (element) =>
      element === null ? undefined : engine.mount(element),
  );
  return ref;
};
