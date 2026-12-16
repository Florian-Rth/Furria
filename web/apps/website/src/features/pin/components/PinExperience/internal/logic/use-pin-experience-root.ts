import type { RefCallback } from 'react';
import { useState } from 'react';
import { useDarkroomDocument } from '../../../../hooks/use-darkroom-document';
import type { PinEngineHandle } from '../../../../hooks/use-pin-engine';
import type { PinExperienceContextValue } from './pin-experience-context';

export interface PinExperienceRootState {
  context: PinExperienceContextValue;
  rootRef: RefCallback<HTMLDivElement>;
}

export const usePinExperienceRoot = ({
  engine,
  snapshot,
}: PinEngineHandle): PinExperienceRootState => {
  useDarkroomDocument();
  const [rootRef] = useState(
    (): RefCallback<HTMLDivElement> => (element) =>
      element === null ? undefined : engine.registerRoot(element),
  );
  return { context: { engine, snapshot }, rootRef };
};
