import type { HeroKind } from '@furria/studio/practice-controls';
import { useState } from 'react';
import type { PracticePicturePlan } from '../practice-picture';
import { practicePictureOf } from '../practice-picture';
import { SHOW_STAGE, SHOW_VIDEO } from '../rehearsal-copy';

export interface PracticePicture {
  plan: PracticePicturePlan;
  swapLabel: string;
  swap: () => void;
}

export const usePracticePicture = (hero: HeroKind): PracticePicture => {
  const [swapped, setSwapped] = useState(false);
  const plan = practicePictureOf(hero, swapped);

  return {
    plan,
    swapLabel: plan.stage === 'inset' ? SHOW_STAGE : SHOW_VIDEO,
    swap: () => {
      setSwapped((flipped) => !flipped);
    },
  };
};
