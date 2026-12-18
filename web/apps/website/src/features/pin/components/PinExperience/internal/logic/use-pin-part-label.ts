import type { RefCallback } from 'react';
import { useState } from 'react';
import type { PinPartLabelId } from '../../../../pin-content';
import { usePinExperience } from './pin-experience-context';

export const usePinPartLabel = (id: PinPartLabelId): RefCallback<HTMLElement> => {
  const { engine } = usePinExperience();
  const [ref] = useState(
    (): RefCallback<HTMLElement> => (element) =>
      element === null ? undefined : engine.registerLabel(id, element),
  );
  return ref;
};
