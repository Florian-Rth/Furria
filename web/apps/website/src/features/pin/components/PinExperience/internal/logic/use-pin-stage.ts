import type { RefCallback } from 'react';
import { useState } from 'react';
import { usePinExperience } from './pin-experience-context';

export const usePinStage = (): RefCallback<HTMLDivElement> => {
  const { engine } = usePinExperience();
  const [ref] = useState(
    (): RefCallback<HTMLDivElement> => (element) => {
      if (element === null) {
        return undefined;
      }
      return engine.mount(element);
    },
  );
  return ref;
};
