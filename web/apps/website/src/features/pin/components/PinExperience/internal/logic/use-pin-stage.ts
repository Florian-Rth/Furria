import type { RefCallback } from 'react';
import { useEngineRef } from '../../../../hooks/use-engine-ref';
import { usePinExperience } from './pin-experience-context';

export const usePinStage = (): RefCallback<HTMLDivElement> => {
  const { engine } = usePinExperience();
  return useEngineRef(engine);
};
