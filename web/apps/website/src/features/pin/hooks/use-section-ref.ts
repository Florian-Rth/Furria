import type { RefCallback } from 'react';
import { useState } from 'react';
import type { PinEngine } from '../engine/pin-engine';
import type { PinSectionId } from '../pin-sections';

export const useSectionRef = (engine: PinEngine, id: PinSectionId): RefCallback<HTMLElement> => {
  const [ref] = useState(
    (): RefCallback<HTMLElement> => (element) =>
      element === null ? undefined : engine.registerSection(id, element),
  );
  return ref;
};
