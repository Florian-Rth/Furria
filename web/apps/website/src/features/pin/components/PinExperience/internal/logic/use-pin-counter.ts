import type { RefCallback } from 'react';
import { useEngineText } from '../../../../hooks/use-engine-text';
import { usePinExperience } from './pin-experience-context';

export const usePinCounter = (key: string): RefCallback<HTMLElement> => {
  const { engine } = usePinExperience();
  return useEngineText(engine, key);
};
