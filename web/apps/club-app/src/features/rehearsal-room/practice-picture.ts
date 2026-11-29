import type { HeroKind } from '@furria/studio/practice-controls';
import type { KkRehearsalPracticeLayerPlace } from '@furria/ui/KkRehearsalPractice';

export interface PracticePicturePlan {
  video: KkRehearsalPracticeLayerPlace;
  stage: KkRehearsalPracticeLayerPlace;
  swappable: boolean;
}

export const practicePictureOf = (hero: HeroKind, swapped: boolean): PracticePicturePlan => {
  if (hero === 'stage') {
    return { video: 'off', stage: 'main', swappable: false };
  }

  return swapped
    ? { video: 'inset', stage: 'main', swappable: true }
    : { video: 'main', stage: 'inset', swappable: true };
};
