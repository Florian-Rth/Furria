import type { RefCallback } from 'react';
import { useState } from 'react';
import { usePinExperience } from './pin-experience-context';

export const usePinLoadProgress = (): RefCallback<HTMLElement> => {
  const { engine } = usePinExperience();
  const [ref] = useState(
    (): RefCallback<HTMLElement> => (element) =>
      element === null ? undefined : engine.registerProgress(element),
  );
  return ref;
};
