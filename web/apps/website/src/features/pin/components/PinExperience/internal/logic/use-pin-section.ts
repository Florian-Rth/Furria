import type { RefCallback } from 'react';
import { useSectionRef } from '../../../../hooks/use-section-ref';
import type { PinSectionId } from '../../../../pin-sections';
import { usePinExperience } from './pin-experience-context';

export const usePinSection = (id: PinSectionId): RefCallback<HTMLElement> => {
  const { engine } = usePinExperience();
  return useSectionRef(engine, id);
};
