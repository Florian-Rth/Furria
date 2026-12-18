import type { RefCallback } from 'react';
import { useState } from 'react';
import { usePinExploreEngine } from './pin-explore-context';

export const usePinExploreSurface = (): RefCallback<HTMLDivElement> => {
  const engine = usePinExploreEngine();
  const [ref] = useState(
    (): RefCallback<HTMLDivElement> => (element) =>
      element === null ? undefined : engine.registerExploreSurface(element),
  );
  return ref;
};
