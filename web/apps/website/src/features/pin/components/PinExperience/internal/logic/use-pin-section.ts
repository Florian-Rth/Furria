import type { RefCallback } from 'react';
import { useState } from 'react';
import type { PinSectionId } from '../../../../pin-sections';
import { usePinExperience } from './pin-experience-context';

export const usePinSection = (id: PinSectionId): RefCallback<HTMLElement> => {
  const { engine } = usePinExperience();
  const [ref] = useState(
    (): RefCallback<HTMLElement> => (element) =>
      element === null ? undefined : engine.registerSection(id, element),
  );
  return ref;
};
